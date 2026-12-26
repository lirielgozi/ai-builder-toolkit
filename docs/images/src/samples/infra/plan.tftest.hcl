mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = { account_id = "111122223333" }
  }
  mock_data "aws_partition" {
    defaults = { partition = "aws" }
  }
  mock_data "aws_region" {
    defaults = { region = "us-west-2" }
  }
  mock_data "aws_iam_openid_connect_provider" {
    defaults = { arn = "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" }
  }
}
run "stage_root" {
  command = plan
  variables {
    project     = "photo-share"
    environment = "stage"
    buckets = {
      photos   = { noncurrent_days = 7 }
      releases = { noncurrent_days = 14 }
    }
    secret_parameter_names = ["/photo-share/stage/session-key"]
    ci_subject = "repo:example-org/photo-share:ref:refs/heads/main"
  }
}
