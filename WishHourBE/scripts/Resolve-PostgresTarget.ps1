function Get-PostgresTarget {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ContainerName,
        [string]$DbUser,
        [string]$DbName,
        [string]$RepoRoot
    )

    $resolvedDbUser = $DbUser
    $resolvedDbName = $DbName

    if (-not [string]::IsNullOrWhiteSpace($resolvedDbUser) -and -not [string]::IsNullOrWhiteSpace($resolvedDbName)) {
        return @{
            DbUser = $resolvedDbUser.Trim()
            DbName = $resolvedDbName.Trim()
        }
    }

    $containerEnv = @{}
    $inspectOutput = docker inspect $ContainerName --format "{{range .Config.Env}}{{println .}}{{end}}" 2>$null
    if ($LASTEXITCODE -eq 0) {
        foreach ($line in $inspectOutput) {
            if ([string]::IsNullOrWhiteSpace($line) -or -not $line.Contains("=")) {
                continue
            }

            $parts = $line -split "=", 2
            $containerEnv[$parts[0]] = $parts[1]
        }
    }

    if ([string]::IsNullOrWhiteSpace($resolvedDbUser)) {
        $resolvedDbUser = [Environment]::GetEnvironmentVariable("DB_USERNAME")
        if ([string]::IsNullOrWhiteSpace($resolvedDbUser) -and $containerEnv.ContainsKey("POSTGRES_USER")) {
            $resolvedDbUser = $containerEnv["POSTGRES_USER"]
        }
    }

    if ([string]::IsNullOrWhiteSpace($resolvedDbName)) {
        $resolvedDbName = [Environment]::GetEnvironmentVariable("DB_NAME")
        if ([string]::IsNullOrWhiteSpace($resolvedDbName) -and $containerEnv.ContainsKey("POSTGRES_DB")) {
            $resolvedDbName = $containerEnv["POSTGRES_DB"]
        }
    }

    if (([string]::IsNullOrWhiteSpace($resolvedDbUser) -or [string]::IsNullOrWhiteSpace($resolvedDbName)) -and -not [string]::IsNullOrWhiteSpace($RepoRoot)) {
        $envPath = Join-Path $RepoRoot ".env"
        if (Test-Path -LiteralPath $envPath) {
            foreach ($line in Get-Content -LiteralPath $envPath) {
                if ([string]::IsNullOrWhiteSpace($line) -or $line.TrimStart().StartsWith("#") -or -not $line.Contains("=")) {
                    continue
                }

                $parts = $line -split "=", 2
                $key = $parts[0].Trim()
                $value = $parts[1].Trim()

                if ([string]::IsNullOrWhiteSpace($resolvedDbUser) -and $key -eq "DB_USERNAME") {
                    $resolvedDbUser = $value
                }

                if ([string]::IsNullOrWhiteSpace($resolvedDbName) -and $key -eq "DB_NAME") {
                    $resolvedDbName = $value
                }
            }
        }
    }

    if ([string]::IsNullOrWhiteSpace($resolvedDbUser) -or [string]::IsNullOrWhiteSpace($resolvedDbName)) {
        throw "Could not resolve database target. Pass -DbUser/-DbName explicitly, set DB_NAME/DB_USERNAME, or run the target container '$ContainerName' with POSTGRES_DB/POSTGRES_USER."
    }

    return @{
        DbUser = $resolvedDbUser.Trim()
        DbName = $resolvedDbName.Trim()
    }
}
