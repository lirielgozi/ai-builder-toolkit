# terraform/bootstrap/main.tf
# The bucket that holds the state of every root in this account. Applied once per account.
#
# This is the only root that declares resources directly and not through a module. It runs before
# everything else and nothing else will ever reuse it.

locals {
  account_id = "111122223333"
}

# Scanner: S3 managed keys are enough here. A customer key adds cost, and losing it loses all state
#trivy:ignore:AWS-0132
resource "aws_s3_bucket" "state" {
  bucket = "${local.account_id}-tf-state"

  # Without this bucket nobody knows what the code owns
  lifecycle {
    prevent_destroy = true
  }
}

# Versions are the way back from a damaged state file
resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.state.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "state" {
  bucket = aws_s3_bucket.state.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_policy" "state" {
  bucket = aws_s3_bucket.state.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "DenyWithoutTls"
      Effect    = "Deny"
      Principal = "*"
      Action    = "s3:*"
      Resource  = [aws_s3_bucket.state.arn, "${aws_s3_bucket.state.arn}/*"]
      Condition = { Bool = { "aws:SecureTransport" = "false" } }
    }]
  })

  # A policy change is refused while the access block is still being set
  depends_on = [aws_s3_bucket_public_access_block.state]
}

# Every run writes and deletes a lock file, which leaves versions behind in a versioned bucket
resource "aws_s3_bucket_lifecycle_configuration" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    id     = "remove-old-versions"
    status = "Enabled"
    filter {}

    # A version goes only when it is both older than 90 days and not among the 20 newest
    noncurrent_version_expiration {
      noncurrent_days           = 90
      newer_noncurrent_versions = 20
    }

    expiration {
      expired_object_delete_marker = true
    }
  }

  depends_on = [aws_s3_bucket_versioning.state]
}
