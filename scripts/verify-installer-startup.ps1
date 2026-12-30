$ErrorActionPreference = 'Stop'
if (-not $IsWindows -or $env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted') {
    throw 'Installer startup verification requires a GitHub-hosted Windows runner.'
}

# NSIS can fail before .onInit. Check the custom welcome label, not just process creation.
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class InstallerProbe {
    delegate bool Visit(IntPtr window, IntPtr data);
    [DllImport("user32.dll")] static extern bool EnumWindows(Visit callback, IntPtr data);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr parent, Visit callback, IntPtr data);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern IntPtr SendMessageTimeout(IntPtr window, uint message, UIntPtr size, StringBuilder text,
                                             uint flags, uint timeout, out UIntPtr result);

    public static bool HasWelcome(int pid, string label) {
        bool found = false;
        EnumWindows((window, data) => {
            GetWindowThreadProcessId(window, out uint owner);
            if (owner != pid) return true;
            EnumChildWindows(window, (child, unused) => {
                var text = new StringBuilder(128);
                // WM_GETTEXT, SMTO_ABORTIFHUNG. Do not send any navigation or install commands.
                SendMessageTimeout(child, 0x000D, (UIntPtr)text.Capacity, text, 2, 250, out _);
                found = text.ToString() == label;
                return !found;
            }, IntPtr.Zero);
            return !found;
        }, IntPtr.Zero);
        return found;
    }
}
'@

$pkg = Get-Content -Raw -Encoding utf8 "$PSScriptRoot/../package.json" | ConvertFrom-Json
$file = "$PSScriptRoot/../dist/Mineradio-oirge-$($pkg.version)-Setup.exe"
$installer = Start-Process -FilePath $file -WindowStyle Hidden -PassThru
try {
    $timer = [Diagnostics.Stopwatch]::StartNew()
    while ($timer.Elapsed.TotalSeconds -lt 30) {
        $installer.Refresh()
        if ($installer.HasExited) { throw "Installer exited before welcome page (exit $($installer.ExitCode))." }
        if ($installer.MainWindowTitle -eq 'NSIS Error') { throw 'NSIS startup error before welcome page.' }
        if ([InstallerProbe]::HasWelcome($installer.Id, $pkg.build.productName.ToUpperInvariant())) {
            Write-Host "Verified installer welcome page for v$($pkg.version)."
            return
        }
        Start-Sleep -Milliseconds 250
    }
    throw "Installer did not reach the welcome page. Window: $($installer.MainWindowTitle)"
} finally {
    if (-not $installer.HasExited) {
        $installer.Kill()
        if (-not $installer.WaitForExit(5000)) { throw 'Installer process did not exit.' }
    }
    $installer.Dispose()
}
