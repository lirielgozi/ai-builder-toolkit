# Install the AI Engineer Toolkit skills and agents for Claude Code with one command (Windows).
#
#   irm https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.ps1 | iex
#
# With options:
#
#   & ([scriptblock]::Create((irm <the same address>))) -Skill ui-craft
#
# Run with -Help for the list. What it does:
#   1. Fetches the toolkit with git, or as an archive when git is missing.
#   2. Keeps it in .claude\ai-engineer-toolkit in your user folder (or under
#      CLAUDE_CONFIG_DIR).
#   3. Links the skills into .claude\skills, and the agents argus and atlas into
#      .claude\agents, with the toolkit's own installer.
# It needs no admin rights, sends no usage data, and leaves alone every skill
# and agent that it did not make itself.
# The hooks, strict mode included, come only with the plugin.
#
# For a fork, a mirror or a test, these replace the default source. Each takes
# an https:// address or a local path:
#   AI_ENGINEER_TOOLKIT_REPO      the git repository
#   AI_ENGINEER_TOOLKIT_ARCHIVE   the .zip that is used when git is missing
#
# Everything sits in one block, so a download that was cut off does not parse
# and runs nothing. The block also keeps names out of your session. It never
# calls exit, because under iex that would close your window.
if ($true) { & {

function Install-Toolkit {
  param(
    [string[]]$Skill, [string]$Version,
    [switch]$List, [switch]$Update, [switch]$Uninstall, [switch]$DryRun, [switch]$Help
  )
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'

  function Say($text) { Write-Host $text }

  if ($Help) {
    Say @'
AI Engineer Toolkit installer

  (no option)      install all skills and both agents, or bring them up to date
  -Skill NAME      install only this skill. Use commas for more.
                   The name "agents" stands for argus and atlas
  -List            show what there is and whether each part is installed
  -Update          fetch the newest version of what is installed
  -Uninstall       remove what this installer made. Add -Skill for one skill
  -Version TAG     use this tag or branch, and stay on it.
                   "-Version latest" goes back to the newest
  -DryRun          say what would happen and change nothing
  -Help            show this text
'@
    return
  }

  if ($IsLinux -or $IsMacOS) { throw 'this script is for Windows. On macOS and Linux use get.sh.' }
  if ($List.IsPresent + $Update.IsPresent + $Uninstall.IsPresent -gt 1) {
    throw 'use only one of -List, -Update and -Uninstall.'
  }

  $wanted = @($Skill | ForEach-Object { $_ -split '[, ]' } | Where-Object { $_ } | Select-Object -Unique)
  foreach ($text in $wanted + $Version) {
    if ($text -and $text -notmatch '^[A-Za-z0-9][A-Za-z0-9._/-]*$') { throw "this name is not allowed: $text" }
  }

  $repo = $env:AI_ENGINEER_TOOLKIT_REPO
  if (-not $repo) { $repo = 'https://github.com/lirielgozi/ai-engineer-toolkit.git' }
  $config = $env:CLAUDE_CONFIG_DIR
  if (-not $config) { $config = Join-Path $env:USERPROFILE '.claude' }
  $config = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($config)
  $skillsDir = Join-Path $config 'skills'
  $agentsDir = Join-Path $config 'agents'
  $root = Join-Path $config 'ai-engineer-toolkit'
  $versions = Join-Path $root 'versions'
  $stateFile = Join-Path $root 'state'
  $run = @{ Tmp = '' }

  function Test-Source($source) {
    if ($source -notmatch '^(https://|file:///)' -and -not (Test-Path -LiteralPath $source)) {
      throw "the source must be an https:// address or a local path, not: $source"
    }
  }

  function Read-State($key) {
    if (Test-Path -LiteralPath $stateFile) {
      foreach ($line in [IO.File]::ReadAllLines($stateFile)) {
        if ($line.StartsWith("$key=")) { return $line.Substring($key.Length + 1).Trim() }
      }
    }
    return ''
  }

  function Save-State($ref, $skills, $id) {
    # The same format as get.sh, without a byte order mark.
    [IO.File]::WriteAllText($stateFile, "ref=$ref`nskills=$skills`nversion=$id`n")
  }

  # Where a part goes. The two agents are one part, called agents.
  function Get-PartPath($name) {
    if ($name -eq 'agents') { return Join-Path $agentsDir 'ai-engineer-toolkit' }
    return Join-Path $skillsDir $name
  }

  # True when the user has an agent of their own called argus or atlas. Claude
  # Code loads only one agent for each name, so ours would get in its way.
  function Test-SameAgents {
    if (-not (Test-Path -LiteralPath $agentsDir)) { return $false }
    $own = (Get-PartPath 'agents') + '\'
    foreach ($file in Get-ChildItem -LiteralPath $agentsDir -Filter *.md -File -Recurse) {
      if ($file.FullName.StartsWith($own, [StringComparison]::OrdinalIgnoreCase)) { continue }
      if (Select-String -LiteralPath $file.FullName -Pattern "^name:\s*[`"']?(argus|atlas)[`"']?\s*$" -Quiet) { return $true }
    }
    return $false
  }

  function Get-SkipReason($name) {
    if ($name -eq 'agents' -and -not (Test-Path -LiteralPath (Get-PartPath $name))) {
      return 'you have your own agent called argus or atlas'
    }
    return "$(Get-PartPath $name) was not made by this installer"
  }

  # Who made the part with this name: none, ours or other.
  function Get-Owner($name) {
    $item = Get-Item -LiteralPath (Get-PartPath $name) -Force -ErrorAction SilentlyContinue
    if (-not $item) {
      if ($name -eq 'agents' -and (Test-SameAgents)) { return 'other' }
      return 'none'
    }
    if (-not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { return 'other' }
    $target = [string]@($item.Target)[0] -replace '^\\[\\?]\?\\', ''
    if ($target.StartsWith("$versions\", [StringComparison]::OrdinalIgnoreCase)) { return 'ours' }
    return 'other'
  }

  # The names of the parts that this installer linked.
  function Get-OurLinks {
    if (Test-Path -LiteralPath $skillsDir) {
      foreach ($item in Get-ChildItem -LiteralPath $skillsDir -Force) {
        if ((Get-Owner $item.Name) -eq 'ours') { $item.Name }
      }
    }
    if ((Get-Owner 'agents') -eq 'ours') { 'agents' }
  }

  # Deletes the link only. The second value says not to go into the folder.
  function Remove-Link($name) { [IO.Directory]::Delete((Get-PartPath $name), $false) }

  # Deletes one folder, and only when it sits inside the toolkit folder or in
  # the temporary folder of this run.
  function Remove-Own($path) {
    if (-not $path -or -not (Test-Path -LiteralPath $path)) { return }
    $inside = $path.StartsWith("$root\", [StringComparison]::OrdinalIgnoreCase)
    $temp = $run.Tmp -and "$path\".StartsWith("$($run.Tmp)\", [StringComparison]::OrdinalIgnoreCase)
    if (-not $inside -and -not $temp) { throw "will not remove $path" }
    Remove-Item -LiteralPath $path -Recurse -Force
  }

  function Get-SkillNames($tree) {
    foreach ($dir in Get-ChildItem -LiteralPath (Join-Path $tree 'skills') -Directory -ErrorAction SilentlyContinue) {
      if (Test-Path -LiteralPath (Join-Path $dir.FullName 'SKILL.md')) { $dir.Name }
    }
  }

  # Everything that can be installed. An older version may have no agents.
  function Get-PartNames($tree) {
    Get-SkillNames $tree
    if (Test-Path -LiteralPath (Join-Path $tree 'agents\argus.md')) { 'agents' }
  }

  function Get-Files($tree) {
    Get-ChildItem -LiteralPath $tree -Recurse -File -Force |
      Where-Object { $_.FullName -notmatch '\\__pycache__\\' -and $_.Name -ne '.fetched' }
  }

  # True when someone edited a file in this version after it was fetched.
  function Test-Edited($tree) {
    $marker = Join-Path $tree '.fetched'
    if (-not (Test-Path -LiteralPath $marker)) { return $false }
    $time = (Get-Item -LiteralPath $marker -Force).LastWriteTimeUtc
    return [bool](Get-Files $tree | Where-Object { $_.LastWriteTimeUtc -gt $time } | Select-Object -First 1)
  }

  # Puts the toolkit under the temporary folder. Returns its path and version.
  function Get-Toolkit($ref) {
    $src = Join-Path $run.Tmp 'src'
    if (Get-Command git -CommandType Application -ErrorAction SilentlyContinue) {
      Test-Source $repo
      Say 'Fetching the toolkit with git'
      $gitArgs = @('-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1')
      if ($ref -ne 'latest') { $gitArgs += @('--branch', $ref) }
      # git writes notes to its error stream, and those must not stop the script.
      $ErrorActionPreference = 'Continue'
      & git @gitArgs -- $repo $src | Out-Null
      $code = $LASTEXITCODE
      $id = if ($code -eq 0) { [string](& git -C $src rev-parse HEAD) }
      $ErrorActionPreference = 'Stop'
      if ($code -ne 0 -or -not $id) {
        throw "git could not fetch $repo ($ref). Check the connection and the version name. If the repository is private, your git needs access to it. Nothing was changed."
      }
      Remove-Own (Join-Path $src '.git')
    } else {
      if ($ref -eq 'latest') { $ref = 'HEAD' }
      $url = $env:AI_ENGINEER_TOOLKIT_ARCHIVE
      if (-not $url) { $url = "https://github.com/lirielgozi/ai-engineer-toolkit/archive/$ref.zip" }
      Test-Source $url
      Say 'git was not found, so this downloads an archive instead'
      $zip = Join-Path $run.Tmp 'toolkit.zip'
      if ($url -like 'https://*') {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        try { Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing }
        catch {
          throw "could not download $url. Check the connection and the version name. A private repository cannot be downloaded this way, it needs git. Nothing was changed. ($($_.Exception.Message))"
        }
      } else { Copy-Item -LiteralPath ($url -replace '^file:///', '') -Destination $zip }
      Expand-Archive -LiteralPath $zip -DestinationPath $src
      # Archives made by git carry the commit as the comment at the very end.
      $bytes = [IO.File]::ReadAllBytes($zip)
      $id = [Text.Encoding]::ASCII.GetString($bytes, [Math]::Max(0, $bytes.Length - 40), [Math]::Min(40, $bytes.Length))
      if ($id -notmatch '^[0-9a-f]{40}$') { $id = [DateTime]::UtcNow.ToString('yyyyMMddHHmmss') }
      $src = (Get-ChildItem -LiteralPath $src -Directory | Select-Object -First 1).FullName
    }
    if (-not @(Get-SkillNames $src)) { throw 'the fetched copy has no skills in it. Nothing was changed.' }
    return @{ Path = $src; Id = $id.Substring(0, [Math]::Min(12, $id.Length)) }
  }

  # Removes the versions nothing uses. A version with edited files is kept.
  function Remove-OldVersions($keep) {
    if (-not (Test-Path -LiteralPath $versions)) { return }
    foreach ($dir in Get-ChildItem -LiteralPath $versions -Directory) {
      if ($dir.Name -eq $keep) { continue }
      if (Test-Edited $dir.FullName) { Say "  kept       $($dir.FullName) (you changed files in it)"; continue }
      try { Remove-Own $dir.FullName }
      catch { Say "  left       $($dir.FullName) (in use, the next run removes it)" }
    }
  }

  function Remove-EmptyFolders {
    foreach ($dir in $versions, $root) {
      if ((Test-Path -LiteralPath $dir) -and -not (Get-ChildItem -LiteralPath $dir -Force)) { [IO.Directory]::Delete($dir, $false) }
    }
  }

  function New-Temp($parent) {
    $run.Tmp = Join-Path $parent ('tmp-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
    New-Item -ItemType Directory -Force $run.Tmp | Out-Null
  }

  function Invoke-List($ref) {
    $id = Read-State 'version'
    $src = Join-Path $versions $id
    if (-not $id -or -not (Test-Path -LiteralPath $src)) {
      New-Temp ([IO.Path]::GetTempPath())
      $src = (Get-Toolkit $ref).Path
    }
    Say 'In the toolkit (agents means argus and atlas):'
    foreach ($name in Get-PartNames $src) {
      $status = switch (Get-Owner $name) {
        'ours' { 'installed' }
        'none' { 'not installed' }
        default { "not installed, because $(Get-SkipReason $name)" }
      }
      Say ('  {0,-20} {1}' -f $name, $status)
    }
  }

  function Invoke-Uninstall($ref) {
    $ours = @(Get-OurLinks)
    foreach ($name in $wanted) {
      if ($ours -notcontains $name) { throw "$name was not installed by this installer, so there is nothing to remove." }
    }
    $remove = @($ours | Where-Object { -not $wanted.Count -or $wanted -contains $_ })
    $left = @($ours | Where-Object { $remove -notcontains $_ })
    foreach ($name in $remove) {
      if ($DryRun) { Say "  would remove  $name" } else { Remove-Link $name; Say "  removed    $name" }
    }
    if ($left.Count) {
      if (-not $DryRun) { Save-State $ref ($left -join ' ') (Read-State 'version') }
    } elseif (-not (Test-Path -LiteralPath $root)) {
      if (-not $remove.Count) { Say 'Nothing is installed.' }
      return
    } elseif ($DryRun) { Say "  would remove  $root" }
    else {
      Remove-OldVersions ''
      if (Test-Path -LiteralPath $stateFile) { Remove-Item -LiteralPath $stateFile -Force }
      # Only empty folders go, so anything that was kept stays.
      Remove-EmptyFolders
      if (-not (Test-Path -LiteralPath $root)) { Say "  removed    $root" }
    }
    if ($DryRun) { Say 'Dry run. Nothing was changed.' } else { Say 'Done. Restart Claude Code.' }
  }

  function Invoke-Install($ref) {
    $saved = Read-State 'skills'
    if ($Update -and -not $saved) { throw 'nothing is installed yet. Run it again without -Update.' }
    if ($DryRun) { New-Temp ([IO.Path]::GetTempPath()) }
    else {
      New-Item -ItemType Directory -Force $versions | Out-Null
      New-Temp $root
    }
    $kit = Get-Toolkit $ref
    $all = @(Get-PartNames $kit.Path)
    foreach ($name in $wanted) {
      if ($all -notcontains $name) { throw "there is no skill called $name. The names are: $($all -join ', ')" }
    }

    # What to have at the end: all of them, or the earlier choice plus the new one.
    $takeAll = $saved -eq 'all' -or (-not $Update -and -not $wanted.Count)
    $chosen = @($saved -split ' ') + $wanted
    $names = @($all | Where-Object { $takeAll -or $chosen -contains $_ -or (Get-Owner $_) -eq 'ours' })
    $skipped = @($names | Where-Object { (Get-Owner $_) -eq 'other' })
    $ready = @($names | Where-Object { $skipped -notcontains $_ })
    $dest = Join-Path $versions $kit.Id

    if ($DryRun) {
      Say "  would use     version $($kit.Id) in $dest"
      foreach ($name in $ready) { Say "  would link    $name -> $(Get-PartPath $name)" }
      foreach ($name in $skipped) { Say "  would skip    $name, because $(Get-SkipReason $name)" }
      Say 'Dry run. Nothing was changed.'
      return
    }

    $marker = Join-Path $dest '.fetched'
    if (-not (Test-Path -LiteralPath $marker)) {
      # No marker means an earlier copy stopped half way.
      Remove-Own $dest
      # A virus scanner can hold a new folder for a moment, so copy if it will not move.
      try { Move-Item -LiteralPath $kit.Path -Destination $dest }
      catch { Remove-Own $dest; Copy-Item -LiteralPath $kit.Path -Destination $dest -Recurse }
      [IO.File]::WriteAllText($marker, '')
      # Times in a zip have no time zone, so a new file can look newer than now.
      $newest = (Get-Files $dest | Measure-Object -Property LastWriteTimeUtc -Maximum).Maximum
      if ($newest -gt [DateTime]::UtcNow) { (Get-Item -LiteralPath $marker -Force).LastWriteTimeUtc = $newest }
    }

    if ($ready.Count) {
      $shell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
      $before = $env:CLAUDE_CONFIG_DIR
      try {
        $env:CLAUDE_CONFIG_DIR = $config
        $out = & $shell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $dest 'install.ps1') -Skill ($ready -join ',') | Out-String
        if ($LASTEXITCODE -ne 0) { throw "linking the skills failed: $out" }
      } finally { $env:CLAUDE_CONFIG_DIR = $before }
    }
    foreach ($name in $ready) { Say "  installed  $name" }
    foreach ($name in @(Get-OurLinks)) {
      if ($all -notcontains $name) { Remove-Link $name; Say "  removed    $name (no longer in the toolkit)" }
    }
    Save-State $ref $(if ($takeAll) { 'all' } else { $names -join ' ' }) $kit.Id
    Remove-OldVersions $kit.Id

    foreach ($name in $skipped) { Say "  SKIPPED    ${name}: $(Get-SkipReason $name)." }
    if ($skipped.Count) { Say 'To install a skipped part, move what is there away and run this again.' }
    if (-not $ready.Count) { throw 'nothing was installed.' }
    Say ''
    Say "The skills are linked in $skillsDir"
    if ((Get-Owner 'agents') -eq 'ours') { Say "The agents argus and atlas are linked in $agentsDir" }
    Say "The toolkit is in $root (version $($kit.Id))"
    if ($ref -ne 'latest') { Say "It stays on $ref. Use -Version latest to follow the newest version." }
    Say 'Done. Restart Claude Code, because skills and agents load when it starts.'
  }

  # A folder with content and neither of our two entries is not ours to change.
  if ((Test-Path -LiteralPath $root) -and -not (Test-Path -LiteralPath $stateFile) -and
      -not (Test-Path -LiteralPath $versions) -and (Get-ChildItem -LiteralPath $root -Force)) {
    throw "$root exists and was not made by this installer. Move it away and run this again."
  }
  $ref = $Version
  if (-not $ref) { $ref = Read-State 'ref' }
  if (-not $ref) { $ref = 'latest' }

  try {
    if ($List) { Invoke-List $ref }
    elseif ($Uninstall) { Invoke-Uninstall $ref }
    else { Invoke-Install $ref }
  } finally {
    if ($run.Tmp) { Remove-Own $run.Tmp }
    # After a failed first run, leave no empty folders.
    if (-not (Test-Path -LiteralPath $stateFile)) { Remove-EmptyFolders }
  }
}

Install-Toolkit @args

} @args }
