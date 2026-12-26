# terraform/bootstrap/state.tf
# The state of the root that creates the state bucket.
#
# On the very first run the bucket does not exist yet. A local override file replaces this block
# for that one run, then the state moves here. The steps are in terraform/README.md.

terraform {
  backend "s3" {
    bucket       = "111122223333-tf-state"
    key          = "shared/bootstrap.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
