# Compilacion aislada en ruta temporal corta; no compila el libro.
$ErrorActionPreference = 'Stop'
$liveSourceDir = $PSScriptRoot
$liveTempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ('m3live-' + [guid]::NewGuid().ToString('N'))
$liveTempDir = Join-Path $liveTempRoot 'diagnostico-m3-2027-v01'
New-Item -ItemType Directory -Path $liveTempDir -Force | Out-Null
foreach ($liveInputFile in @('_quarto.yml', 'diagnostico-inicial-live.qmd', 'interfaz-es.R', 'hibrido-live-vevox.qmd', 'hibrido-entregas-drive.qmd', 'receptor-drive.js', '_extensions')) {
    Copy-Item -LiteralPath (Join-Path $liveSourceDir $liveInputFile) -Destination $liveTempDir -Recurse
}
Push-Location $liveTempDir
try {
    quarto render
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo compilar el prototipo.' }
} finally {
    Pop-Location
}
$liveOutputDir = Join-Path $liveSourceDir '_salida'
New-Item -ItemType Directory -Path $liveOutputDir -Force | Out-Null
Get-ChildItem -LiteralPath (Join-Path $liveTempDir '_salida') | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $liveOutputDir -Recurse -Force
}
Write-Output ('Prototipo compilado en: ' + $liveOutputDir)
Write-Output ('Directorio temporal conservado: ' + $liveTempDir)

