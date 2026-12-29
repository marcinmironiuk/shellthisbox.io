$ErrorActionPreference = 'Stop'
$hugo = Get-Command hugo -CommandType Application -ErrorAction SilentlyContinue
if (-not $hugo) {
    throw 'Hugo was not found on PATH. Install Hugo or add its installation directory to PATH, then run Start-Local.cmd again.'
}

Set-Location -LiteralPath $PSScriptRoot
& $hugo.Source server --source $PSScriptRoot --config config.toml,config.local.toml --bind 127.0.0.1 --port 1315 --disableFastRender
exit $LASTEXITCODE
