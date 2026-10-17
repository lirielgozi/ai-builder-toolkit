# Link every skill in this repo into Claude Code (Windows).
#   .\install.ps1              link into %USERPROFILE%\.claude\skills (every project)
#   If scripts are disabled:  powershell -ExecutionPolicy Bypass -File .\install.ps1
#   .\install.ps1 -Copy        copy instead of linking
#   .\install.ps1 -Project     install into .\.claude\skills of the current directory
# Only folders named like a skill in this repo are touched; everything else in
# the target folder is left as it is.
param([switch]$Copy, [switch]$Project)

$repo   = Split-Path -Parent $MyInvocation.MyCommand.Path
$target = if ($Project) { Join-Path $PWD ".claude\skills" }
          else { Join-Path $env:USERPROFILE ".claude\skills" }
New-Item -ItemType Directory -Force $target | Out-Null

Get-ChildItem (Join-Path $repo "skills") -Directory | ForEach-Object {
  # Keep the name: inside catch, $_ is the error, not this folder.
  $name = $_.Name
  $src  = $_.FullName
  $dest = Join-Path $target $name
  if (-not (Test-Path (Join-Path $src "SKILL.md"))) { Write-Host "  skip $name (no SKILL.md)"; return }
  if (Test-Path $dest) {
    $item = Get-Item $dest -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
      # A junction or symlink: remove the link only. Remove-Item -Recurse on a
      # junction can delete the files of the skill it points to.
      cmd /c rmdir "$dest" | Out-Null
    } else {
      Remove-Item $dest -Recurse -Force
    }
  }
  if ($Copy) {
    Copy-Item $src $dest -Recurse
    Write-Host "  copy      $name"
  } else {
    try {
      New-Item -ItemType SymbolicLink -Path $dest -Target $src -ErrorAction Stop | Out-Null
      Write-Host "  link      $name"
    } catch {
      # Symlinks need Developer Mode or an elevated shell. A junction needs neither.
      cmd /c mklink /J "$dest" "$src" | Out-Null
      Write-Host "  junction  $name  (symlink unavailable)"
    }
  }
  if (-not (Test-Path (Join-Path $dest "SKILL.md"))) {
    Write-Error "  FAILED ${name}: SKILL.md not reachable at $dest"; exit 1
  }
}

Write-Host ""
Write-Host "Done. Restart Claude Code; skills load at startup."
