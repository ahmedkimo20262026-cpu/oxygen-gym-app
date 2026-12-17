$root = 'C:\Users\11\Documents\Default Project\gym-app'
$port = 8787

function Get-ContentType([string]$ext){
    switch ($ext.ToLower()){
        '.html' { 'text/html; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.js'   { 'application/javascript; charset=utf-8' }
        '.json' { 'application/json; charset=utf-8' }
        '.webmanifest' { 'application/manifest+json; charset=utf-8' }
        '.svg'  { 'image/svg+xml' }
        '.png'  { 'image/png' }
        '.jpg'  { 'image/jpeg' }
        '.ico'  { 'image/x-icon' }
        default { 'application/octet-stream' }
    }
}

function Send-Response($stream, [int]$status, [string]$reason, [string]$ctype, $bytes){
    $head = "HTTP/1.1 $status $reason`r`n" +
            "Content-Type: $ctype`r`n" +
            "Content-Length: $($bytes.Length)`r`n" +
            "Cache-Control: no-store`r`n" +
            "Connection: close`r`n`r`n"
    $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
    $stream.Write($hb, 0, $hb.Length)
    if ($bytes.Length -gt 0){ $stream.Write($bytes, 0, $bytes.Length) }
    $stream.Flush()
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
$listener.Start()
Write-Output "LISTENING http://127.0.0.1:$port/  root=$root"

while ($true) {
    $client = $null
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $stream.ReadTimeout = 15000

        # ---- read headers ----
        $buf = New-Object System.Collections.Generic.List[byte]
        $tmp = New-Object byte[] 8192
        $hdrEnd = -1
        while ($hdrEnd -lt 0) {
            $n = $stream.Read($tmp, 0, $tmp.Length)
            if ($n -le 0) { break }
            for ($i = 0; $i -lt $n; $i++) { $buf.Add($tmp[$i]) }
            for ($i = 3; $i -lt $buf.Count; $i++) {
                if ($buf[$i-3] -eq 13 -and $buf[$i-2] -eq 10 -and $buf[$i-1] -eq 13 -and $buf[$i] -eq 10) { $hdrEnd = $i + 1; break }
            }
            if ($buf.Count -gt 65536) { break }
        }
        if ($hdrEnd -lt 0) { $client.Close(); continue }

        $headerText = [System.Text.Encoding]::ASCII.GetString($buf.ToArray(), 0, $hdrEnd)
        $lines = $headerText -split "`r`n"
        $reqLine = $lines[0]
        $parts = $reqLine -split ' '
        if ($parts.Length -lt 2) { $client.Close(); continue }
        $method = $parts[0]
        $rawPath = [System.Uri]::UnescapeDataString($parts[1])
        $path = $rawPath.Split('?')[0]

        $contentLength = 0
        for ($i = 1; $i -lt $lines.Length; $i++) {
            $l = $lines[$i]
            if ($l -match '^(?i)Content-Length:\s*(\d+)') { $contentLength = [int]$Matches[1] }
        }

        # ---- read body ----
        $bodyStart = $hdrEnd
        while ($buf.Count -lt ($bodyStart + $contentLength)) {
            $n = $stream.Read($tmp, 0, $tmp.Length)
            if ($n -le 0) { break }
            for ($i = 0; $i -lt $n; $i++) { $buf.Add($tmp[$i]) }
        }

        if ($method -ne 'GET' -and $method -ne 'HEAD') {
            # ---- حفظ إعدادات البوابة (gate-config.json) ----
            if ($method -eq 'POST' -and $path -eq '/save-config') {
                try {
                    $bodyTxt = [System.Text.Encoding]::UTF8.GetString($buf.ToArray(), $bodyStart, [Math]::Min($contentLength, $buf.Count - $bodyStart))
                    $null = $bodyTxt | ConvertFrom-Json   # تحقق من الصيغة
                    $dest = Join-Path $root 'gate-config.json'
                    [System.IO.File]::WriteAllText($dest, $bodyTxt, (New-Object System.Text.UTF8Encoding($false)))
                    $ok = [System.Text.Encoding]::UTF8.GetBytes('{"ok":true}')
                    Send-Response $stream 200 'OK' 'application/json; charset=utf-8' $ok
                } catch {
                    $er = [System.Text.Encoding]::UTF8.GetBytes('{"ok":false,"error":"invalid json"}')
                    Send-Response $stream 400 'Bad Request' 'application/json; charset=utf-8' $er
                }
                $client.Close(); continue
            }
            $err = [System.Text.Encoding]::UTF8.GetBytes('{"ok":false}')
            Send-Response $stream 405 'Method Not Allowed' 'application/json; charset=utf-8' $err
            $client.Close(); continue
        }

        $path = $rawPath.Split('?')[0]
        if ($path -eq '' -or $path -eq '/') { $path = '/index.html' }
        $rel = $path -replace '/', '\'
        $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
        $rootFull = [System.IO.Path]::GetFullPath($root)

        if (-not $full.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
            $err = [System.Text.Encoding]::UTF8.GetBytes('forbidden')
            Send-Response $stream 403 'Forbidden' 'text/plain; charset=utf-8' $err
            $client.Close(); continue
        }

        if (Test-Path $full -PathType Container) { $full = Join-Path $full 'index.html' }

        if (Test-Path $full -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($full)
            $ext = [System.IO.Path]::GetExtension($full)
            Send-Response $stream 200 'OK' (Get-ContentType $ext) $bytes
        } else {
            $bytes = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
            Send-Response $stream 404 'Not Found' 'text/plain; charset=utf-8' $bytes
        }
        $client.Close()
    } catch {
        try { if ($client) { $client.Close() } } catch {}
    }
}
