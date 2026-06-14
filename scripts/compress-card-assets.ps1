param(
  [string]$SourceDir = (Join-Path $PSScriptRoot '..\assets\cards'),
  [int]$MaxLongEdge = 1600,
  [int]$Quality = 72
)

Add-Type -AssemblyName System.Drawing

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } |
  Select-Object -First 1

if (-not $jpegCodec) {
  throw 'JPEG codec not found.'
}

$encoder = [System.Drawing.Imaging.Encoder]::Quality
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters 1
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter($encoder, [int64]$Quality)

$files = Get-ChildItem -LiteralPath $SourceDir -Filter *.jpg

foreach ($file in $files) {
  $image = [System.Drawing.Image]::FromFile($file.FullName)

  try {
    $longEdge = [Math]::Max($image.Width, $image.Height)
    if ($longEdge -le $MaxLongEdge) {
      $targetWidth = $image.Width
      $targetHeight = $image.Height
    } else {
      $scale = $MaxLongEdge / $longEdge
      $targetWidth = [Math]::Max(1, [int][Math]::Round($image.Width * $scale))
      $targetHeight = [Math]::Max(1, [int][Math]::Round($image.Height * $scale))
    }

    $bitmap = New-Object System.Drawing.Bitmap $targetWidth, $targetHeight
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)

    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.Clear([System.Drawing.Color]::Black)
      $graphics.DrawImage($image, 0, 0, $targetWidth, $targetHeight)

      $tempPath = "$($file.FullName).tmp.jpg"
      $bitmap.Save($tempPath, $jpegCodec, $encoderParams)
    } finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  } finally {
    $image.Dispose()
  }

  Remove-Item -LiteralPath $file.FullName -Force
  Rename-Item -LiteralPath "$($file.FullName).tmp.jpg" -NewName $file.Name -Force
}

$encoderParams.Dispose()
