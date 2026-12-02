<#
.SYNOPSIS
    Links dev-standards into your personal Claude Code folder (~/.claude).

.DESCRIPTION
    Creates folder links (directory junctions; no admin rights needed):
        ~/.claude/skills/<skill>        -> <repo>/skills/<skill>   (kickoff, audit)
        ~/.claude/rules/dev-standards   -> <repo>/global
    Because these are links, editing this repo (or running git pull) updates
    every project right away. Run it again after moving the repo.

.PARAMETER RulesOnly
    Link only the always-on rules. Use this if you installed the skills as a plugin.

.PARAMETER Uninstall
    Remove the links this script created. Real folders are never touched.

.PARAMETER Force
    Replace an existing link that points somewhere else (never a real folder).

.PARAMETER ClaudeHome
    Your Claude config folder. Defaults to ~/.claude.

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
#>
[CmdletBinding()]
param(
    [switch]$RulesOnly,
    [switch]$Uninstall,
    [switch]$Force,
    [string]$ClaudeHome = (Join-Path $HOME '.claude')
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

function Get-Normalized([string]$path) {
    return [IO.Path]::GetFullPath($path).TrimEnd('\').ToLowerInvariant()
}

# $null if nothing is there; otherwise whether it's a link and where it points.
function Get-Existing([string]$path) {
    $item = Get-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
    if ($null -eq $item) { return $null }
    if ($item.LinkType -eq 'Junction' -or $item.LinkType -eq 'SymbolicLink') {
        return [pscustomobject]@{ IsLink = $true; Target = [string]($item.Target | Select-Object -First 1) }
    }
    return [pscustomobject]@{ IsLink = $false; Target = '' }
}

function Remove-Link([string]$path) {
    # Deleting a junction this way removes only the link, never the files it points to.
    [IO.Directory]::Delete($path, $false)
}

$links = @([pscustomobject]@{ Link = (Join-Path $ClaudeHome 'rules\dev-standards'); Target = (Join-Path $repo 'global') })
if (-not $RulesOnly) {
    foreach ($dir in Get-ChildItem -LiteralPath (Join-Path $repo 'skills') -Directory) {
        $links += [pscustomobject]@{ Link = (Join-Path $ClaudeHome ('skills\' + $dir.Name)); Target = $dir.FullName }
    }
}

$problems = 0
foreach ($l in $links) {
    $existing = Get-Existing $l.Link
    if ($Uninstall) {
        if ($null -eq $existing) { Write-Host "  not installed   $($l.Link)"; continue }
        if (-not $existing.IsLink) { Write-Warning "$($l.Link) is a real folder, not a link. Left it alone."; $problems++; continue }
        if ((Get-Normalized $existing.Target) -ne (Get-Normalized $l.Target)) { Write-Warning "$($l.Link) points to $($existing.Target), not this repo. Left it alone."; $problems++; continue }
        Remove-Link $l.Link
        Write-Host "  removed         $($l.Link)"
        continue
    }
    if ($null -ne $existing) {
        if (-not $existing.IsLink) { Write-Warning "$($l.Link) already exists as a real folder. Rename or remove it, then run this again."; $problems++; continue }
        if ((Get-Normalized $existing.Target) -eq (Get-Normalized $l.Target)) { Write-Host "  already linked  $($l.Link)"; continue }
        if (-not $Force) { Write-Warning "$($l.Link) points to $($existing.Target). Run again with -Force to point it at this repo."; $problems++; continue }
        Remove-Link $l.Link
    }
    $parent = Split-Path -Parent $l.Link
    if (-not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }
    New-Item -ItemType Junction -Path $l.Link -Target $l.Target | Out-Null
    Write-Host "  linked          $($l.Link) -> $($l.Target)"
}

Write-Host ''
if ($Uninstall) {
    Write-Host 'Uninstalled. Open a new Claude Code session for it to take effect.'
} elseif ($RulesOnly) {
    Write-Host 'Rules linked. Open a new Claude Code session: they load at startup.'
} else {
    Write-Host 'Done. Open a new Claude Code session: the always-on rules load at startup.'
    Write-Host 'Try /kickoff in a new project or /audit in an existing one.'
    Write-Host 'Undo: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Uninstall'
}
if ($problems -gt 0) { exit 1 }
