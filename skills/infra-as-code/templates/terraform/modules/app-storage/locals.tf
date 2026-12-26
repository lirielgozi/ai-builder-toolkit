# terraform/modules/app-storage/locals.tf

data "aws_caller_identity" "current" {}
data "aws_partition" "current" {}
data "aws_region" "current" {}

locals {
  name_prefix = "${var.project}-${var.environment}"
  account_id  = data.aws_caller_identity.current.account_id
  partition   = data.aws_partition.current.partition

  # Bucket names are shared by all AWS customers. The account id keeps ours free
  bucket_names = { for key, b in var.buckets : key => "${local.name_prefix}-${key}-${local.account_id}" }
  bucket_arns  = { for key, name in local.bucket_names : key => "arn:${local.partition}:s3:::${name}" }

  # Also set by default_tags in our roots. Repeated here so the module is tagged wherever it is used
  common_tags = merge(var.tags, {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
  })
}
