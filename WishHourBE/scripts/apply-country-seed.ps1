param(
    [string]$ContainerName = "star-postgres-dev",
    [string]$DbUser = "",
    [string]$DbName = ""
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot "Resolve-PostgresTarget.ps1")
$postgresTarget = Get-PostgresTarget -ContainerName $ContainerName -DbUser $DbUser -DbName $DbName -RepoRoot $repoRoot
$DbUser = $postgresTarget.DbUser
$DbName = $postgresTarget.DbName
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
Write-Output "DbUser: $DbUser"
Write-Output "Database: $DbName"
