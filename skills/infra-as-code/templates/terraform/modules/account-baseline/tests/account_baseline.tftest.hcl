# Runs with `tofu test`. The provider is a mock and every run only plans, so nothing is created
# and no credentials are needed.

mock_provider "aws" {}

variables {
  project            = "account"
  environment        = "shared"
  alert_email        = "alerts@example.com"
  monthly_budget_usd = 20
}

run "defaults" {
  command = plan

  assert {
    condition     = aws_budgets_budget.monthly.name == "account-shared-monthly"
    error_message = "The budget name must start with <project>-<environment>."
  }

  assert {
    condition     = length(aws_budgets_budget.monthly.notification) == 4
    error_message = "Expected three alerts on real cost and one on the forecast."
  }

  assert {
    condition     = length(aws_iam_openid_connect_provider.github) == 0
    error_message = "The identity provider must be off by default."
  }
}

run "github_oidc_on" {
  command = plan

  variables {
    enable_github_oidc = true
  }

  assert {
    condition     = length(aws_iam_openid_connect_provider.github) == 1
    error_message = "The switch did not create the provider."
  }
}

run "missing_email_is_refused" {
  command = plan

  variables {
    alert_email = ""
  }

  expect_failures = [aws_budgets_budget.monthly]
}
