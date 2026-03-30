param(
    [string]$ContainerName = "star-postgres-dev",
    [string]$DbUser = "app",
    [string]$DbName = "app"
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$seedPath = Join-Path $repoRoot "docker\postgres\manual\country_seed.sql"

if (-not (Test-Path -LiteralPath $seedPath)) {
    throw "Seed file not found: $seedPath"
}

$seedSql = Get-Content -LiteralPath $seedPath -Raw
$seedSql | docker exec -i $ContainerName psql -U $DbUser -d $DbName

if ($LASTEXITCODE -ne 0) {
    throw "docker exec psql failed with exit code $LASTEXITCODE"
}

Write-Output "Applied: $seedPath"
Write-Output "Container: $ContainerName"
Write-Output "Database: $DbName"
