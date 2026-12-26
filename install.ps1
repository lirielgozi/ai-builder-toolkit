# Link every skill in this repo into Claude Code (Windows).
#   .\install.ps1              link into %USERPROFILE%\.claude\skills (every project)
#   If scripts are disabled:  powershell -ExecutionPolicy Bypass -File .\install.ps1
#   .\install.ps1 -Copy        copy instead of linking
#   .\install.ps1 -Project     install into .\.claude\skills of the current directory
#   .\install.ps1 -Skill ui-craft   only this skill (use commas for more)
#   .\install.ps1 -Force       replace a real folder with a skill's name; the old
#                              folder is moved to skills-backup, next to the skills
#                              folder, so Claude Code does not load it twice
# Only folders named like a skill in this repo are touched; everything else in
# the target folder is left as it is. An existing link is replaced (only the
# link is removed); a real folder is left alone unless -Force is given.
# When CLAUDE_CONFIG_DIR is set, it is used in place of %USERPROFILE%\.claude.
param([switch]$Copy, [switch]$Project, [switch]$Force, [string[]]$Skill)

$repo   = Split-Path -Parent $MyInvocation.MyCommand.Path
$target = if ($Project) { Join-Path $PWD ".claude\skills" }
          elseif ($env:CLAUDE_CONFIG_DIR) { Join-Path $env:CLAUDE_CONFIG_DIR "skills" }
          else { Join-Path $env:USERPROFILE ".claude\skills" }
# With powershell -File, "a,b" arrives as one string.
$only = @($Skill | ForEach-Object { $_ -split "," } | Where-Object { $_ })
foreach ($name in $only) {
  if (-not (Test-Path -LiteralPath (Join-Path $repo "skills\$name\SKILL.md"))) {
    Write-Host "no skill called $name in $repo\skills"; exit 1
  }
}
New-Item -ItemType Directory -Force $target | Out-Null
$refused = @()

Get-ChildItem (Join-Path $repo "skills") -Directory | ForEach-Object {
  # Keep the name: inside catch, $_ is the error, not this folder.
  $name = $_.Name
  if ($only.Count -and $only -notcontains $name) { return }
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
      # Outside the skills folder, because a copy inside it would load as a second skill.
      $backups = Join-Path (Split-Path -Parent $target) "skills-backup"
      $backup  = Join-Path $backups ($name + "-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
      if (Test-Path -LiteralPath $backup) { Write-Host "  FAILED    ${name}: $backup exists already"; exit 1 }
      New-Item -ItemType Directory -Force $backups | Out-Null
      Move-Item -LiteralPath $dest -Destination $backup -ErrorAction Stop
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
  Write-Host "Rerun with -Force to move it aside (into skills-backup, next to that folder) and install."
  exit 1
}
Write-Host "Done. Restart Claude Code; skills load at startup."
