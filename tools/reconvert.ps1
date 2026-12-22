# Windows PowerShell 5.1. Keep the originals until the new archive passes checks.
param([string]$Replay, [switch]$ImportOnly, [string]$ReplayFolder = "$env:USERPROFILE\War Thunder Replay Tacview",
      [string]$DesktopCopy = "$env:USERPROFILE\Desktop\wt-replay-viewer-v0.10.1-update\wt-replay-viewer")
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path $PSScriptRoot
$decoder = Join-Path $root 'bin\wtdecode.exe'
$data = Join-Path $env:LOCALAPPDATA 'WTReplayViewer'
$lib = Join-Path $data 'sessions'
$run = Join-Path $data ('backups\v0.12.0-preview-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
$work = Join-Path $run 'work'
New-Item -ItemType Directory -Force -Path $work,$lib | Out-Null
if ($ImportOnly -and !$Replay) { throw 'Choose a replay to import.' }
if (!$ImportOnly -and (Get-Process -Name wtviewer,wtviewer-console -ErrorAction SilentlyContinue)) {
    throw 'Close all viewer windows before reconverting.'
}
function Read-MatchManifest([string]$Path) {
    $zip = [IO.Compression.ZipFile]::OpenRead($Path)
    try {
        $reader = [IO.StreamReader]::new($zip.GetEntry('manifest.json').Open())
        try { $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
    } finally { $zip.Dispose() }
}
function Find-MatchName([string]$Id) {
    $short = $Id.TrimStart('0')
    $found = @(@($Id,$short) | Select-Object -Unique | Where-Object { Test-Path -LiteralPath "$lib\$_.wtr" })
    if ($found.Count -gt 1) { throw "Two copies of $Id in the library. Neither was changed." }
    if ($found.Count) { return $found[0] }
    return $Id
}
function Convert-Match([string]$Source,[string]$Expected) {
    $tag = [guid]::NewGuid().ToString()
    $tmp = Join-Path $work ([guid]::NewGuid().ToString())
    $log = "$work\$tag.log"
    $err = "$work\$tag.err"
    Write-Host "Converting $Source ..."
    $proc = Start-Process -WindowStyle Hidden -Wait -PassThru -FilePath $decoder -ArgumentList (
        '-allow-incomplete=false -in "{0}" -wtr "{1}.wtr" -check-report "{1}.json"' -f $Source,$tmp
    ) -RedirectStandardOutput $log -RedirectStandardError $err
    if ($proc.ExitCode -ne 0) { throw "Conversion failed. See $err and $log" }
    $report = Get-Content -LiteralPath "$tmp.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $id = [string]$report.session
    $manifest = Read-MatchManifest "$tmp.wtr"
    if ($id -notmatch '^[a-f0-9]{16}$' -or $id -eq '0000000000000000' -or ($Expected -and $id -ne $Expected) -or
        $manifest.source.sessionId -ne $id -or $manifest.source.server -ne $true -or $manifest.source.complete -ne $true -or
        $manifest.decoder.version -ne '0.12.0-preview' -or !$report.checks -or ($report.checks.status -contains 'fail')) {
        throw "Incomplete, mismatched or failed match. Check $tmp.json"
    }
    $name = Find-MatchName $id
    $dst = "$lib\$name.wtr"
    if ($ImportOnly) {
        # File.Move will also refuse a competing import that wins the race.
        if ((Test-Path -LiteralPath $dst) -or (Test-Path -LiteralPath "$lib\$name.checks.json")) {
            throw "Session $id already exists. Use Reconvert My Matches.bat for a backed-up replacement."
        }
        [IO.File]::Move("$tmp.wtr",$dst)
        [IO.File]::Move("$tmp.json","$lib\$name.checks.json")
        Write-Host "Imported $id.wtr"
        return
    }
    if (Test-Path -LiteralPath $dst) {
        if ((Read-MatchManifest $dst).source.sessionId.TrimStart('0') -ne $id.TrimStart('0')) {
            throw "The existing file belongs to another match. Kept $dst"
        }
        [IO.File]::Replace("$tmp.wtr",$dst,"$run\$name.wtr")
    } else { [IO.File]::Move("$tmp.wtr",$dst) }
    $checks = "$lib\$name.checks.json"
    if (Test-Path -LiteralPath $checks) {
        [IO.File]::Replace("$tmp.json",$checks,"$run\$name.checks.json")
    } else { [IO.File]::Move("$tmp.json",$checks) }
    $warnings = @($report.checks | Where-Object status -eq 'warn' | ForEach-Object { $_.id })
    Write-Host "SAVED  $name.wtr" -ForegroundColor Green
    if ($warnings.Count) { Write-Host ('  Warnings: ' + ($warnings -join ', ')) -ForegroundColor Yellow }
}

Write-Host "Library: $lib"
Write-Host "Backups and logs: $run"
if ($Replay) {
    Convert-Match (Get-Item -LiteralPath $Replay).FullName ''
    exit 0
}
$failed = 0
foreach ($id in '2b315cb7002e4238','2b315cb7002e4666','2b315cb7002e6729',
                '2b315cb70027d9f2','0be95b080017e6c6','0be95b080017f745','598561a200395790') {
    try {
        $short = $id.TrimStart('0')
        $source = @("$ReplayFolder\$id.zip","$ReplayFolder\$short.zip","$lib\_downloads\$id",
                    "$DesktopCopy\sessions\_downloads\$id","$ReplayFolder\wt-replay-viewer\sessions\_downloads\$id") |
                  Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
        if (!$source) { throw "Missing original replay for $id" }
        Convert-Match $source $id
    } catch { $failed++; Write-Host "CHECK  $id  $_" -ForegroundColor Yellow }
}
# The archived Grand Canyon ZIP lacks 0005.wrpl. Preserve its playable copy.
$gc = '2b315cb7002e6b99'
$old = "$ReplayFolder\wt-replay-viewer\sessions\$gc.wtr"
if (!(Test-Path -LiteralPath "$lib\$gc.wtr") -and (Test-Path -LiteralPath $old)) {
    if ((Read-MatchManifest $old).source.sessionId -ne $gc) { throw "Unexpected session in $old" }
    [IO.File]::Copy($old,"$work\$gc.wtr")
    [IO.File]::Move("$work\$gc.wtr","$lib\$gc.wtr")
}
if (Test-Path -LiteralPath "$lib\$gc.wtr") {
    Write-Host 'KEPT   Grand Canyon (existing conversion, missing source piece 0005)'
} else { $failed++; Write-Host 'CHECK  Grand Canyon existing conversion not found.' }
if ($failed) { Write-Host "$failed match(es) need attention. Check the messages above."; exit 1 }
Write-Host 'Finished. Open the new viewer to refresh the Debrief and Library.'
