param(
    [int]$Port = 3000,
    [int]$StressThreads = 50,
    [int]$StressRampUp = 5,
    [int]$StressDuration = 20
)

$ErrorActionPreference = "Stop"

$StressDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $StressDir
$BackendDir = Join-Path $RootDir "04_PoC_Backend"
$JMeterBat = "C:\Users\ASUS\AppData\Local\Programs\apache-jmeter-5.6.3\bin\jmeter.bat"

if (-not (Test-Path $JMeterBat)) {
    throw "Apache JMeter tidak ditemukan di $JMeterBat"
}

function Start-PoCServer([int]$SimulateIoMs) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "node"
    $psi.Arguments = "src/server.js"
    $psi.WorkingDirectory = $BackendDir
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.Environment["PORT"] = "$Port"
    $psi.Environment["HOST"] = "127.0.0.1"
    $psi.Environment["ALLOW_TEST_RESET"] = "true"
    $psi.Environment["SIMULATE_IO_MS"] = "$SimulateIoMs"
    $proc = [System.Diagnostics.Process]::Start($psi)

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 250
        try {
            $h = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/health" -Method Get -TimeoutSec 2
            if ($h.status -eq "UP") { return $proc }
        } catch {}
    }
    throw "Server PoC gagal start di port $Port"
}

function Stop-PoCServer($proc) {
    if ($proc -and -not $proc.HasExited) {
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
        $proc.WaitForExit(3000) | Out-Null
    }
}

function Clean-Dir([string]$path) {
    if (Test-Path $path) { Remove-Item -Recurse -Force $path }
    New-Item -ItemType Directory -Force -Path $path | Out-Null
}

function Invoke-JMeter([string]$PlanPath, [string]$OutDir, [string[]]$ExtraArgs) {
    Clean-Dir $OutDir
    $jtl = Join-Path $OutDir "results.jtl"
    $reportDir = Join-Path $OutDir "report"
    $logFile = Join-Path $OutDir "jmeter.log"
    $args = @(
        "-n",
        "-t", $PlanPath,
        "-l", $jtl,
        "-j", $logFile,
        "-e",
        "-o", $reportDir,
        "-Jhost=127.0.0.1",
        "-Jport=$Port"
    ) + $ExtraArgs
    & $JMeterBat @args
    if ($LASTEXITCODE -ne 0) {
        throw "JMeter exited with code $LASTEXITCODE ($PlanPath)"
    }
}

$serverProc = $null
try {
    Write-Host "=== [1/4] Starting Node.js PoC Server (SIMULATE_IO_MS=0) ==="
    $serverProc = Start-PoCServer -SimulateIoMs 0

    $docLogin = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/auth/login" -Method Post -ContentType "application/json" -Body '{"identifier":"dokter@fonsvitae.org","password":"FonsVitae#2026"}'
    $pharmLogin = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/auth/login" -Method Post -ContentType "application/json" -Body '{"identifier":"apoteker@fonsvitae.org","password":"FonsVitae#2026"}'
    $cashierLogin = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/auth/login" -Method Post -ContentType "application/json" -Body '{"identifier":"resepsionis@fonsvitae.org","password":"FonsVitae#2026"}'
    $doctorJwt = $docLogin.accessToken
    $jwt = $pharmLogin.accessToken
    $cashierJwt = $cashierLogin.accessToken

    Write-Host "=== [2/4] Phase 1: Smoke Test (3 threads, 5s) ==="
    $smokeDir = Join-Path $StressDir "results_smoke"
    Invoke-JMeter -PlanPath (Join-Path $StressDir "simrs_stress_test.jmx") -OutDir $smokeDir -ExtraArgs @(
        "-Jthreads=3", "-Jrampup=1", "-Jduration=5", "-JdoctorToken=$doctorJwt", "-JpharmacistToken=$jwt"
    )
    $smokeStats = Get-Content (Join-Path $smokeDir "report\statistics.json") -Raw | ConvertFrom-Json
    if ($smokeStats.Total.errorPct -gt 0) {
        throw "Smoke test gagal dengan errorPct=$($smokeStats.Total.errorPct)%"
    }
    Write-Host ("Smoke OK: {0} samples, {1:N2} RPS, {2:N2}% error" -f $smokeStats.Total.sampleCount, $smokeStats.Total.throughput, $smokeStats.Total.errorPct)

    Write-Host "=== [3/4] Phase 2: Stress Test ($StressThreads threads, ${StressDuration}s) ==="
    Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/test/reset" -Method Post | Out-Null
    $stressOutDir = Join-Path $StressDir "results_stress"
    Invoke-JMeter -PlanPath (Join-Path $StressDir "simrs_stress_test.jmx") -OutDir $stressOutDir -ExtraArgs @(
        "-Jthreads=$StressThreads", "-Jrampup=$StressRampUp", "-Jduration=$StressDuration", "-JdoctorToken=$doctorJwt", "-JpharmacistToken=$jwt"
    )
    $stressStats = Get-Content (Join-Path $stressOutDir "report\statistics.json") -Raw | ConvertFrom-Json
    Write-Host ("Stress Done: Samples={0}, Throughput={1:N2} RPS, p95={2:N2} ms, Error={3:N2}%" -f $stressStats.Total.sampleCount, $stressStats.Total.throughput, $stressStats.Total.pct2ResTime, $stressStats.Total.errorPct)

    Stop-PoCServer $serverProc
    $serverProc = $null

    Write-Host "=== [4/4] Phase 3: Concurrency Anti Over-Dispensing (50 Simultaneous Threads, SIMULATE_IO_MS=5) ==="
    $serverProc = Start-PoCServer -SimulateIoMs 5
    Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/test/reset" -Method Post | Out-Null
    $concOutDir = Join-Path $StressDir "results_concurrency"
    Invoke-JMeter -PlanPath (Join-Path $StressDir "simrs_concurrency_test.jmx") -OutDir $concOutDir -ExtraArgs @(
        "-JjwtToken=$jwt"
    )

    $jtlRows = Import-Csv (Join-Path $concOutDir "results.jtl")
    $ok200 = @($jtlRows | Where-Object { $_.responseCode -eq "200" }).Count
    $conflict409 = @($jtlRows | Where-Object { $_.responseCode -eq "409" }).Count

    $pharmHeaders = @{ Authorization = "Bearer $jwt" }
    $cashierHeaders = @{ Authorization = "Bearer $cashierJwt" }
    $stockAfter = (Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/inventory/DRUG-RACE-01" -Headers $pharmHeaders).data.availableQty
    $invoiceCount = (Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/billing/invoices" -Headers $cashierHeaders).count

    $summary = [ordered]@{
        stress = [ordered]@{
            threads = $StressThreads
            durationSec = $StressDuration
            totalSamples = $stressStats.Total.sampleCount
            throughputRps = [math]::Round($stressStats.Total.throughput, 2)
            meanMs = [math]::Round($stressStats.Total.meanResTime, 2)
            p50Ms = [math]::Round($stressStats.Total.medianResTime, 2)
            p90Ms = [math]::Round($stressStats.Total.pct1ResTime, 2)
            p95Ms = [math]::Round($stressStats.Total.pct2ResTime, 2)
            p99Ms = [math]::Round($stressStats.Total.pct3ResTime, 2)
            errorPct = [math]::Round($stressStats.Total.errorPct, 2)
        }
        concurrency = [ordered]@{
            simultaneousThreads = 50
            initialStock = 10
            http200Count = $ok200
            http409Count = $conflict409
            finalStock = $stockAfter
            billingInvoiceCount = $invoiceCount
            overDispensingOccurred = ($stockAfter -lt 0 -or $ok200 -ne 10 -or $invoiceCount -ne 10)
        }
    }

    $summaryPath = Join-Path $StressDir "results_summary.json"
    $summary | ConvertTo-Json -Depth 4 | Set-Content -Path $summaryPath -Encoding UTF8
    Write-Host "Concurrency Verified: 200 OK=$ok200, 409 Conflict=$conflict409, Final Stock=$stockAfter, Invoices=$invoiceCount"

    if ($ok200 -ne 10 -or $conflict409 -ne 40 -or $stockAfter -ne 0 -or $invoiceCount -ne 10) {
        throw "Concurrency assertion failed!"
    }
}
finally {
    Stop-PoCServer $serverProc
}
