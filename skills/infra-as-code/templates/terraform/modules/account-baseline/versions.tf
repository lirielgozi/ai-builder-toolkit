# terraform/modules/account-baseline/versions.tf
# A module says what it needs at least. The root that calls it sets the upper limit.

terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 6.0"
    }
  }
}
