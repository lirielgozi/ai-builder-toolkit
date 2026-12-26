# Link every skill in this repo, and the two agents, into Claude Code (Windows).
#   .\install.ps1              link into %USERPROFILE%\.claude\skills (every project)
#   If scripts are disabled:  powershell -ExecutionPolicy Bypass -File .\install.ps1
#   .\install.ps1 -Copy        copy instead of linking
#   .\install.ps1 -Project     install into .\.claude of the current directory
#   .\install.ps1 -Skill ui-craft   only this skill (use commas for more)
#   .\install.ps1 -Skill agents     only the agents argus and atlas
#   .\install.ps1 -Force       replace a real folder with a skill's name; the old
#                              folder is moved to skills-backup, next to the skills
#                              folder, so Claude Code does not load it twice
# The agents go into agents\ai-engineer-toolkit, next to the skills folder. They
# are left out when you have an agent of your own called argus or atlas.
# The hooks, strict mode included, come only with the plugin.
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
  if ($name -ne "agents" -and -not (Test-Path -LiteralPath (Join-Path $repo "skills\$name\SKILL.md"))) {
    Write-Host "no skill called $name in $repo\skills"; exit 1
  }
}
New-Item -ItemType Directory -Force $target | Out-Null
$agents = Join-Path (Split-Path -Parent $target) "agents"
$refused = @()

# Files of the user that already define an agent called argus or atlas.
# Claude Code loads only one agent for each name.
function Get-SameAgents {
  if (-not (Test-Path -LiteralPath $agents)) { return }
  Get-ChildItem -LiteralPath $agents -Filter *.md -File -Recurse |
    Where-Object { -not $_.FullName.StartsWith("$agents\ai-engineer-toolkit\", [StringComparison]::OrdinalIgnoreCase) } |
    Where-Object { Select-String -LiteralPath $_.FullName -Pattern "^name:\s*[`"']?(argus|atlas)[`"']?\s*$" -Quiet } |
    ForEach-Object { $_.FullName }
}

$sources = @(Get-ChildItem (Join-Path $repo "skills") -Directory) + @(Get-Item (Join-Path $repo "agents"))
$sources | ForEach-Object {
  # Keep the name: inside catch, $_ is the error, not this folder.
  $name = $_.Name
  if ($only.Count -and $only -notcontains $name) { return }
  $src  = $_.FullName
  $dest = Join-Path $target $name
  $main = "SKILL.md"
  $isAgents = $src -eq (Join-Path $repo "agents")
  if ($isAgents) { $dest = Join-Path $agents "ai-engineer-toolkit"; $main = "argus.md" }
  if (-not (Test-Path (Join-Path $src $main))) { Write-Host "  skip $name (no $main)"; return }
  $item = Get-Item -LiteralPath $dest -Force -ErrorAction SilentlyContinue
  if ($isAgents) {
    $isLink = $item -and ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)
    $mine = @(Get-SameAgents)
    if ($mine.Count -and -not $isLink) {
      Write-Host "  REFUSED   agents: you have your own agent called argus or atlas. Left as it is:"
      Write-Host "            $($mine -join ', ')"
      $script:refused += $name
      return
    }
    New-Item -ItemType Directory -Force $agents | Out-Null
  }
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
  if (-not (Test-Path (Join-Path $dest $main))) {
    Write-Error "  FAILED ${name}: $main not reachable at $dest"; exit 1
  }
}

Write-Host ""
if ($refused.Count) {
  Write-Host "Not installed: $($refused -join ', '). The lines above say why."
  Write-Host "-Force moves a real folder aside (into skills-backup, next to the skills folder) and installs."
  Write-Host "It never moves an agent of yours. Rename that agent or move its file, then run this again."
  exit 1
}
Write-Host "Done. Restart Claude Code; skills and agents load at startup."
