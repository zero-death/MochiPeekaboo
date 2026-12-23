Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent $PSScriptRoot
$WebIconDir = Join-Path $Root "assets\icons"
$IosIconDir = Join-Path $Root "ios-app\PeekabooMochi\Assets.xcassets\AppIcon.appiconset"

New-Item -ItemType Directory -Force -Path $WebIconDir | Out-Null
New-Item -ItemType Directory -Force -Path $IosIconDir | Out-Null

function New-MochiMasterBitmap {
    param([int]$Size = 1024)

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $s = $Size / 1024.0
    function Pt([double]$x, [double]$y) {
        return New-Object System.Drawing.PointF([float]($x * $s), [float]($y * $s))
    }
    function Rect([double]$x, [double]$y, [double]$w, [double]$h) {
        return New-Object System.Drawing.RectangleF([float]($x * $s), [float]($y * $s), [float]($w * $s), [float]($h * $s))
    }

    # 1. Warm Storybook Sky-to-Cream Gradient Background (100% opaque RGB for iPadOS)
    $bgRect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $bgRect,
        [System.Drawing.Color]::FromArgb(255, 255, 245, 214),
        [System.Drawing.Color]::FromArgb(255, 255, 206, 146),
        [System.Drawing.Drawing2D.LinearGradientMode]::Vertical
    )
    $g.FillRectangle($bgBrush, $bgRect)
    $bgBrush.Dispose()

    # Soft sunny halo behind Mochi
    $haloPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $haloPath.AddEllipse((Rect 112 112 800 800))
    $haloBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($haloPath)
    $haloBrush.CenterColor = [System.Drawing.Color]::FromArgb(210, 255, 253, 244)
    $haloBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 255, 232, 185))
    $g.FillPath($haloBrush, $haloPath)
    $haloBrush.Dispose()
    $haloPath.Dispose()

    # Subtle Meadow Arc at bottom
    $meadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 134, 226, 118))
    $g.FillEllipse($meadowBrush, (Rect -140 735 1304 420))
    $meadowBrush.Dispose()

    # Decorative Floating Sparkles (Gold & Sky)
    function Draw-Sparkle([double]$cx, [double]$cy, [double]$r, [System.Drawing.Color]$col) {
        $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
        $pts = @(
            (Pt $cx ($cy - $r)),
            (Pt ($cx + $r * 0.28) ($cy - $r * 0.28)),
            (Pt ($cx + $r) $cy),
            (Pt ($cx + $r * 0.28) ($cy + $r * 0.28)),
            (Pt $cx ($cy + $r)),
            (Pt ($cx - $r * 0.28) ($cy + $r * 0.28)),
            (Pt ($cx - $r) $cy),
            (Pt ($cx - $r * 0.28) ($cy - $r * 0.28))
        )
        $gp.AddPolygon($pts)
        $b = New-Object System.Drawing.SolidBrush($col)
        $g.FillPath($b, $gp)
        $b.Dispose()
        $gp.Dispose()
    }
    Draw-Sparkle 175 215 44 ([System.Drawing.Color]::FromArgb(255, 251, 191, 36))
    Draw-Sparkle 855 230 38 ([System.Drawing.Color]::FromArgb(255, 56, 189, 248))
    Draw-Sparkle 835 725 30 ([System.Drawing.Color]::FromArgb(255, 251, 113, 133))
    Draw-Sparkle 185 715 28 ([System.Drawing.Color]::FromArgb(255, 255, 255, 255))

    # Ground shadow
    $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(55, 36, 26, 20))
    $g.FillEllipse($shadowBrush, (Rect 235 790 554 110))
    $shadowBrush.Dispose()

    # Colors for Mochi (Velvet Charcoal + Strict Heterochromia)
    $furDark   = [System.Drawing.Color]::FromArgb(255, 32, 28, 44)
    $furMid    = [System.Drawing.Color]::FromArgb(255, 48, 43, 66)
    $furHi     = [System.Drawing.Color]::FromArgb(255, 78, 72, 102)
    $outline   = [System.Drawing.Color]::FromArgb(255, 20, 17, 29)
    $pinkInner = [System.Drawing.Color]::FromArgb(255, 253, 164, 175)
    $eyeBlue   = [System.Drawing.Color]::FromArgb(255, 56, 189, 248)  # Screen-LEFT Sky Blue
    $eyePink   = [System.Drawing.Color]::FromArgb(255, 251, 113, 133) # Screen-RIGHT Rosy Pink

    $outlinePen = New-Object System.Drawing.Pen($outline, [float](18 * $s))
    $outlinePen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    # 2. Cute Shoulders / Body peek at bottom
    $bodyBrush = New-Object System.Drawing.SolidBrush($furDark)
    $g.FillEllipse($bodyBrush, (Rect 282 650 460 250))
    $g.DrawEllipse($outlinePen, (Rect 282 650 460 250))
    $bodyBrush.Dispose()

    # Cute Coral Collar Bowtie
    $bowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $bowPath.AddPolygon(@((Pt 512 768), (Pt 424 720), (Pt 424 816)))
    $bowPath.AddPolygon(@((Pt 512 768), (Pt 600 720), (Pt 600 816)))
    $bowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 113, 133))
    $bowPen   = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 159, 18, 57), [float](11 * $s))
    $bowPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $g.FillPath($bowBrush, $bowPath)
    $g.DrawPath($bowPen, $bowPath)
    $g.FillEllipse($bowBrush, (Rect 486 742 52 52))
    $g.DrawEllipse($bowPen, (Rect 486 742 52 52))
    $bowBrush.Dispose()
    $bowPen.Dispose()
    $bowPath.Dispose()

    # 3. Pointed Velvet Ears
    $earBrush = New-Object System.Drawing.SolidBrush($furMid)
    $innerBrush = New-Object System.Drawing.SolidBrush($pinkInner)

    # Left Ear
    $leftEar = @((Pt 210 475), (Pt 240 165), (Pt 455 340))
    $g.FillPolygon($earBrush, $leftEar)
    $g.DrawPolygon($outlinePen, $leftEar)
    $leftInner = @((Pt 255 435), (Pt 274 235), (Pt 412 350))
    $g.FillPolygon($innerBrush, $leftInner)

    # Right Ear
    $rightEar = @((Pt 814 475), (Pt 784 165), (Pt 569 340))
    $g.FillPolygon($earBrush, $rightEar)
    $g.DrawPolygon($outlinePen, $rightEar)
    $rightInner = @((Pt 769 435), (Pt 750 235), (Pt 612 350))
    $g.FillPolygon($innerBrush, $rightInner)

    $earBrush.Dispose()
    $innerBrush.Dispose()

    # 4. Fluffy Round Head with Soft Radial Highlight
    $headPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $headPath.AddEllipse((Rect 162 270 700 500))
    $headBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($headPath)
    $headBrush.CenterPoint = (Pt 430 410)
    $headBrush.CenterColor = $furHi
    $headBrush.SurroundColors = @($furDark)
    $g.FillPath($headBrush, $headPath)
    $g.DrawPath($outlinePen, $headPath)
    $headBrush.Dispose()
    $headPath.Dispose()

    # 5. Rosy Cheeks
    $cheekBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(145, 251, 113, 133))
    $g.FillEllipse($cheekBrush, (Rect 222 575 112 64))
    $g.FillEllipse($cheekBrush, (Rect 690 575 112 64))
    $cheekBrush.Dispose()

    # 6. STRICT HETEROCHROMIA EYES
    #    Screen-LEFT  = Sky Blue  (#38BDF8)
    #    Screen-RIGHT = Rosy Pink (#FB7185)
    function Draw-MochiEye([double]$cx, [double]$cy, [System.Drawing.Color]$irisColor) {
        $whiteB = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
        $irisB  = New-Object System.Drawing.SolidBrush($irisColor)
        $pupilB = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 18, 22, 36))

        $g.FillEllipse($whiteB, (Rect ($cx - 94) ($cy - 94) 188 188))
        $g.FillEllipse($irisB,  (Rect ($cx - 76) ($cy - 76) 152 152))
        $g.FillEllipse($pupilB, (Rect ($cx - 42) ($cy - 42) 84 84))

        # Dual sparkly catchlights
        $g.FillEllipse($whiteB, (Rect ($cx - 50) ($cy - 54) 38 38))
        $g.FillEllipse($whiteB, (Rect ($cx + 16) ($cy + 18) 18 18))

        $whiteB.Dispose()
        $irisB.Dispose()
        $pupilB.Dispose()
    }

    Draw-MochiEye 372 520 $eyeBlue
    Draw-MochiEye 652 520 $eyePink

    # 7. Cute Pink Nose & Happy Cat ":3" Smile
    $noseBrush = New-Object System.Drawing.SolidBrush($pinkInner)
    $g.FillEllipse($noseBrush, (Rect 478 584 68 44))
    $noseBrush.Dispose()

    $mouthPen = New-Object System.Drawing.Pen($pinkInner, [float](14 * $s))
    $mouthPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $mouthPen.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawArc($mouthPen, (Rect 430 604 82 68), 15, 155)
    $g.DrawArc($mouthPen, (Rect 512 604 82 68), 10, 155)
    $mouthPen.Dispose()

    # Whiskers
    $whiskerPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(165, 255, 248, 238), [float](9 * $s))
    $whiskerPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $whiskerPen.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawLine($whiskerPen, (Pt 120 540), (Pt 222 558))
    $g.DrawLine($whiskerPen, (Pt 116 610), (Pt 220 604))
    $g.DrawLine($whiskerPen, (Pt 904 540), (Pt 802 558))
    $g.DrawLine($whiskerPen, (Pt 908 610), (Pt 804 604))
    $whiskerPen.Dispose()

    $outlinePen.Dispose()
    $g.Dispose()
    return $bmp
}

function Save-ResizedPng {
    param(
        [System.Drawing.Bitmap]$Master,
        [int]$Size,
        [string]$OutPath
    )
    $dst = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($Master, 0, 0, $Size, $Size)
    $g.Dispose()
    $dst.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dst.Dispose()
}

$master = New-MochiMasterBitmap -Size 1024

# Save Web / Apple Touch icons
foreach ($sz in @(152, 167, 180, 192, 512, 1024)) {
    Save-ResizedPng -Master $master -Size $sz -OutPath (Join-Path $WebIconDir "icon-$sz.png")
}

# Save Xcode AppIcon.appiconset icons
Save-ResizedPng -Master $master -Size 1024 -OutPath (Join-Path $IosIconDir "AppIcon-1024.png")

$master.Dispose()
Write-Output "Generated Mochi icons successfully!"
