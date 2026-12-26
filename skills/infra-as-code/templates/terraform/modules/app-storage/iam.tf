# terraform/modules/app-storage/iam.tf
# Two identities with different rights: the running app, and the pipeline that uploads releases.

locals {
  key_statement = [for arn in aws_kms_key.storage[*].arn : {
    Sid      = "UseStorageKey"
    Effect   = "Allow"
    Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
    Resource = arn
  }]

  secret_statement = length(var.secret_parameter_names) == 0 ? [] : [{
    Sid    = "ReadOwnSecrets"
    Effect = "Allow"
    Action = ["ssm:GetParameter", "ssm:GetParameters"]
    Resource = [
      for name in sort(var.secret_parameter_names) :
      "arn:${local.partition}:ssm:${data.aws_region.current.region}:${local.account_id}:parameter${name}"
    ]
  }]
}

# --- The app ---

resource "aws_iam_policy" "app" {
  name        = "${local.name_prefix}-app-storage"
  description = "What the running app may do with its buckets and secrets"
  tags        = local.common_tags

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat([
      {
        Sid      = "ListBuckets"
        Effect   = "Allow"
        Action   = ["s3:ListBucket"]
        Resource = values(local.bucket_arns)
      },
      {
        Sid      = "ReadObjects"
        Effect   = "Allow"
        Action   = ["s3:GetObject"]
        Resource = [for arn in values(local.bucket_arns) : "${arn}/*"]
      },
      {
        # Not the releases: the app must not be able to replace its own code
        Sid      = "WriteOwnObjects"
        Effect   = "Allow"
        Action   = ["s3:PutObject", "s3:DeleteObject"]
        Resource = [for key, arn in local.bucket_arns : "${arn}/*" if key != "releases"]
      },
    ], local.secret_statement, local.key_statement)
  })
}

# --- The pipeline ---

# Created once per account by terraform/shared/account
data "aws_iam_openid_connect_provider" "github" {
  count = var.ci_subject == null ? 0 : 1

  url = "https://token.actions.githubusercontent.com"
}

resource "aws_iam_role" "ci" {
  count = var.ci_subject == null ? 0 : 1

  name                 = "${local.name_prefix}-ci-upload"
  description          = "GitHub Actions uploads releases with this role"
  max_session_duration = 3600
  tags                 = local.common_tags

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "OneRepositoryAndRef"
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = data.aws_iam_openid_connect_provider.github[0].arn }
      Condition = {
        # StringEquals and not StringLike, so no other branch or repository can match
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = var.ci_subject
        }
      }
    }]
  })
}

resource "aws_iam_role_policy" "ci" {
  count = var.ci_subject == null ? 0 : 1

  name = "upload-releases"
  role = aws_iam_role.ci[0].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat([{
      Sid      = "UploadReleases"
      Effect   = "Allow"
      Action   = ["s3:PutObject"]
      Resource = "${local.bucket_arns["releases"]}/*"
    }], local.key_statement)
  })
}
