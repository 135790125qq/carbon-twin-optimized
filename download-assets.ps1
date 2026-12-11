param([string]$Source)
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    if ($Source) { node scripts/restore-assets.mjs $Source }
    else { node scripts/restore-assets.mjs }
    if ($LASTEXITCODE -ne 0) { throw 'Resource verification failed. See the missing file list above.' }
} finally { Pop-Location }
