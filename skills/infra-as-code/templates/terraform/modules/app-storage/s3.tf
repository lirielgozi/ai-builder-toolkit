# terraform/modules/app-storage/s3.tf
# Private buckets, one per entry in var.buckets.
#
# for_each and not count: each bucket has a name in state. With count, removing the first bucket
# would shift the others, and the plan would replace them.

# Scanner: S3 managed keys are the default. enable_customer_key switches to our own key
#trivy:ignore:AWS-0132
resource "aws_s3_bucket" "this" {
  for_each = var.buckets

  bucket = local.bucket_names[each.key]
  tags   = merge(local.common_tags, { Name = local.bucket_names[each.key] })

  lifecycle {
    # Holds user data. Removing a bucket on purpose is described in terraform/README.md
    prevent_destroy = true

    precondition {
      condition     = length(local.bucket_names[each.key]) <= 63
      error_message = "The bucket name is longer than the 63 characters S3 allows. Shorten the project or the bucket key."
    }
  }
}

resource "aws_s3_bucket_public_access_block" "this" {
  for_each = var.buckets

  bucket                  = aws_s3_bucket.this[each.key].id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "this" {
  for_each = var.buckets

  bucket = aws_s3_bucket.this[each.key].id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_versioning" "this" {
  for_each = var.buckets

  bucket = aws_s3_bucket.this[each.key].id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "this" {
  for_each = var.buckets

  bucket = aws_s3_bucket.this[each.key].id

  rule {
    # Fewer calls to KMS, so a lower bill. No effect with S3 managed keys
    bucket_key_enabled = var.enable_customer_key

    apply_server_side_encryption_by_default {
      sse_algorithm     = var.enable_customer_key ? "aws:kms" : "AES256"
      kms_master_key_id = one(aws_kms_key.storage[*].arn)
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "this" {
  for_each = var.buckets

  bucket = aws_s3_bucket.this[each.key].id

  rule {
    id     = "remove-old-versions"
    status = "Enabled"
    filter {}

    noncurrent_version_expiration {
      noncurrent_days = each.value.noncurrent_days
    }

    # Parts of uploads that never finished are invisible in the console, and still cost money
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  depends_on = [aws_s3_bucket_versioning.this]
}

resource "aws_s3_bucket_policy" "this" {
  for_each = var.buckets

  bucket = aws_s3_bucket.this[each.key].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "DenyWithoutTls"
      Effect    = "Deny"
      Principal = "*"
      Action    = "s3:*"
      Resource  = [local.bucket_arns[each.key], "${local.bucket_arns[each.key]}/*"]
      Condition = { Bool = { "aws:SecureTransport" = "false" } }
    }]
  })

  depends_on = [aws_s3_bucket_public_access_block.this]
}
