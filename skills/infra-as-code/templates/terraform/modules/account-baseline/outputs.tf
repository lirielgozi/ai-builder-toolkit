# terraform/modules/account-baseline/outputs.tf

output "github_oidc_provider_arn" {
  description = "ARN of the GitHub identity provider, or null when it is off."
  value       = one(aws_iam_openid_connect_provider.github[*].arn)
}
