# terraform/shared/account/outputs.tf

output "github_oidc_provider_arn" {
  description = "Identity provider that lets GitHub Actions assume roles in this account."
  value       = module.account_baseline.github_oidc_provider_arn
}
