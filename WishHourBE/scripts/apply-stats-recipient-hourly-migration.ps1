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
$migrationPath = Join-Path $repoRoot "docker\postgres\migration\2026-03-23_stats_projection_recipient_hourly.sql"

if (-not (Test-Path -LiteralPath $migrationPath)) {
    throw "Migration file not found: $migrationPath"
}

$migrationSql = Get-Content -LiteralPath $migrationPath -Raw
$migrationSql | docker exec -i $ContainerName psql -U $DbUser -d $DbName

if ($LASTEXITCODE -ne 0) {
    throw "docker exec psql failed with exit code $LASTEXITCODE"
}

Write-Output "Applied: $migrationPath"
Write-Output "Container: $ContainerName"
Write-Output "DbUser: $DbUser"
Write-Output "Database: $DbName"
