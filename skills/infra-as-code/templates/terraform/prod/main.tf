# terraform/prod/main.tf
# The prod environment of photo-share. A root only chooses values. What gets built is in the modules.

module "app_storage" {
  source = "../modules/app-storage"

  project     = "photo-share"
  environment = "prod"

  buckets = {
    photos   = { noncurrent_days = 90 }
    releases = { noncurrent_days = 90 }
  }

  # The secret itself is created outside, see terraform/README.md. The code knows only its name
  secret_parameter_names = ["/photo-share/prod/session-key"]

  # One repository and one GitHub environment. Use the exact subject that your repository sends
  ci_subject = "repo:example-org/photo-share:environment:prod"
}
