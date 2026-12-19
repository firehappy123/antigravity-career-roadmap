$ErrorActionPreference = "Stop"

$srcDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$destDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\career-roadmap"

Write-Host "Installing Antigravity Career Roadmap plugin to: $destDir" -ForegroundColor Cyan

if (!(Test-Path $destDir)) {
  New-Item -ItemType Directory -Force -Path $destDir | Out-Null
}

$items = @("plugin.json", "mcp_config.json", "package.json", "assets", "rules", "skills", "server", "dist")
foreach ($item in $items) {
  $srcPath = Join-Path $srcDir $item
  $dstPath = Join-Path $destDir $item
  if (Test-Path $srcPath) {
    Copy-Item -Path $srcPath -Destination $dstPath -Recurse -Force
  }
}

Push-Location $destDir
try {
  Write-Host "Installing runtime dependencies (npm install --omit=dev)..." -ForegroundColor Cyan
  npm install --omit=dev --no-audit --no-fund
} finally {
  Pop-Location
}

Write-Host ""
Write-Host "Done! Restart Antigravity once to see '学习进度' in the sidebar and '+' menu." -ForegroundColor Green
