# Build a multiresolution Windows icon from the game's title and palette.
Add-Type -AssemblyName System.Drawing
$ico = [IO.BinaryWriter]::new([IO.File]::Create((Join-Path $PSScriptRoot 'Game.ico')))
$sizes = 16,24,32,48,64,128,256
$offset = 6 + $sizes.Length * 16
$icons = @()
try {
  $ico.Write([uint16]0)
  $ico.Write([uint16]1)
  $ico.Write([uint16]$sizes.Length)
  foreach ($size in $sizes) {
    $bitmap = [Drawing.Bitmap]::new($size,$size)
    $g = [Drawing.Graphics]::FromImage($bitmap)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'AntiAliasGridFit'
    $g.ScaleTransform(($size/256.0),($size/256.0))
    $path = [Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc(8,12,72,72,180,90)
    $path.AddArc(176,12,72,72,270,90)
    $path.AddArc(176,144,72,72,0,90)
    $path.AddLine(103,216,60,248)
    $path.AddLine(60,248,60,216)
    $path.AddArc(8,144,72,72,90,90)
    $path.CloseFigure()
    $green = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(28,64,60))
    $cream = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(252,235,184))
    $g.FillPath($green,$path)
    $font = [Drawing.Font]::new('Microsoft YaHei',159,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
    $format = [Drawing.StringFormat]::new()
    $format.Alignment = $format.LineAlignment = 'Center'
    $g.DrawString([string][char]0x6897,$font,$cream,[Drawing.RectangleF]::new(0,0,256,216),$format)
    $stream = [IO.MemoryStream]::new()
    $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
    $icons += ,$stream.ToArray()
    $ico.Write([byte]($size % 256))
    $ico.Write([byte]($size % 256))
    $ico.Write([uint16]0)
    $ico.Write([uint16]1)
    $ico.Write([uint16]32)
    $ico.Write([int]$stream.Length)
    $ico.Write([int]$offset)
    $offset += $stream.Length
    foreach ($obj in $format,$font,$green,$cream,$path,$stream,$g,$bitmap) { $obj.Dispose() }
  }
  foreach ($bytes in $icons) { $ico.Write([byte[]]$bytes) }
} finally { $ico.Dispose() }
