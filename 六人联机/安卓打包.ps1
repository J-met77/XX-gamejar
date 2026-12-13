param([string]$HostedGameDomain = "")
$ErrorActionPreference = "Stop"
$base=$PSScriptRoot
$sdk = if($env:ANDROID_HOME){$env:ANDROID_HOME}else{'D:\Android\Sdk'}
$jdk = if($env:JG_JDK){$env:JG_JDK}else{'D:\Android\jdk-17.0.20.1+1'}
$env:JAVA_HOME=$jdk
$tools=Join-Path $sdk 'build-tools\34.0.0'
$jar=Join-Path $sdk 'platforms\android-34\android.jar'
$src=Join-Path $base 'android'
$out=Join-Path $base 'release'
$tmp=Join-Path (Split-Path $base -Parent) ('tmp\android\'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force "$tmp\classes","$tmp\dex",$out|Out-Null
Copy-Item -LiteralPath $src -Destination "$tmp\src" -Recurse
Copy-Item -LiteralPath "$base\web" -Destination "$tmp\web" -Recurse
$src="$tmp\src"
if($HostedGameDomain -and $HostedGameDomain -cnotmatch '^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$') {
 throw 'HostedGameDomain must be a hostname without a scheme or path.'
}
$javaDomain=if($HostedGameDomain){'"'+$HostedGameDomain+'"'}else{'null'}
"package cn.jiegeng.sixtrial; final class HostedGame { static final String HOST = $javaDomain; }" |
 Set-Content -LiteralPath "$src\HostedGame.java" -Encoding ascii
function Check { if($LASTEXITCODE -ne 0){throw "Build failed ($LASTEXITCODE)"} }
& "$jdk\bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -classpath $jar -d "$tmp\classes" "$src\MainActivity.java" "$src\HostedGame.java"
Check
& "$jdk\bin\jar.exe" cf "$tmp\classes.jar" -C "$tmp\classes" .
Check
& "$jdk\bin\java.exe" -cp "$tools\lib\d8.jar" com.android.tools.r8.D8 --min-api 29 --lib $jar --output "$tmp\dex" "$tmp\classes.jar"
Check
& "$tools\aapt2.exe" compile --dir "$src\res" -o "$tmp\res.zip"
Check
& "$tools\aapt2.exe" link -o "$tmp\app.apk" --manifest "$src\AndroidManifest.xml" -I $jar -A "$tmp\web" "$tmp\res.zip"
Check
& "$jdk\bin\jar.exe" uf "$tmp\app.apk" -C "$tmp\dex" classes.dex
Check
& "$tools\zipalign.exe" -f 4 "$tmp\app.apk" "$tmp\aligned.apk"
Check
# Internal test certificate only. No production signing key in the project or distribution.
$key=Join-Path $base '..\tmp\android\trial.p12'
if(!(Test-Path -LiteralPath $key)){
 & "$jdk\bin\keytool.exe" -genkeypair -keystore $key -alias trial -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=JieGeng Local Trial" -storepass android -keypass android -noprompt
 Check
}
& "$jdk\bin\java.exe" -jar "$tools\lib\apksigner.jar" sign --ks $key --ks-key-alias trial --ks-pass pass:android --out "$out\JieGeng-Android.apk" "$tmp\aligned.apk"
Check
& "$jdk\bin\java.exe" -jar "$tools\lib\apksigner.jar" verify --verbose "$out\JieGeng-Android.apk"
Check
Copy-Item -LiteralPath "$out\JieGeng-Android.apk" -Destination "$tmp\signed.apk"
& "$tools\aapt.exe" dump badging "$tmp\signed.apk" | Select-Object -First 13
