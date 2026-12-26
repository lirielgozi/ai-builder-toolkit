# terraform/stage/outputs.tf

output "bucket_names" {
  description = "Bucket name for each purpose."
  value       = module.app_storage.bucket_names
}

output "app_policy_arn" {
  description = "Policy to attach to the role the app runs as."
  value       = module.app_storage.app_policy_arn
}

output "ci_role_arn" {
  description = "Role that GitHub Actions assumes to upload a release."
  value       = module.app_storage.ci_role_arn
}
