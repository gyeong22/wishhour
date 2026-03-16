$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$csvPath = "C:\Users\SSAFY\Desktop\2학기 2PJT\WishHourExplain\2026.03.11(수)\2026-03-11_1724_국가코드4컬럼_seed.csv"
$outDir = Join-Path $repoRoot "docker\postgres"
$outFile = Join-Path $outDir "init.sql"

New-Item -ItemType Directory -Path $outDir -Force | Out-Null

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

$sb = New-Object System.Text.StringBuilder

[void]$sb.AppendLine("-- Auto-generated from 2026-03-11_1724_국가코드4컬럼_seed.csv")
[void]$sb.AppendLine("-- Target schema: country(country_id, country_name, continent, country_code)")
[void]$sb.AppendLine("BEGIN;")
[void]$sb.AppendLine("")

[void]$sb.AppendLine("-- 1) Ensure base table and columns")
[void]$sb.AppendLine("CREATE TABLE IF NOT EXISTS country (")
[void]$sb.AppendLine("    country_id BIGINT PRIMARY KEY,")
[void]$sb.AppendLine("    country_name VARCHAR(100) NOT NULL,")
[void]$sb.AppendLine("    continent VARCHAR(50) NOT NULL,")
[void]$sb.AppendLine("    country_code VARCHAR(2) NOT NULL")
[void]$sb.AppendLine(");")
[void]$sb.AppendLine("")

[void]$sb.AppendLine("-- 2) Migrate legacy columns if present")
[void]$sb.AppendLine('DO $$')
[void]$sb.AppendLine("BEGIN")
[void]$sb.AppendLine("    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'iso2')")
[void]$sb.AppendLine("       AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'country' AND column_name = 'country_code') THEN")
[void]$sb.AppendLine("        ALTER TABLE country RENAME COLUMN iso2 TO country_code;")
[void]$sb.AppendLine("    END IF;")
[void]$sb.AppendLine('END $$;')
[void]$sb.AppendLine("")
[void]$sb.AppendLine("ALTER TABLE country ADD COLUMN IF NOT EXISTS country_code VARCHAR(2);")
[void]$sb.AppendLine("ALTER TABLE country DROP COLUMN IF EXISTS iso2;")
[void]$sb.AppendLine("ALTER TABLE country DROP COLUMN IF EXISTS country_name_ko;")
[void]$sb.AppendLine("")
[void]$sb.AppendLine("-- Normalize shape")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN country_name TYPE VARCHAR(100);")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN continent TYPE VARCHAR(50);")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN country_code TYPE VARCHAR(2);")
[void]$sb.AppendLine("")
[void]$sb.AppendLine("UPDATE country")
[void]$sb.AppendLine("SET country_name = TRIM(country_name),")
[void]$sb.AppendLine("    continent = TRIM(continent),")
[void]$sb.AppendLine("    country_code = UPPER(TRIM(country_code));")
[void]$sb.AppendLine("")

[void]$sb.AppendLine("-- 3) Seed data (PK_숫자 -> country_id, country_code -> country_code, 대륙명 -> continent, 한글명 -> country_name)")
foreach ($r in $finalRows) {
    $id = $r.country_id
    $code = $r.country_code.Replace("'", "''")
    $continent = $r.continent.Replace("'", "''")
    $name = $r.country_name.Replace("'", "''")

    $insert = "INSERT INTO country (country_id, country_name, continent, country_code) VALUES ($id, '$name', '$continent', '$code') ON CONFLICT (country_id) DO UPDATE SET country_name = EXCLUDED.country_name, continent = EXCLUDED.continent, country_code = EXCLUDED.country_code;"
    [void]$sb.AppendLine($insert)
}
[void]$sb.AppendLine("")

[void]$sb.AppendLine("-- 4) Constraints after seed")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN country_name SET NOT NULL;")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN continent SET NOT NULL;")
[void]$sb.AppendLine("ALTER TABLE country ALTER COLUMN country_code SET NOT NULL;")
[void]$sb.AppendLine('DO $$')
[void]$sb.AppendLine("BEGIN")
[void]$sb.AppendLine("    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uk_country_country_code') THEN")
[void]$sb.AppendLine("        ALTER TABLE country ADD CONSTRAINT uk_country_country_code UNIQUE (country_code);")
[void]$sb.AppendLine("    END IF;")
[void]$sb.AppendLine('END $$;')
[void]$sb.AppendLine("")
[void]$sb.AppendLine("COMMIT;")

Set-Content -LiteralPath $outFile -Value $sb.ToString() -Encoding UTF8

Write-Output "Wrote: $outFile"
Write-Output "Rows: $($finalRows.Count)"
