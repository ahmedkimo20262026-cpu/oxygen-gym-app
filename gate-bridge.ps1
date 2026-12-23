# ============================================================
#  Hikvision Gate & Camera Bridge
#  Reads access events + camera snapshots from Hikvision devices
#  and writes them for the gym app:
#     gate-events.json   -> live events (app polls this)
#     gate-status.json   -> device online/offline status
#     cams/camN.jpg      -> latest camera snapshots
#  Config: gate-config.json (edited from the app, Gates page)
#  Run:    powershell -NoProfile -ExecutionPolicy Bypass -File gate-bridge.ps1
#          (or start-gates.bat)   Use -Sim to run without hardware.
# ============================================================
param([switch]$Sim)

$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfgPath    = Join-Path $root 'gate-config.json'
$eventsPath = Join-Path $root 'gate-events.json'
$statusPath = Join-Path $root 'gate-status.json'
$camsDir    = Join-Path $root 'cams'
$seedPath   = Join-Path $root 'seed-data.json'
$POLL = 5          # seconds between event polls
$CAM_EVERY = 6     # camera snapshot every N loops
$KEEP = 500        # max events kept

if (-not (Test-Path $camsDir)) { New-Item -ItemType Directory -Path $camsDir | Out-Null }

function Write-Utf8([string]$Path, [string]$Text){
    $tmp = $Path + '.tmp'
    [System.IO.File]::WriteAllText($tmp, $Text, (New-Object System.Text.UTF8Encoding($false)))
    Move-Item -LiteralPath $tmp -Destination $Path -Force
}
function Read-JsonFile([string]$Path){
    if (-not (Test-Path $Path)) { return $null }
    try { Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json } catch { $null }
}
function New-DefaultConfig(){
    $cfg = [ordered]@{
        sim       = [bool]$Sim
        devices   = @(
            @{ name = 'Main Gate (Face)'; ip = '192.168.1.60'; user = 'admin'; pass = ''; path = '' }
        )
        cameras   = @(
            @{ name = 'Camera 1'; ip = '192.168.1.70'; user = 'admin'; pass = ''; path = '/cgi-bin/snapshot.cgi' }
        )
    }
    Write-Utf8 $cfgPath (($cfg | ConvertTo-Json -Depth 6))
}
if (-not (Test-Path $cfgPath)) { New-DefaultConfig }

# ---- HTTP helper (Hikvision uses Digest/Basic auth) ----
function Invoke-Hik([string]$Url, [string]$User, [string]$Pass, [string]$Method, [string]$Body, [int]$TimeoutMs, [switch]$Binary){
    $req = [System.Net.HttpWebRequest]::Create($Url)
    $req.Method = $Method
    $req.Timeout = $TimeoutMs
    $req.ReadWriteTimeout = $TimeoutMs
    if ($User) { $req.Credentials = New-Object System.Net.NetworkCredential($User, $Pass) }
    $req.PreAuthenticate = $true
    $req.UserAgent = 'GymGateBridge/1.0'
    if ($Body) {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
        $req.ContentType = 'application/xml'
        $req.ContentLength = $bytes.Length
        $s = $req.GetRequestStream(); $s.Write($bytes, 0, $bytes.Length); $s.Close()
    }
    $resp = $req.GetResponse()
    try {
        $stream = $resp.GetResponseStream()
        if ($Binary) {
            $ms = New-Object System.IO.MemoryStream
            $stream.CopyTo($ms); $stream.Close()
            return ,$ms.ToArray()
        }
        $sr = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
        $text = $sr.ReadToEnd(); $sr.Close()
        return $text
    } finally { $resp.Close() }
}

# ---- Query access events since a start time ----
function Get-DeviceEvents($dev, [string]$startTime, [string]$endTime){
    $ip = $dev.ip
    if (-not $ip) { return @() }
    $base = 'http://' + $ip
    $url = $base + '/ISAPI/AccessControl/AcsEvent'
    $body = '<AcsEventSearchDescription xmlns="http://www.hikvision.com/2014/acs/schema">' +
            '<searchID>1</searchID><searchDescriptionList><AcsEventSearchResult>' +
            '<startTime>' + $startTime + '</startTime>' +
            '<endTime>' + $endTime + '</endTime>' +
            '<searchResultPosition>0</searchResultPosition><maxResults>40</maxResults>' +
            '</AcsEventSearchResult></searchDescriptionList></AcsEventSearchDescription>'
    $raw = Invoke-Hik $url $dev.user $dev.pass 'POST' $body 6000
    $out = @()
    $gateName = $dev.name
    $devIp = $ip

    # --- try XML ---
    $isXml = $false
    try { $xml = [xml]$raw; $isXml = $true } catch { $isXml = $false }
    if ($isXml) {
        $nodes = $xml.SelectNodes("//*[local-name()='accessEvent']")
        foreach ($n in $nodes) {
            $g = @{}
            foreach ($c in $n.ChildNodes) { $g[$c.LocalName] = $c.InnerText }
            $t = $g['time']; if (-not $t) { $t = $g['dateTime'] }
            $card = $g['cardNo']; if (-not $card) { $card = $g['certificateNo'] }
            $nm = $g['name']; if (-not $nm) { $nm = $g['personName'] }
            $res = $g['result']; if (-not $res) { $res = ($g['major'] + '.' + $g['minor']) }
            $door = $g['doorName']; if (-not $door) { $door = $g['doorNo'] }
            $out += [pscustomobject]@{
                t = $t; gate = $gateName; ip = $devIp
                card = $card; name = $nm; pid = $g['personId']
                door = $door; result = $res
            }
        }
        return ,$out
    }
    # --- try JSON ---
    try {
        $j = $raw | ConvertFrom-Json
        $list = @()
        if ($j.AcsEvent) { $list = @($j.AcsEvent.AcsEventList) }
        elseif ($j.AcsEventList) { $list = @($j.AcsEventList) }
        foreach ($e in $list) {
            $out += [pscustomobject]@{
                t = $e.time; gate = $gateName; ip = $devIp
                card = $e.cardNo; name = $e.name; pid = $e.personId
                door = $e.doorName; result = $e.result
            }
        }
        return ,$out
    } catch { }
    throw 'Unrecognized AcsEvent response from ' + $ip
}

# ---- Camera snapshot (tries known Hikvision snapshot paths) ----
function Save-CameraSnapshot($cam, [int]$Index){
    $paths = @()
    if ($cam.path) { $paths += $cam.path }
    $paths += @('/cgi-bin/snapshot.cgi', '/cgi-bin/snapshot.cgi?channel=1', '/img/snapshot.jpg')
    foreach ($p in ($paths | Select-Object -Unique)) {
        try {
            $bytes = Invoke-Hik ('http://' + $cam.ip + $p) $cam.user $cam.pass 'GET' $null 5000 -Binary
            if ($bytes -and $bytes.Length -gt 100) {
                $ok = ($bytes[0] -eq 0xFF -and $bytes[1] -eq 0xD8) -or ($bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50)
                if ($ok) {
                    $file = Join-Path $camsDir ('cam' + $Index + '.jpg')
                    [System.IO.File]::WriteAllBytes($file, $bytes)
                    return $true
                }
            }
        } catch { }
    }
    return $false
}

# ---- Simulated events (demo without hardware) ----
$simSeed = $null
function New-SimEvent(){
    $script:simSeed = Read-JsonFile $seedPath
    $names = @()
    if ($script:simSeed -and $script:simSeed.transactions) {
        foreach ($t in $script:simSeed.transactions) {
            if ($t.name -and $t.phone) { $names += ,@($t.name, $t.phone, $t.memberId) }
        }
    }
    $now = Get-Date
    if ($names.Count -gt 0) {
        $pick = $names[(Get-Random -Maximum $names.Count)]
        $card = $pick[2]; if (-not $card) { $card = $pick[1] }
        return [pscustomobject]@{
            t = $now.ToString('yyyy-MM-ddTHH:mm:ss'); gate = 'Main Gate (Face)'
            ip = 'sim'; card = $card; name = $pick[0]; pid = ''; door = '1'; result = 'success'
        }
    }
    return [pscustomobject]@{
        t = $now.ToString('yyyy-MM-ddTHH:mm:ss'); gate = 'Main Gate (Face)'
        ip = 'sim'; card = ('10' + (Get-Random -Minimum 10000000 -Maximum 99999999))
        name = 'Unknown'; pid = ''; door = '1'; result = 'success'
    }
}

# ---- Event store ----
function Add-Events([array]$newOnes){
    $store = Read-JsonFile $eventsPath
    $events = @()
    if ($store -and $store.events) { $events = @($store.events) }
    foreach ($e in $newOnes) {
        $id = [string]$e.ip + '|' + [string]$e.t + '|' + [string]$e.card + '|' + [string]$e.name
        $exists = $false
        foreach ($x in $events) { if ($x.id -eq $id) { $exists = $true; break } }
        if (-not $exists) {
            $events += [pscustomobject]@{
                id = $id; t = $e.t; gate = $e.gate; ip = $e.ip
                card = $e.card; name = $e.name; pid = $e.pid
                door = $e.door; result = $e.result
                at = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss')
            }
        }
    }
    if ($events.Count -gt $KEEP) { $events = $events[($events.Count - $KEEP)..($events.Count - 1)] }
    $events = @($events | Sort-Object { $_.t } -Descending)
    Write-Utf8 $eventsPath ((@{ updated = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss'); events = $events }) | ConvertTo-Json -Depth 6)
    return $events
}

Write-Output ('GATE BRIDGE STARTED (poll every ' + $POLL + 's). Sim=' + [bool]$Sim)

$loop = 0
$lastOk = @{}
while ($true) {
    $loop++
    $cfg = Read-JsonFile $cfgPath
    if (-not $cfg) { Start-Sleep -Seconds $POLL; continue }
    $useSim = $Sim -or $cfg.sim
    $statusDevs = @()
    $statusCams = @()

    if ($useSim) {
        if ((Get-Random -Maximum 100) -lt 45) {
            Add-Events @((New-SimEvent)) | Out-Null
        }
        $statusDevs += @{ name = 'SIMULATOR'; ip = 'sim'; ok = $true; error = ''; lastEvent = (Get-Date).ToString('HH:mm:ss') }
    } else {
        $start = (Get-Date).AddSeconds(-($POLL + 3)).ToString('yyyy-MM-ddTHH:mm:ss')
        $end   = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss')
        foreach ($dev in @($cfg.devices)) {
            if (-not $dev.ip) { continue }
            try {
                $evs = Get-DeviceEvents $dev $start $end
                if ($evs -and $evs.Count -gt 0) { Add-Events $evs | Out-Null }
                $lastOk[$dev.ip] = Get-Date
                $statusDevs += @{ name = $dev.name; ip = $dev.ip; ok = $true; error = ''; lastEvent = $lastOk[$dev.ip].ToString('HH:mm:ss') }
            } catch {
                $err = $_.Exception.Message; if (-not $err) { $err = 'connection failed' }
                $stale = ''
                if ($lastOk[$dev.ip]) { $stale = $lastOk[$dev.ip].ToString('HH:mm:ss') }
                $statusDevs += @{ name = $dev.name; ip = $dev.ip; ok = $false; error = $err; lastEvent = $stale }
            }
        }
    }

    # cameras
    if ((($loop - 1) % $CAM_EVERY) -eq 0) {
        $i = 0
        foreach ($cam in @($cfg.cameras)) {
            $i++
            if (-not $cam.ip) { continue }
            $ok = Save-CameraSnapshot $cam $i
            $statusCams += @{ name = $cam.name; file = ('cams/cam' + $i + '.jpg'); ok = [bool]$ok }
        }
    } else {
        $i = 0
        foreach ($cam in @($cfg.cameras)) {
            $i++
            if (-not $cam.ip) { continue }
            $file = Join-Path $camsDir ('cam' + $i + '.jpg')
            $exists = Test-Path $file
            $statusCams += @{ name = $cam.name; file = ('cams/cam' + $i + '.jpg'); ok = [bool]$exists }
        }
    }

    # بصمة ملف الأحداث (وقت آخر تعديل) — التطبيق يقارنها فلا ينزّل الأحداث إلا لو اتغيرت
    $eventsRev = ''
    if (Test-Path $eventsPath) { try { $eventsRev = [string](Get-Item $eventsPath).LastWriteTimeUtc.Ticks } catch {} }
    $status = [ordered]@{
        updated   = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss')
        sim       = [bool]$useSim
        bridge    = '1.0'
        eventsRev = $eventsRev
        devices   = $statusDevs
        cameras   = $statusCams
    }
    Write-Utf8 $statusPath (($status | ConvertTo-Json -Depth 6))

    Start-Sleep -Seconds $POLL
}
