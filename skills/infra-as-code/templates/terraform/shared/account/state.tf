# terraform/shared/account/state.tf
# Where the state of the account-wide root lives.

terraform {
  backend "s3" {
    bucket       = "111122223333-tf-state"
    key          = "shared/account.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
