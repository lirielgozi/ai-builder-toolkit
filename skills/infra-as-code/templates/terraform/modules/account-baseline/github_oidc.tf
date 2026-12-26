# terraform/modules/account-baseline/github_oidc.tf
# Lets GitHub Actions ask AWS for short-lived credentials, so no access key is stored in GitHub.
# This alone gives no access. Each role decides which repository and ref may assume it.

resource "aws_iam_openid_connect_provider" "github" {
  count = var.enable_github_oidc ? 1 : 0

  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]

  tags = local.common_tags
}
