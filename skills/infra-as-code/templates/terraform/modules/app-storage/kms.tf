# terraform/modules/app-storage/kms.tf
# Our own encryption key, only when enable_customer_key is on.

resource "aws_kms_key" "storage" {
  count = var.enable_customer_key ? 1 : 0

  description             = "Objects in the ${local.name_prefix} buckets"
  enable_key_rotation     = true
  deletion_window_in_days = 30
  tags                    = merge(local.common_tags, { Name = "${local.name_prefix}-storage" })

  # Objects encrypted with a deleted key are gone for good
  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_kms_alias" "storage" {
  count = var.enable_customer_key ? 1 : 0

  name          = "alias/${local.name_prefix}-storage"
  target_key_id = aws_kms_key.storage[0].key_id
}
