# terraform/shared/account/providers.tf
# Tool and provider versions, and the account this root may touch.

terraform {
  # 1.11 is the first version of both OpenTofu and Terraform with write-only arguments.
  # S3 locking needs 1.10.
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "us-west-2"

  # Stops the run when the credentials belong to another account
  allowed_account_ids = ["111122223333"]

  default_tags {
    tags = {
      Project     = "account"
      Environment = "shared"
      ManagedBy   = "terraform"
    }
  }
}
