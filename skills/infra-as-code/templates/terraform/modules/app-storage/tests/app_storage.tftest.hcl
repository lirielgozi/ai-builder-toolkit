# Runs with `tofu test`. The provider is a mock and every run only plans, so nothing is created
# and no credentials are needed.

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

variables {
  project     = "photo-share"
  environment = "stage"
  buckets = {
    photos   = { noncurrent_days = 7 }
    releases = { noncurrent_days = 14 }
  }
}

run "defaults" {
  command = plan

  assert {
    condition     = aws_s3_bucket.this["photos"].bucket == "photo-share-stage-photos-111122223333"
    error_message = "Bucket names must be <project>-<environment>-<purpose>-<account id>."
  }

  assert {
    condition     = alltrue([for b in aws_s3_bucket_public_access_block.this : b.block_public_policy && b.restrict_public_buckets])
    error_message = "Every bucket must block public access."
  }

  assert {
    condition     = length(aws_kms_key.storage) == 0 && length(aws_iam_role.ci) == 0
    error_message = "The paid key and the CI role must be off by default."
  }

  assert {
    condition     = !strcontains(aws_iam_policy.app.policy, "ssm:GetParameter")
    error_message = "With no secret named, the app must not get access to any."
  }
}

run "app_cannot_replace_releases" {
  command = plan

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_policy.app.policy).Statement :
      !contains(flatten([s.Resource]), "arn:aws:s3:::photo-share-stage-releases-111122223333/*")
      if contains(flatten([s.Action]), "s3:PutObject")
    ])
    error_message = "The app must not be able to write to the releases bucket."
  }
}

run "ci_role_trusts_one_subject" {
  command = plan

  variables {
    ci_subject = "repo:example-org/photo-share:environment:stage"
  }

  assert {
    condition = (
      jsondecode(aws_iam_role.ci[0].assume_role_policy).Statement[0].Condition.StringEquals["token.actions.githubusercontent.com:sub"]
      == "repo:example-org/photo-share:environment:stage"
    )
    error_message = "The role must trust exactly the given subject."
  }
}

run "subject_with_wildcard_is_refused" {
  command = plan

  variables {
    ci_subject = "repo:example-org/photo-share:*"
  }

  expect_failures = [var.ci_subject]
}

run "unknown_environment_is_refused" {
  command = plan

  variables {
    environment = "production"
  }

  expect_failures = [var.environment]
}

run "long_bucket_name_is_refused" {
  command = plan

  variables {
    buckets = {
      releases                                    = { noncurrent_days = 7 }
      a-very-long-purpose-that-does-not-fit-in-s3 = { noncurrent_days = 7 }
    }
  }

  expect_failures = [aws_s3_bucket.this]
}
