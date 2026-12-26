# terraform/stage/main.tf
# The stage environment of photo-share. A root only chooses values. What gets built is in the modules.

module "app_storage" {
  source = "../modules/app-storage"

  project     = "photo-share"
  environment = "stage"

  buckets = {
    photos   = { noncurrent_days = 7 }
    releases = { noncurrent_days = 14 }
  }

  # The secret itself is created outside, see terraform/README.md. The code knows only its name
  secret_parameter_names = ["/photo-share/stage/session-key"]

  # One repository and one branch. Use the exact subject that your repository sends
  ci_subject = "repo:example-org/photo-share:ref:refs/heads/main"
}
