# terraform/shared/account/main.tf
# What exists once per account and serves every app and environment: the budget, and the trust
# between GitHub Actions and AWS.

locals {
  # Settings that should not be in git, as NAME=value lines. Lines starting with # are skipped
  env_file = "${path.module}/../../../.env.shared"
  env_text = fileexists(local.env_file) ? file(local.env_file) : ""
  env = {
    for line in split("\n", local.env_text) :
    trimspace(split("=", line)[0]) => trimspace(join("=", slice(split("=", line), 1, length(split("=", line)))))
    if can(regex("^\\s*[A-Z][A-Z0-9_]*\\s*=", line))
  }
}

module "account_baseline" {
  source = "../../modules/account-baseline"

  project     = "account"
  environment = "shared"

  # Without .env.shared this is empty, and the plan stops with a clear message
  alert_email        = lookup(local.env, "ALERT_EMAIL", "")
  monthly_budget_usd = 20

  enable_github_oidc = true
}
