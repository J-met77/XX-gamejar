param(
  [string]$Sdk = "$env:USERPROFILE\.nuget\packages\microsoft.web.webview2\1.0.4370.26"
)
$ErrorActionPreference = "Stop"
$game = Join-Path (Split-Path $PSScriptRoot) '接梗'
$exe = Join-Path $game '接梗.exe'
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$lib = Join-Path $Sdk 'lib\net462'
$native = Join-Path $Sdk 'runtimes\win-x64\native\WebView2Loader.dll'
$icon = Join-Path $PSScriptRoot 'Game.ico'
$checks = Join-Path $PSScriptRoot 'check.generated.js'
if (!(Test-Path -LiteralPath $native)) {
  throw '请用 -Sdk 指定解压后的 Microsoft.Web.WebView2 1.0.4370.26 NuGet 包目录。'
}
$flags = @('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',
  "/out:$exe","/win32icon:$icon","/win32manifest:$PSScriptRoot\app.manifest",
  '/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll',
  "/resource:$native,WebView2Loader.dll","/resource:$Sdk\LICENSE.txt,WebView2.LICENSE.txt",
  "/resource:$Sdk\NOTICE.txt,WebView2.NOTICE.txt")
foreach ($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll') {
  $flags += "/reference:$lib\$name", "/resource:$lib\$name,$name"
}
$files = @(Get-ChildItem -LiteralPath $game -File | Where-Object { $_.Extension -in '.js','.png','.jpg','.css' -or $_.Name -eq 'explore.html' })
$files += Get-ChildItem -LiteralPath (Join-Path $game 'generated_images') -File -Filter '*.png'
$files += Get-ChildItem -LiteralPath (Join-Path $game 'stickers') -File | Where-Object { $_.Extension -in '.png','.gif','.webp' }
$images = @()
foreach ($file in $files) {
  $path = $file.FullName.Substring($game.Length + 1).Replace('\','/')
  $flags += "/resource:$($file.FullName),game/$path"
  if ($file.Extension -in '.png','.jpg','.gif','.webp') { $images += $path }
}
$test = [IO.File]::ReadAllText("$PSScriptRoot\check.js").Replace('__IMAGES__', (ConvertTo-Json -InputObject $images -Compress))
[IO.File]::WriteAllText($checks,$test,[Text.UTF8Encoding]::new($false))
try {
  & $csc @flags "/resource:$checks,check.js" "$PSScriptRoot\Game.cs"
  if ($LASTEXITCODE -ne 0) { throw "C# 编译失败 ($LASTEXITCODE)" }
} finally {
  [IO.File]::Delete($checks)
}
Write-Host "已打包 $($files.Count) 个游戏文件，含 $($images.Count) 张图片。"
Get-Item -LiteralPath $exe | Select-Object FullName,Length
