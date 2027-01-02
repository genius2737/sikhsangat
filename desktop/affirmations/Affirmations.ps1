# Sangat Saathi: Positive affirmations for Windows. Works offline. Nothing is installed, nothing is sent anywhere.
# Run: double-click Start-Affirmations.cmd (keep the files of this folder together). PowerShell 5.1, which Windows 10 and 11 have.
# This file is plain ASCII on purpose: PowerShell 5.1 reads a script without a byte mark in the computer's own code page.
# One big Start. Soft, faint words that fade in and out slowly over your other windows (you can click straight through them).
# Safe limits that cannot be changed here: a line stays at least 3 seconds, fades take at least 1 second, a new line comes at
# least 4 seconds after the last, and the words are never brighter than 40 percent. No flashing. The voice, if you turn it on, is the
# computer's own, as loud as you choose; "Completely silent" plays the same line moved up above what most adults hear (Silent.cs),
# and the window says so. No sped-up sound.
# Gurbani is never used as looping text: lines with Gurbani marks are refused (Simran is the place for Naam).
param([switch]$Autostart, [switch]$SelfTest, [string]$Shots = '') # -SelfTest and -Shots <folder>: for .github/workflows/affirm-windows.yml
$ErrorActionPreference = 'Stop'
# Read here, not inside a function: there $MyInvocation is the function's own, and its path is empty.
$self = $MyInvocation.MyCommand.Path
$here = Split-Path -Parent $self
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, System.Speech
# The console is hidden, so a program that cannot start must say so in a window.
trap {
  if ($SelfTest -or $Shots) { Write-Host ('FAILED: ' + $_.Exception.Message + ' ' + $_.InvocationInfo.PositionMessage) }
  else { try { [void][System.Windows.Forms.MessageBox]::Show("Positive affirmations could not start.`r`n`r`n" + $_.Exception.Message, 'Positive affirmations') } catch { } }
  exit 1
}
try { Add-Type -AssemblyName PresentationCore } catch { }
Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing, System.Speech -Path (Join-Path $here 'Silent.cs'), (Join-Path $here 'Reader.cs')

Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Text; using System.Windows.Forms;
// A borderless window that shows one line of words, is never in the way (clicks go through it, it never takes focus), and is
// drawn as faint as asked (Opacity).
public class SSOverlay : Form {
  public string Words = ""; public Font WordFont = new Font("Segoe UI", 28f); public Color Ink = Color.White; public bool Panel = false; public Color PanelColour = Color.Black;
  public SSOverlay() {
    FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; TopMost = true; StartPosition = FormStartPosition.Manual;
    BackColor = Color.FromArgb(1, 2, 3); TransparencyKey = Color.FromArgb(1, 2, 3); Opacity = 0; DoubleBuffered = true;
  }
  protected override bool ShowWithoutActivation { get { return true; } }
  protected override CreateParams CreateParams { get { var p = base.CreateParams; p.ExStyle |= 0x80000 | 0x20 | 0x80 | 0x08000000; return p; } } // layered, click-through, tool window, no activate
  // The height these words need at this width, so a long line in big letters is never cut off.
  public int HeightFor(int width) { using (var g = Graphics.FromHwnd(IntPtr.Zero)) { return (int)Math.Ceiling(g.MeasureString(Words, WordFont, Math.Max(80, width - 48)).Height) + 40; } }
  protected override void OnPaint(PaintEventArgs e) {
    var g = e.Graphics; g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit; g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
    var area = new RectangleF(24, 12, Width - 48, Height - 24);
    if (Panel) using (var b = new SolidBrush(PanelColour)) g.FillRectangle(b, 0, 0, Width, Height);
    var f = new StringFormat(); f.Alignment = StringAlignment.Center; f.LineAlignment = StringAlignment.Center;
    using (var b = new SolidBrush(Ink)) g.DrawString(Words, WordFont, b, area, f);
  }
}
'@

# ---------- settings ----------
$dataDir = Join-Path $env:APPDATA 'SangatSaathiAffirmations'
$settingsFile = Join-Path $dataDir 'settings.json'
$limits = @{ MinHold = 3; MinFade = 1; MinGap = 4; MaxOpacity = 40; MinOpacity = 5; MinVoice = 5; MaxVoice = 60; MinSize = 16; MaxSize = 60 }
$louds = @('none', 'heard', 'soft', 'whisper', 'silent')
$defaults = [ordered]@{
  Theme = 'calm'; Language = 'en'; Position = 'Middle'; Font = 'Segoe UI'; Size = 30; Colour = 'Cream'; Opacity = 15
  Gap = 12; Hold = 5; Fade = 2; Panel = 'None'; Loud = 'none'; VoiceName = ''; VoiceVolume = 25; Sound = ''; SoundVolume = 20; StartWithWindows = $false
  Accepted = $false; MyLines = ''
}
# A value that is not a number (a damaged settings file) becomes the lowest safe one.
function Clamp($v, [double]$lo, [double]$hi) { $n = 0.0; try { $n = [double]$v } catch { $n = $lo }; if ([double]::IsNaN($n)) { $n = $lo }; [Math]::Max($lo, [Math]::Min($hi, $n)) }
function Load-Settings {
  $s = [ordered]@{}; foreach ($k in $defaults.Keys) { $s[$k] = $defaults[$k] }; $j = $null
  if (Test-Path -LiteralPath $settingsFile) { try { $j = Get-Content -LiteralPath $settingsFile -Raw -Encoding UTF8 | ConvertFrom-Json; foreach ($k in @($s.Keys)) { if ($null -ne $j.$k) { $s[$k] = $j.$k } } } catch { $j = $null } }
  # Before 30 December 2026 the voice was only on or off.
  if ($j -and $null -eq $j.Loud -and $j.Voice -eq $true) { $s.Loud = 'heard' }
  if ($louds -notcontains $s.Loud) { $s.Loud = 'none' }
  $s.Opacity = Clamp $s.Opacity $limits.MinOpacity $limits.MaxOpacity; $s.Hold = Clamp $s.Hold $limits.MinHold 60; $s.Fade = Clamp $s.Fade $limits.MinFade 6
  $s.Gap = Clamp $s.Gap $limits.MinGap 600; $s.VoiceVolume = Clamp $s.VoiceVolume $limits.MinVoice $limits.MaxVoice; $s.SoundVolume = Clamp $s.SoundVolume 0 60; $s.Size = Clamp $s.Size $limits.MinSize $limits.MaxSize
  foreach ($k in 'StartWithWindows', 'Accepted') { $s[$k] = ($s[$k] -eq $true) }
  $s
}
function Save-Settings($s) { New-Item -ItemType Directory -Force $dataDir | Out-Null; ($s | ConvertTo-Json) | Set-Content -LiteralPath $settingsFile -Encoding UTF8 }
$S = Load-Settings

# ---------- the words ----------
$builtIn = Get-Content -LiteralPath (Join-Path $here 'lines.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$themes = @($builtIn.PSObject.Properties.Name)
function Looks-Gurbani([string]$t) { $t -match '[\u0965\u0A74]|\u0A35\u0A3E\u0A39\u0A3F\u0A17\u0A41\u0A30\u0A42|\u0A38\u0A24\u0A3F \u0A28\u0A3E\u0A2E\u0A41|\|\||\u0964\u0964' }
function Get-Lines($s) {
  $mine = @(($s.MyLines -split "`r?`n") | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not (Looks-Gurbani $_) })
  if ($s.Theme -eq 'mine') { $items = @($mine | ForEach-Object { [pscustomobject]@{ en = $_; pa = ''; hi = '' } }) }
  elseif ($s.Theme -eq 'all') { $items = @($themes | ForEach-Object { $builtIn.$_ }) }
  else { $items = @($builtIn.($s.Theme)) }
  if (-not $items.Count) { $items = @($builtIn.calm) }
  $items
}
function Text-For($item, [string]$lang) {
  if ($lang -eq 'pa' -and $item.pa) { return $item.pa }
  if ($lang -eq 'hi' -and $item.hi) { return $item.hi }
  if ($lang -eq 'both' -and $item.pa) { return ($item.en + "`n" + $item.pa) }
  $item.en
}
# What is read aloud: the line in the language that is shown (of two languages, the English one).
function Spoken-For($item, [string]$lang) { if ($lang -eq 'both') { $item.en } else { Text-For $item $lang } }
$inks = @{ Cream = [Drawing.Color]::FromArgb(245, 239, 228); Navy = [Drawing.Color]::FromArgb(18, 48, 63); Gold = [Drawing.Color]::FromArgb(227, 192, 110); White = [Drawing.Color]::White }
$panels = @{ None = $null; Dark = [Drawing.Color]::FromArgb(18, 48, 63); Cream = [Drawing.Color]::FromArgb(245, 239, 228) }

# ---------- the player ----------
$overlay = New-Object SSOverlay
$script:state = 'stopped'; $script:t0 = [DateTime]::UtcNow; $script:order = @(); $script:next = 0; $script:peak = 0.15
$voice = New-Object SSVoice; $reads = [SSReader]::Reads()
$media = $null; try { $media = New-Object System.Windows.Media.MediaPlayer; $media.Add_MediaEnded({ $media.Position = [TimeSpan]::Zero; $media.Play() }) } catch { $media = $null }

function Place-Overlay {
  $wa = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  $w = [int]($wa.Width * 0.8)
  $h = [Math]::Min([int]($wa.Height * 0.8), $overlay.HeightFor($w))
  $x = $wa.Left + [int](($wa.Width - $w) / 2)
  switch ($S.Position) {
    'Top' { $y = $wa.Top + 40 } 'Low' { $y = $wa.Bottom - $h - 80 } 'Anywhere' { $y = $wa.Top + (Get-Random -Minimum 20 -Maximum ([Math]::Max(21, $wa.Height - $h - 20))); $x = $wa.Left + (Get-Random -Minimum 0 -Maximum ([Math]::Max(1, $wa.Width - $w))) }
    default { $y = $wa.Top + [int](($wa.Height - $h) / 2) }
  }
  $overlay.SetBounds($x, $y, $w, $h)
}
function Apply-Look($item) {
  $lang = $S.Language
  $text = Text-For $item $lang
  # Nirmala UI is the Windows font that has Gurmukhi and Devanagari (own lines too, whatever the language choice says).
  $fontName = $S.Font; if ($text -match '[\u0900-\u097F\u0A00-\u0A7F]') { $fontName = 'Nirmala UI' }
  $old = $overlay.WordFont; $overlay.WordFont = New-Object Drawing.Font($fontName, [single]$S.Size); if ($old) { $old.Dispose() }
  $overlay.Ink = $inks[$S.Colour]; if (-not $overlay.Ink) { $overlay.Ink = $inks.Cream }
  $pc = $panels[$S.Panel]; $overlay.Panel = ($null -ne $pc); if ($pc) { $overlay.PanelColour = $pc }
  $overlay.Words = $text
  Place-Overlay; $overlay.Invalidate()
}
function Next-Item {
  $lines = @(Get-Lines $S)
  if ($script:next -ge $script:order.Count) { $script:order = @(0..($lines.Count - 1) | Sort-Object { Get-Random }); $script:next = 0 }
  $lines[$script:order[$script:next++]]
}
function Say-It($item) {
  if ($S.Loud -eq 'none') { return }
  [SSReader]::Name = [string]$S.VoiceName
  $voice.Say($reads, [string](Spoken-For $item $S.Language), [string]$S.Loud, [double]$S.VoiceVolume)
}
$timer = New-Object Windows.Forms.Timer; $timer.Interval = 50
$script:cur = $null
$timer.Add_Tick({
  $el = ([DateTime]::UtcNow - $script:t0).TotalSeconds
  Tell-State $el
  switch ($script:state) {
    'wait' { if ($el -ge [double]$S.Gap) { $script:cur = Next-Item; Apply-Look $script:cur; $overlay.Show(); Say-It $script:cur; $script:state = 'in'; $script:t0 = [DateTime]::UtcNow } }
    'in' { $f = [Math]::Min(1.0, $el / [double]$S.Fade); $overlay.Opacity = $script:peak * $f; if ($f -ge 1) { $script:state = 'hold'; $script:t0 = [DateTime]::UtcNow } }
    'hold' { if ($el -ge [double]$S.Hold) { $script:state = 'out'; $script:t0 = [DateTime]::UtcNow } }
    'out' { $f = [Math]::Min(1.0, $el / [double]$S.Fade); $overlay.Opacity = $script:peak * (1 - $f); if ($f -ge 1) { $overlay.Hide(); $script:state = 'wait'; $script:t0 = [DateTime]::UtcNow } }
  }
})
function Start-Play {
  if (-not $S.Accepted) {
    $r = [Windows.Forms.MessageBox]::Show("These words are for gentle encouragement. They are not a replacement for professional help, and not to be used while driving.`r`n`r`nThey fade in and out slowly and softly and never flash. If you have photosensitive epilepsy, or moving words make you unwell, please do not use this. You can press Stop at any time.`r`n`r`nStart now?", 'Before you start', 'YesNo', 'Information')
    if ($r -ne 'Yes') { return }
    $S.Accepted = $true; Save-Settings $S
  }
  $script:peak = [double]$S.Opacity / 100.0; $script:order = @(); $script:next = 0
  $script:state = 'wait'; $script:t0 = [DateTime]::UtcNow.AddSeconds(-([double]$S.Gap - 2)); $timer.Start()
  if ($S.Sound) { Play-Sound }
}
function Stop-Play { $timer.Stop(); $script:state = 'stopped'; $overlay.Opacity = 0; $overlay.Hide(); $voice.Stop(); if ($media) { $media.Stop() } }

function Make-Link([string]$lnk, [string]$extra) {
  $sh = New-Object -ComObject WScript.Shell; $l = $sh.CreateShortcut($lnk)
  $l.TargetPath = (Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe')
  $l.Arguments = '-NoProfile -Sta -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $self + '"' + $extra
  $l.WorkingDirectory = $here; $l.Save()
}
function Set-Startup([bool]$on) {
  $lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'Sangat Saathi Affirmations.lnk'
  if ($on) { Make-Link $lnk ' -Autostart' } elseif (Test-Path -LiteralPath $lnk) { Remove-Item -LiteralPath $lnk -Force }
}
# Every button and choice pressed on a real Windows, with pictures (the workflow only).
function Run-Shots {
  $script:fails = @()
  function Pause-Ui([double]$sec) { $end = [DateTime]::UtcNow.AddSeconds($sec); while ([DateTime]::UtcNow -lt $end) { [Windows.Forms.Application]::DoEvents(); Start-Sleep -Milliseconds 20 } }
  function Shot([string]$name) { Pause-Ui 0.4; $b = New-Object Drawing.Bitmap($form.Width, $form.Height); $form.DrawToBitmap($b, (New-Object Drawing.Rectangle(0, 0, $form.Width, $form.Height))); $b.Save((Join-Path $Shots ($name + '.png'))); $b.Dispose() }
  function Must([bool]$ok, [string]$what) { if ($ok) { Write-Host ('ok   ' + $what) } else { $script:fails += $what; Write-Host ('FAIL ' + $what) } }
  $S.Accepted = $true; $form.Show(); Shot '1-start'
  $cGap.SelectedIndex = 0; $btn.PerformClick(); Must ($btn.Text -eq 'Stop') 'Start starts'
  foreach ($i in 1..4) {
    $cLoud.SelectedIndex = $i; $how = Picked $cLoud; $voice.Levels = ''; $seen = $false
    for ($k = 0; $k -lt 80 -and -not $seen; $k++) { Pause-Ui 0.25; $seen = ($voice.At() -ge 0.5) }
    Must $seen ('voice ' + $how + ': the line is played and the bars move ' + $voice.Problem); Shot ('2-' + $how)
  }
  Must ($overlay.Words.Length -gt 0) 'the words are on the screen'
  # Punjabi and Hindi: the line is in that language, and is read by such a voice, or the window says that there is none.
  foreach ($l in @(@(1, 'pa', '[\u0A05-\u0A74]', 'Punjabi'), @(2, 'hi', '[\u0904-\u0939]', 'Hindi'))) {
    $cLoud.SelectedIndex = 1; $cLang.SelectedIndex = $l[0]; $script:cur = $null; $none = 'this computer has no ' + $l[3] + ' voice'; $seen = $false
    for ($k = 0; $k -lt 80 -and -not $seen; $k++) { Pause-Ui 0.25; $seen = ($script:cur -and ($voice.At() -ge 0.5 -or $now.Text.Contains($none))) }
    Must ($overlay.Words -match $l[2]) ($l[3] + ': the line is in ' + $l[3])
    Must ($seen -and ($now.Text.Contains($none) -eq ($null -eq [SSReader]::VoiceFor($l[1])))) ($l[3] + ': read by its own voice, or it says there is none: ' + $voice.Problem); Shot ('2-' + $l[1])
  }
  foreach ($c in $cTheme, $cLang, $cGap, $cOp, $cPos, $cFont, $cCol, $cPanel, $cVoice) { for ($i = 0; $i -lt $c.Items.Count; $i++) { $c.SelectedIndex = $i; Pause-Ui 0.03 } }
  Must ($more.Visible) 'My own lines opens its box'; $eMine.Text = 'I am kind to myself.'; Collect
  foreach ($c in $nSize, $tHold, $tFade, $tVV, $tSV) { $c.Value = $c.Maximum; $c.Value = $c.Minimum }
  Must ($btn.Text -eq 'Stop') 'and it goes on through every change'; Shot '3-more'
  $kept = Load-Settings; Must ($kept.Theme -eq (Picked $cTheme) -and $kept.Size -eq $nSize.Value -and $kept.MyLines -eq 'I am kind to myself.') 'every change is kept'
  $bIcon.PerformClick(); Must (Test-Path (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Positive affirmations.lnk')) 'the icon is on the desktop'
  $kStart.Checked = $true; $lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'Sangat Saathi Affirmations.lnk'; Must (Test-Path $lnk) 'it starts with the computer'; $kStart.Checked = $false; Must (-not (Test-Path $lnk)) 'and no more'
  $bMore.PerformClick(); Must (-not $more.Visible) 'Fewer choices folds them away'
  $btn.PerformClick(); Must ($btn.Text -eq 'Start' -and $script:state -eq 'stopped' -and $voice.At() -lt 0) 'Stop stops'
  $tray.Visible = $false; if ($script:fails.Count) { exit 1 }; exit 0
}

if ($SelfTest) {
  # Checks the safe limits and the words without showing anything. Exit code 0 = fine.
  $bad = @()
  $S.Opacity = 999; $S.Hold = 0; $S.Fade = 0; $S.Gap = 0; $S.VoiceVolume = 999; $S.Loud = 'silent'
  $settingsFile = Join-Path $dataDir 'selftest.json' # never the person's own settings
  Save-Settings $S; $c = Load-Settings
  if ($c.Opacity -gt 40 -or $c.Hold -lt 3 -or $c.Fade -lt 1 -or $c.Gap -lt 4 -or $c.VoiceVolume -gt 60 -or $c.Loud -ne 'silent') { $bad += 'limits are not kept' }
  if (@(Get-Lines $c).Count -lt 10) { $bad += 'too few lines' }
  foreach ($l in 'pa', 'hi') {
    $one = @(Get-Lines $c)[0]; $said = [string](Spoken-For $one $l)
    if ($said -ne $one.$l -or [SSReader]::Lang($said) -ne $l) { $bad += ('the ' + $l + ' line is not shown and read') }
    $by = [SSReader]::VoiceFor($l); $n = 0; try { $n = $reads.Invoke($said).Length } catch { $n = 0 }
    if (($null -ne $by) -ne ($n -gt 0)) { $bad += ('the ' + $l + ' line is read by a wrong voice, or by none') }
    Write-Host ($l + ' voice: ' + $(if ($by) { $by } else { 'none, words only' }))
  }
  if (-not (Looks-Gurbani ([string][char]0x0965))) { $bad += 'Gurbani mark not refused' }
  $probe = Get-Lines ([pscustomobject]@{ Theme = "mine"; MyLines = ("Be kind to myself." + [Environment]::NewLine + [char]0x0A74 + " x") }); if (@($probe).Count -ne 1) { $bad += "own lines not filtered" }
  Set-Content -LiteralPath $settingsFile -Value '{"Opacity":"x","Gap":null,"Hold":"","Fade":-1,"Size":"big","Loud":"loudest"}' -Encoding UTF8
  $c = Load-Settings; if ($c.Opacity -ne 5 -or $c.Fade -ne 1 -or $c.Gap -lt 4 -or $c.Loud -ne 'none') { $bad += 'a damaged settings file is not repaired' }
  Set-Content -LiteralPath $settingsFile -Value '{"Voice":true}' -Encoding UTF8; if ((Load-Settings).Loud -ne 'heard') { $bad += 'the voice of an older version is lost' }
  # The silent voice: a tone of 1,000 Hz must come out strong at 19,500 Hz and not be left at 1,000 Hz.
  $tone = New-Object 'int16[]' 22050; for ($i = 0; $i -lt 22050; $i++) { $tone[$i] = [int16](8000 * [Math]::Sin(2 * [Math]::PI * 1000 * $i / 22050)) }
  $out = [SSShift]::Silent($tone, 22050)
  function Strength($x, $hz) { $a = 0.0; $b = 0.0; for ($i = 9600; $i -lt 14400; $i++) { $w = 2 * [Math]::PI * $hz * $i / 48000; $a += $x[$i] * [Math]::Cos($w); $b += $x[$i] * [Math]::Sin($w) }; [Math]::Sqrt($a * $a + $b * $b) / 2400 }
  if ($out.Length -ne 48000 -or (Strength $out 19500) -lt 3000 -or (Strength $out 1000) -gt 2) { $bad += 'the silent voice is not above hearing' }
  if ([SSReader]::Names().Count) { $said = [SSVoice]::Samples($reads.Invoke('I am calm and steady.')); if ($said.Length -lt 11025) { $bad += 'the computer voice gave nothing' } else { Write-Host ('voice: ' + [Math]::Round($said.Length / 22050, 1) + ' s, ' + [SSShift]::Strengths($said, 22050)) } } else { Write-Host 'voice: none on this computer' }
  if (-not $self -or -not (Test-Path -LiteralPath $self)) { $bad += 'the program does not know its own path' }
  Remove-Item -LiteralPath $settingsFile -Force -ErrorAction SilentlyContinue
  if ($bad.Count) { Write-Host ('SELF TEST FAILED: ' + ($bad -join '; ')); exit 1 }
  Write-Host 'SELF TEST OK'; exit 0
}

# One at a time: a second start (the icon by the clock is easy to miss) says where the first one is.
$first = $false; $mutex = New-Object System.Threading.Mutex($true, 'Local\SangatSaathiAffirmations', [ref]$first)
if (-not $first) {
  if (-not $Autostart) { [void][Windows.Forms.MessageBox]::Show('Positive affirmations is already running. Double-click its icon by the clock (it may be behind the small arrow) to open it.', 'Positive affirmations') }
  exit 0
}

# ---------- the window ----------
[Windows.Forms.Application]::EnableVisualStyles()
$paper = [Drawing.Color]::FromArgb(245, 239, 228); $ink = [Drawing.Color]::FromArgb(18, 48, 63); $soft = [Drawing.Color]::FromArgb(90, 100, 108)
$form = New-Object Windows.Forms.Form
$form.Text = 'Sangat Saathi: Positive affirmations'; $form.StartPosition = 'CenterScreen'; $form.AutoScroll = $true; $form.Font = New-Object Drawing.Font('Segoe UI', 11)
$form.BackColor = $paper; $form.ForeColor = $ink; $form.FormBorderStyle = 'FixedSingle'; $form.MaximizeBox = $false
$tips = New-Object Windows.Forms.ToolTip
$building = $true
# One big button, what is happening now, and the moving bars of the voice.
$btn = New-Object Windows.Forms.Button; $btn.Text = 'Start'; $btn.Font = New-Object Drawing.Font('Segoe UI', 24, [Drawing.FontStyle]::Bold); $btn.SetBounds(20, 16, 520, 84)
$btn.BackColor = $ink; $btn.ForeColor = $paper; $btn.FlatStyle = 'Flat'; $form.Controls.Add($btn)
$now = New-Object Windows.Forms.Label; $now.SetBounds(20, 108, 520, 50); $now.TextAlign = 'MiddleCenter'; $form.Controls.Add($now)
$bars = New-Object SSBars; $bars.SetBounds(20, 160, 520, 40); $bars.BackColor = $paper; $bars.Voice = $voice; $bars.AccessibleName = 'The voice that is playing now, as moving bars'; $form.Controls.Add($bars)
$OFF = 'Press Start. Soft words come and go over your other windows; clicks go straight through them.'
$now.Text = $OFF
function Tell-State([double]$el) {
  $t = $now.Text
  if ($script:state -eq 'wait') { $left = [Math]::Max(1, [Math]::Ceiling([double]$S.Gap - $el)); $t = 'On. The next line comes in ' + $left + $(if ($left -eq 1) { ' second.' } else { ' seconds.' }) }
  elseif ($script:cur) { $t = [string](Spoken-For $script:cur $S.Language) }
  if ($S.Loud -ne 'none' -and $voice.Problem) {
    $t = 'The words are on, but this computer has no voice that can read them.'
    if ($voice.Problem -eq 'no voice: pa') { $t = 'The words are on, but this computer has no Punjabi voice, so they are only shown.' }
    if ($voice.Problem -eq 'no voice: hi') { $t = 'The words are on, but this computer has no Hindi voice, so they are only shown.' }
  }
  if ($now.Text -ne $t) { $now.Text = $t }
}

# A row: its name on the left, the choice on the right. What is under More choices goes into a panel of its own.
$script:y = 212; $script:into = $form
function Row([string]$label, $ctl, [int]$h = 32) {
  $l = New-Object Windows.Forms.Label; $l.Text = $label; $l.SetBounds(20, $script:y + 4, 180, [Math]::Max(26, [Math]::Min(48, $h))); $script:into.Controls.Add($l)
  $ctl.SetBounds(205, $script:y, 335, $h); $ctl.AccessibleName = $label; $script:into.Controls.Add($ctl); $script:y += [Math]::Max(40, $h + 8)
}
# A list to choose from: what is kept => what is shown. A kept value that is not in the list becomes the first.
function Combo($pairs, $sel) {
  $c = New-Object Windows.Forms.ComboBox; $c.DropDownStyle = 'DropDownList'; $c.Tag = [string[]]@($pairs.Keys)
  foreach ($v in $pairs.Values) { [void]$c.Items.Add([string]$v) }
  $c.SelectedIndex = [Math]::Max(0, [Array]::IndexOf($c.Tag, [string]$sel)); $c.Add_SelectedIndexChanged($changed); $c
}
# The same for numbers: the nearest of the list is shown, and a number from before that is not in it is kept and shown too.
function Numbers($pairs, [int]$v, [string]$own) {
  $p = [ordered]@{}; $in = $false
  foreach ($k in $pairs.Keys) { if ([int]$k -eq $v) { $in = $true } }
  if (-not $in) { $p[[string]$v] = $own -f $v }
  foreach ($k in $pairs.Keys) { $p[$k] = $pairs[$k] }
  Combo $p ([string]$v)
}
function Picked($c) { [string]$c.Tag[$c.SelectedIndex] }
function Same([string[]]$values) { $o = [ordered]@{}; foreach ($v in $values) { $o[$v] = $v }; $o }
function Slider($lo, $hi, $v) { $t = New-Object Windows.Forms.TrackBar; $t.AutoSize = $false; $t.Minimum = $lo; $t.Maximum = $hi; $t.Value = [int](Clamp $v $lo $hi); $t.TickStyle = 'None'; $t.Add_ValueChanged($changed); $t }
function Tick([string]$text, [bool]$on) { $c = New-Object Windows.Forms.CheckBox; $c.Text = $text; $c.Checked = $on; $c.Add_CheckedChanged($changed); $c }
# Every change is kept and used at once, also while the words are running.
$changed = { if (-not $script:building) { Collect } }

# The five that matter.
$themeNames = [ordered]@{ all = 'All of them' }; foreach ($n in $themes) { $themeNames[$n] = $n.Substring(0, 1).ToUpper() + $n.Substring(1) }; $themeNames['mine'] = 'My own lines'
$cTheme = Combo $themeNames $S.Theme; Row 'Which words' $cTheme
$cLang = Combo ([ordered]@{ en = 'English'; pa = 'Punjabi'; hi = 'Hindi'; both = 'English and Punjabi' }) $S.Language; Row 'Language' $cLang
$cLoud = Combo ([ordered]@{ none = 'Words only, no voice'; heard = 'A voice you can hear'; soft = 'Very soft'; whisper = 'Whisper'; silent = 'Completely silent' }) $S.Loud; Row 'Voice' $cLoud
$loudNote = New-Object Windows.Forms.Label; $loudNote.ForeColor = $soft; $loudNote.Font = New-Object Drawing.Font('Segoe UI', 9); $loudNote.SetBounds(20, $script:y - 4, 520, 0); $form.Controls.Add($loudNote)
$loudWords = @{
  soft = 'Barely heard, behind everything else. Whether a voice that is hardly heard helps is not proven.'
  whisper = 'Hardly heard at all, behind everything else. Whether a voice that is not heard helps is not proven.'
  silent = 'The line plays at a very high pitch that most adults do not hear; the bars show it. Children, young people, dogs and cats may hear it, pets often clearly. Keep the speaker at least 1 metre from everyone, 2 metres at night. Stop if anyone hears it or feels unwell. Bluetooth speakers may leave it out. No study has shown that it helps.'
}
$rest = New-Object Windows.Forms.Panel; $rest.SetBounds(0, $script:y, 560, 10); $form.Controls.Add($rest); $script:into = $rest; $script:y = 0
$cGap = Numbers ([ordered]@{ '6' = 'Often: every 6 seconds'; '12' = 'Every 12 seconds'; '30' = 'Every half minute'; '60' = 'Every minute'; '300' = 'Every 5 minutes' }) $S.Gap 'Every {0} seconds'; Row 'How often' $cGap
$cOp = Numbers ([ordered]@{ '8' = 'Very faint'; '15' = 'Faint'; '25' = 'Clear'; '40' = 'Clearest' }) $S.Opacity '{0} of 40'; Row 'How clear' $cOp
$kStart = Tick 'Start by itself with the computer' $S.StartWithWindows; $kStart.SetBounds(20, $script:y, 300, 32); $rest.Controls.Add($kStart)
$bIcon = New-Object Windows.Forms.Button; $bIcon.Text = 'Put an icon on the desktop'; $bIcon.FlatStyle = 'Flat'; $bIcon.SetBounds(325, $script:y - 2, 215, 34); $rest.Controls.Add($bIcon); $script:y += 44
$bMore = New-Object Windows.Forms.Button; $bMore.FlatStyle = 'Flat'; $bMore.SetBounds(20, $script:y, 520, 38); $rest.Controls.Add($bMore); $script:y += 48
$restTop = $script:y

# The rest, folded away.
$more = New-Object Windows.Forms.Panel; $more.Visible = $false; $rest.Controls.Add($more); $script:into = $more; $script:y = 0
$eMine = New-Object Windows.Forms.TextBox; $eMine.Multiline = $true; $eMine.ScrollBars = 'Vertical'; $eMine.AcceptsReturn = $true; $eMine.Text = $S.MyLines; $eMine.Add_Leave($changed); Row 'My own lines, one on each line' $eMine 96
$voiceNames = [ordered]@{ '' = 'The voice chosen in Windows' }; foreach ($n in [SSReader]::Names()) { $voiceNames[$n] = $n }
$cVoice = Combo $voiceNames $S.VoiceName; Row 'Which voice' $cVoice
$tVV = Slider $limits.MinVoice $limits.MaxVoice $S.VoiceVolume; Row 'How loud, when heard' $tVV
$cPos = Combo (Same @('Top', 'Middle', 'Low', 'Anywhere')) $S.Position; Row 'Where on the screen' $cPos
$nSize = Slider $limits.MinSize $limits.MaxSize $S.Size; Row 'Size of the letters' $nSize
$cFont = Combo (Same @('Segoe UI', 'Calibri', 'Georgia', 'Arial', 'Verdana', 'Nirmala UI')) $S.Font; Row 'Letters' $cFont
$cCol = Combo (Same @('Cream', 'Navy', 'Gold', 'White')) $S.Colour; Row 'Colour' $cCol
$cPanel = Combo (Same @('None', 'Dark', 'Cream')) $S.Panel; Row 'Behind the words' $cPanel
$tHold = Slider $limits.MinHold 30 $S.Hold; Row 'How long a line stays' $tHold
$tFade = Slider $limits.MinFade 6 $S.Fade; Row 'How slowly it fades' $tFade
$bSound = New-Object Windows.Forms.Button; $bSound.FlatStyle = 'Flat'; Row 'Music of your own' $bSound 34
$tSV = Slider 0 60 $S.SoundVolume; Row 'How loud the music is' $tSV
$more.SetBounds(0, $restTop, 560, $script:y)
function Sound-Name { $bSound.Text = if ($S.Sound) { [IO.Path]::GetFileName($S.Sound) + '  (press to take away)' } else { 'Choose a sound file' } }
Sound-Name

# As tall as what is shown, or as the screen lets it be (a small laptop scrolls).
function Fit {
  $note = [string]$loudWords[(Picked $cLoud)]; $loudNote.Text = $note
  $h = if ($note) { [Windows.Forms.TextRenderer]::MeasureText($note, $loudNote.Font, (New-Object Drawing.Size(520, 0)), [Windows.Forms.TextFormatFlags]::WordBreak).Height + 10 } else { 0 }
  $at = $form.AutoScrollPosition.Y
  $loudNote.SetBounds(20, 328 + $at, 520, $h)
  $bMore.Text = if ($more.Visible) { 'Fewer choices' } else { 'More choices' }
  $rest.SetBounds(0, 332 + $h + $at, 560, $restTop + $(if ($more.Visible) { $more.Height } else { 0 }))
  $room = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea.Height - 60; $full = 332 + $h + $rest.Height + 6
  $form.ClientSize = New-Object Drawing.Size($(if ($full -gt $room) { 580 } else { 560 }), [Math]::Min($full, $room))
  if ($form.Visible) { $wa = [Windows.Forms.Screen]::FromControl($form).WorkingArea; if ($form.Bottom -gt $wa.Bottom) { $form.Top = [Math]::Max($wa.Top, $wa.Bottom - $form.Height) } }
}
function Collect {
  $was = [bool]$S.StartWithWindows; $wasLoud = [string]$S.Loud; $wasLang = [string]$S.Language
  $S.Theme = Picked $cTheme; $S.Language = Picked $cLang; $S.Position = Picked $cPos; $S.Font = Picked $cFont
  $S.Size = $nSize.Value; $S.Colour = Picked $cCol; $S.Opacity = [int](Picked $cOp); $S.Gap = [int](Picked $cGap); $S.Hold = $tHold.Value; $S.Fade = $tFade.Value
  $S.Panel = Picked $cPanel; $S.Loud = Picked $cLoud; $S.VoiceName = Picked $cVoice; $S.VoiceVolume = $tVV.Value; $S.SoundVolume = $tSV.Value; $S.StartWithWindows = $kStart.Checked; $S.MyLines = $eMine.Text
  $S.Opacity = Clamp $S.Opacity $limits.MinOpacity $limits.MaxOpacity; $S.Hold = Clamp $S.Hold $limits.MinHold 60; $S.Fade = Clamp $S.Fade $limits.MinFade 6; $S.Gap = Clamp $S.Gap $limits.MinGap 600
  Save-Settings $S; if ($was -ne [bool]$S.StartWithWindows) { Set-Startup ([bool]$S.StartWithWindows) }
  # Used at once: how clear and how loud now, the words from the next line.
  $script:peak = [double]$S.Opacity / 100.0; $script:order = @(); $script:next = 0
  if ($wasLoud -ne $S.Loud -or $wasLang -ne $S.Language) { $voice.Stop(); $voice.Problem = '' }
  if ($media) { $media.Volume = [double]$S.SoundVolume / 100.0 }
  if ($S.Theme -eq 'mine' -and -not $more.Visible) { $more.Visible = $true }
  Fit
}
function Play-Sound { if ($media -and $S.Sound -and (Test-Path -LiteralPath $S.Sound)) { $media.Open((New-Object Uri($S.Sound))); $media.Volume = [double]$S.SoundVolume / 100.0; $media.Play() } elseif ($media) { $media.Stop(); $media.Close() } }
$bSound.Add_Click({
  if ($S.Sound) { $S.Sound = '' } else { $d = New-Object Windows.Forms.OpenFileDialog; $d.Filter = 'Sound (*.mp3;*.wav;*.wma;*.m4a)|*.mp3;*.wav;*.wma;*.m4a'; if ($d.ShowDialog() -eq 'OK') { $S.Sound = $d.FileName } }
  Sound-Name; Save-Settings $S; if ($script:state -ne 'stopped') { Play-Sound }
})
$bMore.Add_Click({ $more.Visible = -not $more.Visible; Fit })
$bIcon.Add_Click({ Make-Link (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Positive affirmations.lnk') ''; $bIcon.Text = 'The icon is on the desktop'; $bIcon.Enabled = $false })
$toggle = {
  if ($script:state -eq 'stopped') {
    Collect
    if ($S.Theme -eq 'mine' -and -not (@(($S.MyLines -split "`r?`n") | Where-Object { $_.Trim() -and -not (Looks-Gurbani $_) }).Count)) { $form.Show(); [void][Windows.Forms.MessageBox]::Show('Write at least one line of your own first, in the box "My own lines". Lines with Gurbani marks are not used (Simran is the place for Naam).', 'Positive affirmations'); [void]$eMine.Focus(); return }
    Start-Play; if ($script:state -ne 'stopped') { $btn.Text = 'Stop'; $btn.BackColor = [Drawing.Color]::FromArgb(150, 60, 50) }
  } else { Stop-Play; $btn.Text = 'Start'; $btn.BackColor = $ink; $now.Text = $OFF }
}
$btn.Add_Click($toggle)
$script:building = $false; Fit
if ($S.Theme -eq 'mine') { $more.Visible = $true; Fit }

# A small icon by the clock: Open and Quit. Closing the window only hides it, so the words keep going.
$tray = New-Object Windows.Forms.NotifyIcon; $tray.Icon = [Drawing.SystemIcons]::Information; $tray.Text = 'Positive affirmations'; $tray.Visible = $true
$menu = New-Object Windows.Forms.ContextMenuStrip
[void]$menu.Items.Add('Open', $null, { $form.Show(); $form.WindowState = 'Normal' })
[void]$menu.Items.Add('Start or Stop', $null, $toggle)
[void]$menu.Items.Add('Quit', $null, { $script:quit = $true; Stop-Play; $tray.Visible = $false; $form.Close() })
$tray.ContextMenuStrip = $menu; $tray.Add_DoubleClick({ $form.Show(); $form.WindowState = 'Normal' })
$script:quit = $false
# Only the person's own X hides it: Windows shutting down is never held up.
$form.Add_FormClosing({ if (-not $script:quit -and $script:state -ne 'stopped' -and $_.CloseReason -eq [Windows.Forms.CloseReason]::UserClosing) { $_.Cancel = $true; $form.Hide(); $tray.ShowBalloonTip(5000, 'Positive affirmations is still on', 'Double-click this icon to open it, or right-click it to stop or quit.', [Windows.Forms.ToolTipIcon]::Info) } else { Stop-Play; $tray.Visible = $false } })
if ($Autostart) { $form.Add_Shown({ $form.Hide(); & $toggle }) }
if ($Shots) { Run-Shots }
else { [void][Windows.Forms.Application]::Run($form) }
