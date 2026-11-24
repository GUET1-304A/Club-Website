param(
    [string]$StateDirectory = (Join-Path (Split-Path -Parent $PSScriptRoot) '.local\expert-library')
)
$ErrorActionPreference = 'Stop'
$ssh = Join-Path $env:SystemRoot 'System32\OpenSSH\ssh.exe'
$node = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$key = Join-Path $StateDirectory 'id_ed25519'
$knownHosts = Join-Path $StateDirectory 'known_hosts'
$config = Join-Path $StateDirectory 'gateway.json'
$implementation = Join-Path $PSScriptRoot 'expert-library-gateway.mjs'
foreach ($file in @($node, $ssh, $key, $knownHosts, $config, $implementation)) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing expert library relay file: $file" }
}
$port = (Get-Content -LiteralPath $config -Raw | ConvertFrom-Json).port
if ($port -ne 17862) { throw 'The expert library gateway must use local port 17862.' }
$mutex = [Threading.Mutex]::new($false, 'Local\304ExpertLibraryRelay')
if (!$mutex.WaitOne(0)) { $mutex.Dispose(); exit 0 }
$gateway = $null
$tunnel = $null
try {
    $gateway = Start-Process -FilePath $node -ArgumentList @(('"' + $implementation + '"'), ('"' + $config + '"')) `
        -WindowStyle Hidden -PassThru -RedirectStandardError (Join-Path $StateDirectory 'gateway-error.log')
    Start-Sleep -Seconds 1
    while (!$gateway.HasExited) {
        $tunnel = Start-Process -FilePath $ssh -ArgumentList @(
            '-N', '-T', '-i', ('"' + $key + '"'), '-o', 'BatchMode=yes', '-o', 'IdentitiesOnly=yes',
            '-o', 'StrictHostKeyChecking=yes', '-o', ('"UserKnownHostsFile=' + $knownHosts + '"'),
            '-o', 'ServerAliveInterval=20', '-o', 'ServerAliveCountMax=3',
            '-o', 'ConnectTimeout=10', '-o', 'ExitOnForwardFailure=yes',
            '-R', '/srv/304aistudio/expert-library-relay/relay.sock:127.0.0.1:17862', 'expert-library-relay@39.101.66.98'
        ) -WindowStyle Hidden -PassThru -RedirectStandardError (Join-Path $StateDirectory 'tunnel-error.log')
        while (!$gateway.HasExited -and !$tunnel.HasExited) { Start-Sleep -Seconds 2 }
        if (!$gateway.HasExited) { Start-Sleep -Seconds 10 }
    }
    throw 'Expert library gateway exited. Check gateway-error.log.'
} finally {
    if ($tunnel -and !$tunnel.HasExited) { $tunnel.Kill() }
    if ($gateway -and !$gateway.HasExited) { $gateway.Kill() }
    $mutex.ReleaseMutex()
    $mutex.Dispose()
}
