# terraform/prod/state.tf
# Where the prod state lives. Written out in full, so that nobody has to pass flags to init.

terraform {
  backend "s3" {
    bucket       = "111122223333-tf-state"
    key          = "photo-share-prod/app.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
