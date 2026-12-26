# terraform/modules/account-baseline/locals.tf

locals {
  name_prefix = "${var.project}-${var.environment}"

  # Also set by default_tags in our roots. Repeated here so the module is tagged wherever it is used
  common_tags = merge(var.tags, {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
  })
}
