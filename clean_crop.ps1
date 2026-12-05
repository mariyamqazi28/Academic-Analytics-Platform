Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile("$PSScriptRoot\frontend\public\hero-eduma.jpg")

# Coordinates in hero-eduma.jpg (736 x 405)
# Crop region containing the girl and the blue blob
$cropX = 360
$cropY = 38
$cropW = 255
$cropH = 175

$rect = New-Object System.Drawing.Rectangle($cropX, $cropY, $cropW, $cropH)
$bmp = New-Object System.Drawing.Bitmap($cropW, $cropH)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $cropW, $cropH)), $rect, [System.Drawing.GraphicsUnit]::Pixel)

# Now inpaint / cover the 95% badge on the right
# In the cropped image, the 95% badge is around x=190 to x=245, y=52 to y=92
# The blue blob color around it:
$blobBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 36, 102, 246))
$g.FillEllipse($blobBrush, 185, 48, 65, 50)

# The 20K+ badge on the left is around x=5 to x=55, y=72 to y=140
# The background on the left is light blue-gray #EEF4FD
$bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 238, 244, 253))
$g.FillRectangle($bgBrush, 0, 68, 55, 75)

$g.Dispose()
$bmp.Save("$PSScriptRoot\frontend\public\hero-girl-clean.png", [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
$img.Dispose()
Write-Host "Cleaned crop generated!"
