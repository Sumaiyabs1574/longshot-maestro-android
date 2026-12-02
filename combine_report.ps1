# Builds ONE report from several runs (e.g. a regression that was stopped plus the run that finished it).
# Reads every flow's commands.json under the given report folders; when a flow ran more than once, the
# LATEST result is kept (earlier ones are listed as "earlier runs"). Flows in tests\ that never ran are
# listed as "Not run", with the tags that explain why (e.g. needs-2-cameras is skipped by run_full.bat).
#
#   powershell -ExecutionPolicy Bypass -File combine_report.ps1
#       -> yesterday's regression + its continuation (the defaults below)
#   powershell -ExecutionPolicy Bypass -File combine_report.ps1 -Sources reports\a,reports\b -Title "My run"
#
# Output: reports\combined_<date>_<time>\report.html (open in a browser) and results.csv (Excel).
param(
  [string[]]$Sources = @('reports\regression_2026-11-09_1630', 'reports\full_run_2026-11-09_rest'),
  [string]$Title = 'Longshot full regression - 9-10 Nov 2026',
  [string]$Out = '',
  # Folder under tests\ to report on, e.g. 04.target_studio; 'all' = every flow. Empty = the regression (every folder except 04.target_studio).
  [string]$Scope = '',
  [switch]$Open
)
$ErrorActionPreference = 'Stop'
# from a .bat, "-Sources a,b" arrives as one string
$Sources = @($Sources | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
if (-not $Out) { $Out = Join-Path 'reports' ('combined_' + (Get-Date -Format 'yyyy-MM-dd_HHmmss')) }
New-Item -ItemType Directory -Force $Out | Out-Null
$outFull = (Resolve-Path $Out).Path
New-Item -ItemType Directory -Force (Join-Path $outFull 'img') | Out-Null

function Long([string]$p) { if ($p.StartsWith('\\?\')) { $p } else { '\\?\' + $p } }
function Short([string]$p) { if ($p.StartsWith('\\?\')) { $p.Substring(4) } else { $p } }
function Safe([string]$n) { $n -replace '[\\/:*?"<>|]', '_' }
function Esc([string]$s) { [System.Net.WebUtility]::HtmlEncode($s) }
function RelUrl([string]$from, [string]$to) {
  $u1 = New-Object System.Uri(($from.TrimEnd('\') + '\'))
  $u2 = New-Object System.Uri($to)
  $u1.MakeRelativeUri($u2).ToString()
}
# Screenshots are COPIED into <report>\img as half-size JPEGs with short names: the originals sit deep in the run
# folders (108 paths were over 260 characters on 2026-11-11, which browsers on Windows cannot open), and a report
# with its own img folder can be moved or zipped and shared.
Add-Type -AssemblyName System.Drawing
$script:imgMap = @{}; $script:imgN = 0
function Thumb([string]$src) {
  if ($script:imgMap.ContainsKey($src)) { return $script:imgMap[$src] }
  $script:imgN++
  $name = 'img/{0:0000}.jpg' -f $script:imgN
  $dst = [IO.Path]::Combine($outFull, 'img', ('{0:0000}.jpg' -f $script:imgN))
  try {
    $fs = [IO.File]::OpenRead((Long $src))
    try {
      $im = [System.Drawing.Image]::FromStream($fs)
      $w = [int]($im.Width / 2); $h = [int]($im.Height / 2)
      $bm = New-Object System.Drawing.Bitmap($w, $h)
      $g = [System.Drawing.Graphics]::FromImage($bm)
      $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($im, 0, 0, $w, $h); $g.Dispose()
      $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
      $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
      $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]80)
      $bm.Save($dst, $enc, $ep); $bm.Dispose(); $im.Dispose()
    } finally { $fs.Dispose() }
  } catch { $name = RelUrl $outFull $src }   # unreadable image: fall back to linking the original
  $script:imgMap[$src] = $name
  $name
}
function Cut([string]$s, [int]$n) { if ($s.Length -gt $n) { $s.Substring(0, $n) + '...' } else { $s } }
function SelText($sel) {
  if (-not $sel) { return '' }
  $parts = @()
  if ($sel.textRegex) { $parts += '"' + $sel.textRegex + '"' }
  if ($sel.idRegex) { $parts += 'id ' + $sel.idRegex }
  foreach ($rel in 'below', 'above', 'leftOf', 'rightOf', 'containsChild') { if ($sel.$rel) { $parts += $rel + ' ' + (SelText $sel.$rel) } }
  if ($sel.index) { $parts += 'index ' + $sel.index }
  if ($parts) { $parts -join ', ' } else { (ConvertTo-Json $sel -Compress -Depth 4) }
}
function CondText($c) {
  if (-not $c) { return '' }
  if ($c.visible) { return 'visible ' + (SelText $c.visible) }
  if ($c.notVisible) { return 'not visible ' + (SelText $c.notVisible) }
  if ($c.scriptCondition) { return 'true: ' + $c.scriptCondition }
  if ($c.platform) { return 'platform ' + $c.platform }
  ConvertTo-Json $c -Compress -Depth 4
}
# One readable line per Maestro command (config/variable plumbing returns $null and is left out)
function StepText($cmd) {
  $p = $cmd.PSObject.Properties | Select-Object -First 1
  if (-not $p) { return $null }
  $n = $p.Name; $v = $p.Value
  switch ($n) {
    'applyConfigurationCommand' { return $null }
    'defineVariablesCommand' { return $null }
    'runFlowCommand' {
      $t = if ($v.sourceDescription) { 'Run ' + $v.sourceDescription } else { 'Run steps' }
      if ($v.condition) { $t += '  (when ' + (CondText $v.condition) + ')' }
      return $t }
    'assertConditionCommand' { $t = 'Assert ' + (CondText $v.condition); if ($v.timeout) { $to = 0; $t += $(if ([int]::TryParse([string]$v.timeout, [ref]$to)) { "  (wait up to $($to / 1000) s)" } else { "  (wait up to $($v.timeout))" }) }; if ($v.optional) { $t += '  [optional]' }; return $t }
    'tapOnElement' { $t = 'Tap ' + (SelText $v.selector); if ($v.longPress) { $t = 'Long-press ' + (SelText $v.selector) }; return $t }
    'tapOnPointV2Command' { $t = if ($v.longPress) { 'Long-press at ' } else { 'Tap at ' }; return $t + $v.point }
    'swipeCommand' {
      $from = if ($v.startRelative) { $v.startRelative } elseif ($v.startPoint) { '{0},{1}' -f $v.startPoint.x, $v.startPoint.y } else { '' }
      $to = if ($v.endRelative) { $v.endRelative } elseif ($v.endPoint) { '{0},{1}' -f $v.endPoint.x, $v.endPoint.y } else { '' }
      if ($v.direction) { return "Swipe $($v.direction)" }
      return "Swipe $from -> $to  ($($v.duration) ms)" }
    'inputTextCommand' { return 'Type "' + $v.text + '"' }
    'eraseTextCommand' { return 'Erase text' }
    'launchAppCommand' { $t = 'Launch ' + $v.appId; if ($v.stopApp) { $t += ' (restart)' }; if ($v.clearState) { $t += ' (clear data)' }; return $t }
    'stopAppCommand' { return 'Stop ' + $v.appId }
    'backPressCommand' { return 'Press Back' }
    'pressKeyCommand' { return 'Press key ' + $v.code }
    'takeScreenshotCommand' { return 'Screenshot ' + $v.path }
    'runScriptCommand' { return 'Script ' + $v.sourceDescription }
    'evalScriptCommand' { return 'Eval ' + $v.scriptString }
    'copyTextCommand' { return 'Copy text ' + (SelText $v.selector) }
    'scrollUntilVisibleCommand' { return 'Scroll until visible ' + (SelText $v.selector) }
    'scrollCommand' { return 'Scroll' }
    'waitForAnimationToEndCommand' { return 'Wait for animation' }
    'setOrientationCommand' { return 'Rotate to ' + $v.orientation }
    'setAirplaneModeCommand' { return 'Airplane mode ' + $v.value }
    'hideKeyboardCommand' { return 'Hide keyboard' }
    'repeatCommand' { return 'Repeat' }
    'retryCommand' { return 'Retry block' }
    default { return ($n -replace 'Command$', '') + ' ' + (Cut (ConvertTo-Json $v -Compress -Depth 3) 120) }
  }
}

# --- every flow in tests\ (name -> file, area, tags); 04.target_studio is not part of the regression
$testsRoot = (Resolve-Path 'tests').Path
$catalog = @{}
foreach ($f in [IO.Directory]::EnumerateFiles($testsRoot, '*.yaml', [IO.SearchOption]::AllDirectories)) {
  $rel = $f.Substring($testsRoot.Length + 1)
  if ($Scope -eq 'all') { }
  elseif ($Scope) { if ($rel -notlike "$($Scope.TrimEnd('\'))\*") { continue } }
  elseif ($rel -like '04.target_studio\*') { continue }
  $text = [IO.File]::ReadAllText($f)
  $m = [regex]::Match($text, '(?m)^name:\s*"?(.+?)"?\s*$')
  if (-not $m.Success) { continue }
  $name = $m.Groups[1].Value
  $tags = ''
  $tm = [regex]::Match($text, '(?m)^tags:\s*\[(.*?)\]')
  if ($tm.Success) { $tags = ($tm.Groups[1].Value -replace '\s', '') }
  $area = Split-Path -Parent $rel
  # Target Studio copies (env FEED: 'studio', made by gen_studio_feed_flows.js) are keyed "<name>|studio": FLOW-1..5 and
  # CAPTURE-1 keep the original's name, so name alone would mix their results with the original's. Results are keyed
  # the same way from the FEED value Maestro records in commands.json.
  $key = Safe $name
  if ($text -match "(?m)^\s+FEED:\s*'studio'") { $key += '|studio' }
  $catalog[$key] = [pscustomobject]@{ Name = $name; File = $rel; Area = $area; Tags = $tags }
}

# --- every result under the sources
$results = @()
foreach ($src in $Sources) {
  if (-not (Test-Path $src)) { Write-Warning "Not found, skipped: $src"; continue }
  $srcFull = (Resolve-Path $src).Path
  foreach ($cj in [IO.Directory]::EnumerateFiles((Long $srcFull), 'commands.json', [IO.SearchOption]::AllDirectories)) {
    $dir = [IO.Path]::GetDirectoryName($cj)
    $flowName = [IO.Path]::GetFileName($dir)
    try { $raw = [IO.File]::ReadAllText($cj); $cmds = $raw | ConvertFrom-Json } catch { continue }
    if ($raw -match '"FEED"\s*:\s*"studio"') { $flowName += '|studio' }
    if (-not $cmds) { continue }
    $start = ($cmds | ForEach-Object { [double]$_.metadata.timestamp } | Measure-Object -Minimum).Minimum
    $end = ($cmds | ForEach-Object { [double]$_.metadata.timestamp + [double]$_.metadata.duration } | Measure-Object -Maximum).Maximum
    $failed = @($cmds | Where-Object { $_.metadata.status -eq 'FAILED' })
    $msg = ''
    if ($failed) {
      $withErr = @($failed | Where-Object { $_.metadata.error.message })
      if ($withErr) { $msg = $withErr[-1].metadata.error.message }
      if ($msg -match 'Device server died') { $msg = 'Device server died (another run was using the phone): ' + $msg }
    }
    $shot = ''
    $sd = [IO.Path]::Combine($dir, 'screenshots')
    if ([IO.Directory]::Exists($sd)) {
      $last = [IO.Directory]::GetFiles($sd, '*.png') | Sort-Object | Select-Object -Last 1
      if ($last) { $shot = Short $last }
    }
    $checks = @()
    $td = [IO.Path]::Combine($dir, 'takeScreenshot')
    if ([IO.Directory]::Exists($td)) { $checks = @([IO.Directory]::GetFiles($td, '*.png') | ForEach-Object { Short $_ }) }
    # steps for the details view: [status letter, text, ms]
    $steps = New-Object System.Collections.ArrayList
    foreach ($c in $cmds) {
      $t = StepText $c.command
      if ($null -eq $t) { continue }
      $s = switch ($c.metadata.status) { 'COMPLETED' { 'P' } 'FAILED' { 'F' } 'WARNED' { 'W' } 'SKIPPED' { 'S' } default { '?' } }
      [void]$steps.Add(@($s, (Cut $t 300), [int]$c.metadata.duration))
    }
    $srcReport = [IO.Path]::Combine($srcFull, 'report.html')
    $results += [pscustomobject]@{
      Key = $flowName; Status = $(if ($failed) { 'FAILED' } else { 'PASSED' })
      Start = [DateTimeOffset]::FromUnixTimeMilliseconds([long]$start).LocalDateTime
      Seconds = [math]::Round(($end - $start) / 1000)
      Message = $msg; Screenshot = $shot; Checks = $checks
      Source = (Split-Path -Leaf $srcFull); Folder = (Short $dir); Steps = $steps
      SourceReport = $(if ([IO.File]::Exists($srcReport)) { $srcReport } else { '' })
    }
  }
}
if (-not $results) { Write-Error 'No results found in the given folders.'; exit 1 }

# --- latest result per flow
# Flows with a tag in $keepNotRun are always listed NOT RUN, even when they ran (user decision 2026-11-11):
# needs-silent-camera = needs a camera that does not answer the scan, which the bench cannot produce.
$keepNotRun = @('needs-silent-camera')
$earlierOf = @{}; $runsOf = @{}
$rows = @()
foreach ($g in ($results | Group-Object Key)) {
  $sorted = @($g.Group | Sort-Object Start)
  $latest = $sorted[-1]
  $cat = $catalog[$g.Name]
  if ($cat -and @($keepNotRun | Where-Object { (',' + $cat.Tags + ',') -like "*,$_,*" }).Count) {
    $earlierOf[$g.Name] = (($sorted | ForEach-Object { '{0} {1:dd MMM HH:mm}' -f $_.Status, $_.Start }) -join '; ')
    $runsOf[$g.Name] = $sorted
    continue
  }
  $rows += [pscustomobject]@{
    Name = $(if ($cat) { $cat.Name } else { $g.Name }); Area = $(if ($cat) { $cat.Area } else { '(flow no longer in tests)' })
    File = $(if ($cat) { $cat.File } else { '' }); Tags = $(if ($cat) { $cat.Tags } else { '' })
    Status = $latest.Status; Start = $latest.Start; Seconds = $latest.Seconds; Message = $latest.Message
    Screenshot = $latest.Screenshot; Checks = $latest.Checks; Source = $latest.Source; Folder = $latest.Folder
    Earlier = (($sorted | Select-Object -SkipLast 1 | ForEach-Object { '{0} {1:dd MMM HH:mm}' -f $_.Status, $_.Start }) -join '; ')
    Latest = $latest; Runs = $sorted
  }
}
$ranKeys = @{}; foreach ($g in ($results | Group-Object Key)) { if (-not $earlierOf.ContainsKey($g.Name)) { $ranKeys[$g.Name] = 1 } }
foreach ($k in $catalog.Keys) {
  if ($ranKeys.ContainsKey($k)) { continue }
  $c = $catalog[$k]
  $why = @()
  if ((',' + $c.Tags + ',') -like '*,needs-silent-camera,*') { $why += 'tag needs-silent-camera (needs a camera that does not answer the scan; kept as not run)' }
  else { foreach ($t in 'needs-2-cameras', 'manual-step', 'needs-clean-install') { if ((',' + $c.Tags + ',') -like "*,$t,*") { $why += "tag $t (skipped by run_full.bat)" } } }
  if (-not $why) { $why = @('did not run (folder skipped or stopped before it)') }
  $rows += [pscustomobject]@{ Name = $c.Name; Area = $c.Area; File = $c.File; Tags = $c.Tags; Status = 'NOT RUN'
    Start = $null; Seconds = 0; Message = ($why -join ', '); Screenshot = ''; Checks = @(); Source = ''; Folder = ''
    Earlier = $(if ($earlierOf.ContainsKey($k)) { $earlierOf[$k] } else { '' })
    Latest = $null; Runs = $(if ($runsOf.ContainsKey($k)) { $runsOf[$k] } else { @() }) }
}
# flows deleted from tests\ since they ran: listed apart, not counted
$gone = @($rows | Where-Object { -not $_.File } | Sort-Object Name)
$rows = @($rows | Where-Object { $_.File } | Sort-Object Area, Name)

# --- CSV
$rows | Select-Object Area, Name, Status, @{n = 'Started'; e = { if ($_.Start) { $_.Start.ToString('yyyy-MM-dd HH:mm') } } },
  @{n = 'Duration_s'; e = { $_.Seconds } }, Message, Earlier, Tags, File, Source |
  Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $outFull 'results.csv')

# --- HTML
$pass = @($rows | Where-Object Status -eq 'PASSED').Count
$fail = @($rows | Where-Object Status -eq 'FAILED').Count
$notrun = @($rows | Where-Object Status -eq 'NOT RUN').Count
$total = $rows.Count
$ran = $pass + $fail
$rate = if ($ran) { [math]::Round(100 * $pass / $ran) } else { 0 }
$first = ($rows | Where-Object Start | Sort-Object Start | Select-Object -First 1).Start
$lastRow = ($rows | Where-Object Start | Sort-Object Start | Select-Object -Last 1)
$runTime = ($results | Measure-Object Seconds -Sum).Sum
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append(@"
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>$(Esc $Title)</title>
<style>
:root{--bg:#f6f7f9;--card:#fff;--ink:#1d2330;--mute:#5f6b7a;--line:#e3e6eb;--pass:#1f8a4c;--passbg:#e6f4ec;--fail:#c4302b;--failbg:#fbe9e8;--skip:#8a6d1f;--skipbg:#f8f1dc;--accent:#2f5bd3}
@media (prefers-color-scheme:dark){:root{--bg:#14171c;--card:#1c2027;--ink:#e6e9ee;--mute:#9aa4b2;--line:#2c323c;--pass:#4cc27e;--passbg:#183326;--fail:#ff6b63;--failbg:#3a1c1b;--skip:#e0c068;--skipbg:#352e18;--accent:#7b9cff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.wrap{max-width:1200px;margin:0 auto;padding:24px 16px 60px}h1{font-size:22px;margin:0 0 4px}.sub{color:var(--mute);margin:0 0 20px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px}.kpi b{display:block;font-size:26px;font-variant-numeric:tabular-nums}.kpi span{color:var(--mute);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.bar{display:flex;height:10px;border-radius:5px;overflow:hidden;margin:4px 0 24px;background:var(--line)}.bar i{display:block}
h2{font-size:16px;margin:28px 0 10px}table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:12px;color:var(--mute);font-weight:600;background:var(--bg)}
td.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.st{font-size:11px;font-weight:700;padding:2px 7px;border-radius:9px;white-space:nowrap}
.PASSED{color:var(--pass);background:var(--passbg)}.FAILED{color:var(--fail);background:var(--failbg)}.NOTRUN{color:var(--skip);background:var(--skipbg)}
.msg{color:var(--mute);font-size:12.5px;word-break:break-word}.area{font-weight:600}a{color:var(--accent)}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.filters button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:5px 12px;cursor:pointer;font:inherit}.filters button.on{border-color:var(--accent);color:var(--accent)}
input[type=search]{flex:1;min-width:180px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:5px 12px;font:inherit}
.scroll{overflow-x:auto}.earlier{font-size:11.5px;color:var(--mute)}
tr.row{cursor:pointer}tr.row:hover td{background:color-mix(in srgb,var(--accent) 6%,var(--card))}tr.row.open td{background:color-mix(in srgb,var(--accent) 10%,var(--card))}
.chev{display:inline-block;color:var(--mute);transition:transform .15s}tr.row.open .chev{transform:rotate(90deg)}
tr.det>td{padding:0;background:var(--bg)}.det-in{padding:16px 18px 20px;border-left:3px solid var(--accent)}
.det-in h3{font-size:15px;margin:0 0 4px}.meta{color:var(--mute);font-size:12px;margin-bottom:12px}.meta a{margin-right:10px}
.err{background:var(--failbg);color:var(--fail);border-radius:8px;padding:10px 12px;font:12.5px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;word-break:break-word;margin:0 0 14px}
.note{color:var(--skip);font-size:12.5px;margin:0 0 10px}
.cols{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px}@media (max-width:860px){.cols{grid-template-columns:1fr}}
.box{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;min-width:0}.box h4{margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}
.steps{max-height:460px;overflow:auto;font:12.5px/1.5 ui-monospace,Consolas,monospace}.stp{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;padding:2px 4px;border-radius:4px}
.stp .t{word-break:break-word}.stp .ms{color:var(--mute);white-space:nowrap}.stp.S{color:var(--mute);opacity:.6}.stp.F{background:var(--failbg);color:var(--fail);font-weight:600}.stp.W .i{color:var(--skip)}.stp.P .i{color:var(--pass)}
.stoggle{font:inherit;font-size:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:2px 10px;cursor:pointer;float:right;margin-top:-4px}
.shots{display:flex;flex-wrap:wrap;gap:10px}.shot{width:132px}.shot img{width:132px;height:auto;border-radius:6px;border:1px solid var(--line);display:block;cursor:zoom-in;background:#000}.shot span{display:block;font-size:11px;color:var(--mute);word-break:break-word;margin-top:3px}
.runs{width:100%;border:0}.runs td{border-bottom:1px solid var(--line);padding:5px 6px;font-size:12.5px}
#lb{position:fixed;inset:0;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;z-index:9;cursor:zoom-out;padding:16px}#lb img{max-width:100%;max-height:100%;border-radius:6px}#lb.on{display:flex}
</style></head><body><div class="wrap">
<h1>$(Esc $Title)</h1>
<p class="sub">From $(Esc ($first.ToString('dd MMM yyyy HH:mm'))) to $(Esc ($lastRow.Start.ToString('dd MMM yyyy HH:mm'))) &middot; device R58T33LAYTB &middot; sources: $(Esc (($Sources | ForEach-Object { Split-Path -Leaf $_ }) -join ', ')) &middot; latest result per flow &middot; generated $(Get-Date -Format 'dd MMM yyyy HH:mm')</p>
<div class="kpis">
<div class="kpi"><span>Flows</span><b>$total</b></div>
<div class="kpi"><span>Passed</span><b style="color:var(--pass)">$pass</b></div>
<div class="kpi"><span>Failed</span><b style="color:var(--fail)">$fail</b></div>
<div class="kpi"><span>Not run</span><b style="color:var(--skip)">$notrun</b></div>
<div class="kpi"><span>Pass rate (of run)</span><b>$rate%</b></div>
<div class="kpi"><span>Test time</span><b>$([math]::Floor($runTime/3600))h $([math]::Round(($runTime%3600)/60))m</b></div>
</div>
<div class="bar"><i style="width:$(100*$pass/$total)%;background:var(--pass)"></i><i style="width:$(100*$fail/$total)%;background:var(--fail)"></i><i style="width:$(100*$notrun/$total)%;background:var(--skip)"></i></div>
<h2>By area</h2><div class="scroll"><table><tr><th>Area</th><th class="num">Flows</th><th class="num">Passed</th><th class="num">Failed</th><th class="num">Not run</th><th class="num">Pass rate</th></tr>
"@)
foreach ($g in ($rows | Group-Object Area | Sort-Object Name)) {
  $p = @($g.Group | Where-Object Status -eq 'PASSED').Count; $f = @($g.Group | Where-Object Status -eq 'FAILED').Count; $n = @($g.Group | Where-Object Status -eq 'NOT RUN').Count
  $r = if (($p + $f) -gt 0) { '{0}%' -f [math]::Round(100 * $p / ($p + $f)) } else { '-' }
  [void]$sb.Append("<tr><td class=""area"">$(Esc $g.Name)</td><td class=""num"">$($g.Count)</td><td class=""num"">$p</td><td class=""num"">$f</td><td class=""num"">$n</td><td class=""num"">$r</td></tr>`n")
}
[void]$sb.Append(@"
</table></div>
<h2>All flows</h2>
<div class="filters"><button class="on" data-f="all">All ($total)</button><button data-f="FAILED">Failed ($fail)</button><button data-f="PASSED">Passed ($pass)</button><button data-f="NOTRUN">Not run ($notrun)</button><input type="search" placeholder="Search name, area or message"></div>
<div class="scroll"><table id="t"><tr><th>Status</th><th>Flow</th><th>Area</th><th>Result / reason</th><th class="num">Started</th><th class="num">Time</th></tr>
"@)
$details = New-Object System.Collections.ArrayList
$idx = 0
foreach ($r in $rows) {
  $cls = ($r.Status -replace ' ', '')
  $msg = if ($r.Status -eq 'PASSED') { '' } else { Esc $r.Message }
  $earlier = if ($r.Earlier) { "<div class=""earlier"">Earlier: $(Esc $r.Earlier)</div>" } else { '' }
  $started = if ($r.Start) { $r.Start.ToString('dd MMM HH:mm') } else { '' }
  $dur = if ($r.Seconds) { '{0}m {1:00}s' -f [math]::Floor($r.Seconds / 60), ($r.Seconds % 60) } else { '' }
  # details panel data (shown when the row is clicked)
  $shown = if ($r.Latest) { $r.Latest } elseif ($r.Runs.Count) { $r.Runs[-1] } else { $null }
  $shots = @()
  if ($shown) {
    # only the screen at failure is shown (user choice 2026-11-11); screenshot checks stay in the run folders
    if ($shown.Status -eq 'FAILED' -and $shown.Screenshot) { $shots += @{ u = (Thumb $shown.Screenshot); l = 'Screen at failure' } }
  }
  $runs = @($r.Runs | ForEach-Object { @{ s = $_.Status; at = $_.Start.ToString('dd MMM yyyy HH:mm'); src = $_.Source; d = ('{0}m {1:00}s' -f [math]::Floor($_.Seconds / 60), ($_.Seconds % 60)); m = $_.Message; dir = (RelUrl $outFull $_.Folder); rep = $(if ($_.SourceReport) { RelUrl $outFull $_.SourceReport } else { '' }) } })
  # assigned through a variable so a 1-step list stays a list (a $() would unroll it)
  $stepArr = if ($shown) { [object[]]$shown.Steps.ToArray() } else { [object[]]@() }
  [void]$details.Add(@{
    n = $r.Name; f = $r.File; tg = $r.Tags; s = $r.Status; m = $r.Message
    shownNote = $(if (-not $r.Latest -and $shown) { 'Not counted: steps below are from its last run.' } else { '' })
    steps = $stepArr
    shots = $shots; runs = $runs
    dir = $(if ($shown) { RelUrl $outFull $shown.Folder } else { '' })
    rep = $(if ($shown -and $shown.SourceReport) { RelUrl $outFull $shown.SourceReport } else { '' })
  })
  [void]$sb.Append("<tr class=""row"" data-i=""$idx"" data-s=""$cls"" tabindex=""0""><td><span class=""chev"">&#9656;</span> <span class=""st $cls"">$(Esc $r.Status)</span></td><td>$(Esc $r.Name)<div class=""earlier"">$(Esc $r.File)</div></td><td>$(Esc ($r.Area -replace '^03\.target_view\\', ''))</td><td><div class=""msg"">$msg</div>$earlier</td><td class=""num"">$started</td><td class=""num"">$dur</td></tr>`n")
  $idx++
}
[void]$sb.Append(@"
</table></div>
$(if ($gone) { '<h2>Ran, but no longer in tests (not counted)</h2><p class="sub">' + (($gone | ForEach-Object { (Esc $_.Name) + ' &ndash; ' + $_.Status }) -join '<br>') + '</p>' })
<p class="sub" style="margin-top:16px">Click a flow to see its steps, error, screenshots and earlier runs. Screenshots and logs are read from the run folders next to this report, so keep the reports folder together. results.csv in this folder has the same rows for Excel.</p>
</div><div id="lb"><img alt=""></div>
<script id="data" type="application/json">$(($details | ConvertTo-Json -Depth 8 -Compress) -replace '</', '<\/')</script>
<script>
(function(){
var D=JSON.parse(document.getElementById('data').textContent);if(!Array.isArray(D))D=[D];
var f='all',q='';var rows=[].slice.call(document.querySelectorAll('#t tr.row'));
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ms(n){return n>=1000?(n/1000).toFixed(1)+' s':n+' ms';}
var ICON={P:'&#10003;',F:'&#10007;',W:'!',S:'&#8211;','?':'?'};
function closeAll(){[].forEach.call(document.querySelectorAll('#t tr.det'),function(d){d.remove();});rows.forEach(function(r){r.classList.remove('open');});}
function apply(){closeAll();rows.forEach(function(r){var ok=(f==='all'||r.getAttribute('data-s')===f)&&(!q||r.textContent.toLowerCase().indexOf(q)>=0);r.style.display=ok?'':'none';});}
function stepsHtml(st,hideSkipped){var h='';st.forEach(function(s){if(hideSkipped&&s[0]==='S')return;h+='<div class="stp '+s[0]+'"><span class="i">'+ICON[s[0]]+'</span><span class="t">'+esc(s[1])+'</span><span class="ms">'+ms(s[2])+'</span></div>';});return h||'<div class="earlier">No steps recorded.</div>';}
function panel(d){
  var h='<div class="det-in"><h3>'+esc(d.n)+'</h3><div class="meta">'+esc(d.f)+(d.tg?' &middot; tags: '+esc(d.tg):'')+'<br>';
  if(d.rep)h+='<a href="'+esc(d.rep)+'" target="_blank">Maestro report of this run</a>';
  if(d.dir)h+='<a href="'+esc(d.dir)+'" target="_blank">logs folder</a>';
  h+='</div>';
  if(d.s!=='PASSED'&&d.m)h+='<pre class="err">'+esc(d.m)+'</pre>';
  if(d.shownNote)h+='<p class="note">'+esc(d.shownNote)+'</p>';
  var st=d.steps||[];var nS=st.filter(function(s){return s[0]==='S';}).length;
  h+='<div class="cols"><div class="box"><h4>Steps ('+st.length+')'+(nS?'<button class="stoggle" data-on="1">Show '+nS+' skipped</button>':'')+'</h4><div class="steps">'+stepsHtml(st,true)+'</div></div><div>';
  if(d.shots&&d.shots.length){h+='<div class="box"><h4>Screenshots ('+d.shots.length+')</h4><div class="shots">';d.shots.forEach(function(s){h+='<div class="shot"><img loading="lazy" src="'+esc(s.u)+'" alt="'+esc(s.l)+'"><span>'+esc(s.l)+'</span></div>';});h+='</div></div>';}
  if(d.runs&&d.runs.length){h+='<div class="box" style="margin-top:12px"><h4>Runs ('+d.runs.length+', latest last)</h4><table class="runs">';d.runs.forEach(function(r){h+='<tr><td><span class="st '+r.s+'">'+esc(r.s)+'</span></td><td>'+esc(r.at)+'<div class="earlier">'+esc(r.src)+' &middot; '+esc(r.d)+(r.m?'<br>'+esc(r.m):'')+'</div></td><td>'+(r.rep?'<a href="'+esc(r.rep)+'" target="_blank">report</a> ':'')+'<a href="'+esc(r.dir)+'" target="_blank">logs</a></td></tr>';});h+='</table></div>';}
  h+='</div></div></div>';return h;}
function toggle(r){
  var open=r.classList.contains('open');var nx=r.nextElementSibling;
  if(open){if(nx&&nx.classList.contains('det'))nx.remove();r.classList.remove('open');return;}
  var d=D[+r.getAttribute('data-i')];var tr=document.createElement('tr');tr.className='det';
  tr.innerHTML='<td colspan="6">'+panel(d)+'</td>';r.parentNode.insertBefore(tr,r.nextSibling);r.classList.add('open');
  var box=tr.querySelector('.steps');var fl=box.querySelector('.stp.F');if(fl)box.scrollTop=fl.offsetTop-box.offsetTop-80;
  var b=tr.querySelector('.stoggle');if(b)b.addEventListener('click',function(e){e.stopPropagation();var hide=b.getAttribute('data-on')!=='1';b.setAttribute('data-on',hide?'1':'0');b.textContent=(hide?'Show ':'Hide ')+(d.steps.filter(function(s){return s[0]==='S';}).length)+' skipped';box.innerHTML=stepsHtml(d.steps,hide);});
  [].forEach.call(tr.querySelectorAll('.shot img'),function(im){im.addEventListener('click',function(e){e.stopPropagation();var lb=document.getElementById('lb');lb.querySelector('img').src=im.src;lb.classList.add('on');});});}
rows.forEach(function(r){r.addEventListener('click',function(e){if(e.target.closest('a'))return;toggle(r);});r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(r);}});});
document.getElementById('lb').addEventListener('click',function(){this.classList.remove('on');});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.getElementById('lb').classList.remove('on');});
[].forEach.call(document.querySelectorAll('.filters button'),function(b){b.addEventListener('click',function(){f=b.getAttribute('data-f');[].forEach.call(document.querySelectorAll('.filters button'),function(x){x.classList.toggle('on',x===b);});apply();});});
document.querySelector('input[type=search]').addEventListener('input',function(e){q=e.target.value.toLowerCase();apply();});
var hash=location.hash.slice(1);if(hash){var t=rows.filter(function(r){return r.textContent.indexOf(decodeURIComponent(hash))>=0;})[0];if(t){toggle(t);t.scrollIntoView();}}
})();
</script></body></html>
"@)
[IO.File]::WriteAllText((Join-Path $outFull 'report.html'), $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
Write-Host ("Flows {0}: passed {1}, failed {2}, not run {3} (pass rate {4}% of the flows that ran)" -f $total, $pass, $fail, $notrun, $rate)
Write-Host "Report: $outFull\report.html"
Write-Host "CSV:    $outFull\results.csv"
if ($Open) { Start-Process (Join-Path $outFull 'report.html') }
