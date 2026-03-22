$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$csvPath = "C:\Users\SSAFY\Desktop\2학기 2PJT\WishHourExplain\2026.03.11(수)\2026-03-11_1724_국가코드4컬럼_seed.csv"
$postgresDir = Join-Path $repoRoot "docker\postgres"
$initdbDir = Join-Path $postgresDir "initdb"
$manualDir = Join-Path $postgresDir "manual"

$legacyOutFile = Join-Path $postgresDir "init.sql"
$schemaOutFile = Join-Path $initdbDir "01_schema.sql"
$seedOutFile = Join-Path $initdbDir "02_country_seed.sql"
$manualSeedOutFile = Join-Path $manualDir "country_seed.sql"

New-Item -ItemType Directory -Path $postgresDir -Force | Out-Null
New-Item -ItemType Directory -Path $initdbDir -Force | Out-Null
New-Item -ItemType Directory -Path $manualDir -Force | Out-Null

$rows = Import-Csv -LiteralPath $csvPath

# Keep last row per country_code, matching prior dedupe behavior.
$dedupByCode = @{}
foreach ($row in $rows) {
    $pkRaw = $row."PK_숫자"
    $codeRaw = $row."country_code"
    $continentRaw = $row."대륙명"
    $nameRaw = $row."한글명"

    if ([string]::IsNullOrWhiteSpace($pkRaw) -or
        [string]::IsNullOrWhiteSpace($codeRaw) -or
        [string]::IsNullOrWhiteSpace($continentRaw) -or
        [string]::IsNullOrWhiteSpace($nameRaw)) {
        continue
    }

    $pk = 0
    if (-not [int]::TryParse($pkRaw, [ref]$pk)) {
        continue
    }

    $code = $codeRaw.Trim().ToUpperInvariant()
    $dedupByCode[$code] = [pscustomobject]@{
        country_id = $pk
        country_code = $code
        continent = $continentRaw.Trim()
        country_name = $nameRaw.Trim()
    }
}

$finalRows = $dedupByCode.Values | Sort-Object country_id, country_code

$schemaStatements = @(
    "-- 1) Ensure base table and columns",
    "CREATE TABLE IF NOT EXISTS country (",
    "    country_id BIGINT PRIMARY KEY,",
    "    country_name VARCHAR(100) NOT NULL,",
    "    continent VARCHAR(50) NOT NULL,",
    "    country_code VARCHAR(2) NOT NULL,",
    "    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),",
    "    updated_at TIMESTAMPTZ DEFAULT NOW()",
    ");",
    "",
    "-- 2) Migrate legacy columns if present",
    'DO $$',
    "BEGIN",
    "    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'iso2')",
    "       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'country_code') THEN",
    "        ALTER TABLE country RENAME COLUMN iso2 TO country_code;",
    "    END IF;",
    'END $$;',
    "",
    "ALTER TABLE country ADD COLUMN IF NOT EXISTS country_code VARCHAR(2);",
    "ALTER TABLE country ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;",
    "ALTER TABLE country ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;",
    "ALTER TABLE country DROP COLUMN IF EXISTS iso2;",
    "ALTER TABLE country DROP COLUMN IF EXISTS country_name_ko;",
    "",
    "-- Normalize shape",
    "ALTER TABLE country ALTER COLUMN country_name TYPE VARCHAR(100);",
    "ALTER TABLE country ALTER COLUMN continent TYPE VARCHAR(50);",
    "ALTER TABLE country ALTER COLUMN country_code TYPE VARCHAR(2);",
    "UPDATE country",
    "SET created_at = COALESCE(created_at, NOW()),",
    "    updated_at = COALESCE(updated_at, NOW())",
    "WHERE created_at IS NULL OR updated_at IS NULL;",
    "",
    "ALTER TABLE country ALTER COLUMN created_at SET DEFAULT NOW();",
    "ALTER TABLE country ALTER COLUMN updated_at SET DEFAULT NOW();",
    "ALTER TABLE country ALTER COLUMN created_at SET NOT NULL;",
    "",
    "UPDATE country",
    "SET country_name = TRIM(country_name),",
    "    continent = TRIM(continent),",
    "    country_code = UPPER(TRIM(country_code));"
)

$seedStatements = @(
    "-- 3) Seed data (PK_숫자 -> country_id, country_code -> country_code, 대륙명 -> continent, 한글명 -> country_name)"
)

foreach ($r in $finalRows) {
    $id = $r.country_id
    $code = $r.country_code.Replace("'", "''")
    $continent = $r.continent.Replace("'", "''")
    $name = $r.country_name.Replace("'", "''")

    $seedStatements += "INSERT INTO country (country_id, country_name, continent, country_code) VALUES ($id, '$name', '$continent', '$code') ON CONFLICT (country_id) DO UPDATE SET country_name = EXCLUDED.country_name, continent = EXCLUDED.continent, country_code = EXCLUDED.country_code;"
}

$seedStatements += @(
    "",
    "-- 4) Constraints after seed",
    "ALTER TABLE country ALTER COLUMN country_name SET NOT NULL;",
    "ALTER TABLE country ALTER COLUMN continent SET NOT NULL;",
    "ALTER TABLE country ALTER COLUMN country_code SET NOT NULL;",
    'DO $$',
    "BEGIN",
    "    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uk_country_country_code') THEN",
    "        ALTER TABLE country ADD CONSTRAINT uk_country_country_code UNIQUE (country_code);",
    "    END IF;",
    'END $$;'
)

function Write-SqlFile {
    param(
        [string]$Path,
        [string[]]$HeaderComments,
        [string[]]$Statements
    )

    $sb = New-Object System.Text.StringBuilder
    foreach ($line in $HeaderComments) {
        [void]$sb.AppendLine($line)
    }
    [void]$sb.AppendLine("BEGIN;")
    [void]$sb.AppendLine("")

    foreach ($line in $Statements) {
        [void]$sb.AppendLine($line)
    }

    [void]$sb.AppendLine("")
    [void]$sb.AppendLine("COMMIT;")

    Set-Content -LiteralPath $Path -Value $sb.ToString() -Encoding UTF8
}

Write-SqlFile `
    -Path $schemaOutFile `
    -HeaderComments @(
        "-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv",
        "-- Source-of-truth for Docker first-time country schema bootstrap"
    ) `
    -Statements $schemaStatements

Write-SqlFile `
    -Path $seedOutFile `
    -HeaderComments @(
        "-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv",
        "-- Docker first-time country seed data"
    ) `
    -Statements $seedStatements

Write-SqlFile `
    -Path $manualSeedOutFile `
    -HeaderComments @(
        "-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv",
        "-- Manual country seed re-apply script for existing databases"
    ) `
    -Statements $seedStatements

Write-SqlFile `
    -Path $legacyOutFile `
    -HeaderComments @(
        "-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv",
        "-- Legacy consolidated file. Prefer docker/postgres/initdb and docker/postgres/manual."
    ) `
    -Statements ($schemaStatements + @("") + $seedStatements)

Write-Output "Wrote: $schemaOutFile"
Write-Output "Wrote: $seedOutFile"
Write-Output "Wrote: $manualSeedOutFile"
Write-Output "Wrote: $legacyOutFile"
Write-Output "Rows: $($finalRows.Count)"
