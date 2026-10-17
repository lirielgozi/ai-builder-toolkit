# Link every skill in this repo into Claude Code (Windows).
#   .\install.ps1              link into %USERPROFILE%\.claude\skills (every project)
#   If scripts are disabled:  powershell -ExecutionPolicy Bypass -File .\install.ps1
#   .\install.ps1 -Copy        copy instead of linking
#   .\install.ps1 -Project     install into .\.claude\skills of the current directory
#   .\install.ps1 -Force       replace a real folder with a skill's name; the old
#                              folder is moved to <name>.bak-<timestamp> beside it
# Only folders named like a skill in this repo are touched; everything else in
# the target folder is left as it is. An existing link is replaced (only the
# link is removed); a real folder is left alone unless -Force is given.
param([switch]$Copy, [switch]$Project, [switch]$Force)

$repo   = Split-Path -Parent $MyInvocation.MyCommand.Path
$target = if ($Project) { Join-Path $PWD ".claude\skills" }
          else { Join-Path $env:USERPROFILE ".claude\skills" }
New-Item -ItemType Directory -Force $target | Out-Null
$refused = @()

Get-ChildItem (Join-Path $repo "skills") -Directory | ForEach-Object {
  # Keep the name: inside catch, $_ is the error, not this folder.
  $name = $_.Name
  $src  = $_.FullName
  $dest = Join-Path $target $name
  if (-not (Test-Path (Join-Path $src "SKILL.md"))) { Write-Host "  skip $name (no SKILL.md)"; return }
  $item = Get-Item -LiteralPath $dest -Force -ErrorAction SilentlyContinue
  if ($item) {
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
      # A junction or symlink: remove the link only. Remove-Item -Recurse on a
      # junction can delete the files of the skill it points to.
      cmd /c rmdir "$dest" | Out-Null
    } elseif (-not $Force) {
      Write-Host "  REFUSED   ${name}: $dest is a real folder, not a link. Left as it is."
      Write-Host "            Rerun with -Force to move it to a backup and install."
      $script:refused += $name
      return
    } else {
      # Moved, never deleted: the folder may hold someone's own edits.
      $backup = "$dest.bak-" + (Get-Date -Format "yyyyMMdd-HHmmss")
      Move-Item -LiteralPath $dest -Destination $backup
      Write-Host "  backup    $name -> $backup"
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
if ($refused.Count) {
  Write-Host "Not installed: $($refused -join ', '). A real folder with that name is in $target."
  Write-Host "Rerun with -Force to move it aside (to <name>.bak-<timestamp>) and install."
  exit 1
}
Write-Host "Done. Restart Claude Code; skills load at startup."
