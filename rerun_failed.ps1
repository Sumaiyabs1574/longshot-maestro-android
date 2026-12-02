# Used by rerun_failed.bat. Finds the flows that FAILED in an earlier run and writes a Maestro config
# that runs only those flows.
#   -Source  a report folder (reports\regression_..., reports\02.camera_..., reports\full_run_...), or a
#            combined report folder (reports\combined_...): then its results.csv (latest result per flow) is used
#   -Out     folder for the new run; failed_flows.txt and rerun.cfg are written there
# Works on a finished run and on one that is still going or was stopped: it reads each flow's
# output\...\<flow name>\commands.json, where a failed flow has a step with status FAILED
# (optional steps that fail are WARNED, so they do not count).
param([Parameter(Mandatory)] [string] $Source, [Parameter(Mandatory)] [string] $Out)
$ErrorActionPreference = 'Stop'
$tests = (Resolve-Path 'tests').Path

# Flow name (the "name:" line at the top of each flow) -> path relative to tests\
$byName = @{}
Get-ChildItem $tests -Recurse -Filter *.yaml | ForEach-Object {
    $m = Select-String -Path $_.FullName -Pattern '^name:\s*(.+?)\s*$' | Select-Object -First 1
    if ($m) {
        $n = $m.Matches[0].Groups[1].Value.Trim('"', "'"); $rel = $_.FullName.Substring($tests.Length + 1)
        $byName[$n] = $rel
        # Maestro writes "/" in a flow name as "_" in its output folder ("W/H" -> "W_H"), so match that too.
        $byName[$n.Replace('/', '_')] = $rel
    }
}

$failed = @(); $unknown = @()
# A combined report folder (combine_report.bat): its results.csv already holds the LATEST result per flow,
# so only flows whose latest result is FAILED are run again (not ones that failed once and passed later).
$csv = Join-Path $Source 'results.csv'
if (Test-Path $csv) {
    Import-Csv $csv | Where-Object { $_.Status -eq 'FAILED' } | ForEach-Object {
        if ($_.File -and (Test-Path (Join-Path $tests $_.File))) { $failed += $_.File } else { $unknown += $_.Name }
    }
} else {
Get-ChildItem $Source -Recurse -Filter commands.json | ForEach-Object {
    if ((Get-Content $_.FullName -Raw) -match '"status"\s*:\s*"FAILED"') {
        $flow = $_.Directory.Name
        if ($byName.ContainsKey($flow)) { $failed += $byName[$flow] } else { $unknown += $flow }
    }
}
}
$failed = @($failed | Sort-Object -Unique)

if ($unknown) { Write-Host "Failed flows with no matching file in tests (renamed or deleted?):"; $unknown | ForEach-Object { Write-Host "  $_" } }
if (-not $failed) { Write-Host "No failed flows found in $Source"; exit 2 }

New-Item -ItemType Directory -Force $Out | Out-Null
$failed | Set-Content (Join-Path $Out 'failed_flows.txt')
# Paths are relative to the tests folder, forward slashes; .cfg so Maestro Studio does not load it as a flow.
$cfg = @("# Failed flows from $Source", 'flows:') + ($failed | ForEach-Object { '  - "' + ($_ -replace '\\', '/') + '"' })
$cfg | Set-Content (Join-Path $Out 'rerun.cfg')
Write-Host "Failed flows to run again: $($failed.Count)"
$failed | ForEach-Object { Write-Host "  $_" }
exit 0
