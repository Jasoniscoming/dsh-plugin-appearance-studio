#requires -Version 5.1
<#
.SYNOPSIS
Install the bundled, unmodified KingHwa OldSong v3.0 font for the current Windows user.

.DESCRIPTION
This is an opt-in helper; DSH never runs it automatically. It verifies the
official TTF hash, copies it to %LOCALAPPDATA%\Microsoft\Windows\Fonts and
registers it under HKCU. Administrator rights are not required.
#>
[CmdletBinding()]
param(
    [switch]$Force
)

$ErrorActionPreference = 'Stop'
$expectedHash = 'F7FEF9FC413E9E2343F0BB432C51CCA41C44B8FE37F071DC86B050896AE9F9E2'
$fontName = 'KingHwa_OldSong-v3.0.ttf'
$repoRoot = Split-Path -Parent $PSScriptRoot
$source = Join-Path $repoRoot "assets\fonts\$fontName"

if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
    throw "Bundled font not found: $source"
}
$sourceHash = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
if ($sourceHash -ne $expectedHash) {
    throw "Bundled font hash mismatch. Expected $expectedHash, got $sourceHash."
}

$fontsDir = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$destination = Join-Path $fontsDir $fontName
New-Item -ItemType Directory -Path $fontsDir -Force | Out-Null

if (Test-Path -LiteralPath $destination -PathType Leaf) {
    $installedHash = (Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash
    if ($installedHash -ne $expectedHash) {
        if (-not $Force) {
            throw "A different file already exists at $destination. Close DSH, then rerun with -Force only if replacing that font is intended."
        }
        Copy-Item -LiteralPath $source -Destination $destination -Force
    }
}
else {
    Copy-Item -LiteralPath $source -Destination $destination
}

$registryPath = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
$valueName = 'KingHwa OldSong v3.0 (TrueType)'
if (-not (Test-Path -LiteralPath $registryPath)) {
    New-Item -Path $registryPath -Force | Out-Null
}
$entry = Get-ItemProperty -LiteralPath $registryPath -ErrorAction SilentlyContinue
$current = $entry.PSObject.Properties[$valueName].Value
if ($current -ne $destination) {
    New-ItemProperty -LiteralPath $registryPath -Name $valueName -Value $destination -PropertyType String -Force | Out-Null
}

Write-Host 'KingHwa OldSong v3.0 is installed for the current Windows user.'
Write-Host 'Fully quit and restart DSH to refresh the Chromium font cache.'
Write-Host "Source verified (SHA-256): $expectedHash"
