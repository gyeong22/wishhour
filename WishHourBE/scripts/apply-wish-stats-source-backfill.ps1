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
$backfillPath = Join-Path $repoRoot "docker\postgres\manual\wish_stats_source_backfill.sql"

if (-not (Test-Path -LiteralPath $backfillPath)) {
    throw "Backfill file not found: $backfillPath"
}

$backfillSql = Get-Content -LiteralPath $backfillPath -Raw
$backfillSql | docker exec -i $ContainerName psql -U $DbUser -d $DbName

if ($LASTEXITCODE -ne 0) {
    throw "docker exec psql failed with exit code $LASTEXITCODE"
}

Write-Output "Applied: $backfillPath"
Write-Output "Container: $ContainerName"
Write-Output "DbUser: $DbUser"
Write-Output "Database: $DbName"
