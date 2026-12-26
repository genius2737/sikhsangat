# Sangat Saathi: Positive affirmations for Windows. Works offline. Nothing is installed, nothing is sent anywhere.
# Run: double-click Start-Affirmations.cmd (keep the files of this folder together). PowerShell 5.1, which Windows 10 and 11 have.
# This file is plain ASCII on purpose: PowerShell 5.1 reads a script without a byte mark in the computer's own code page.
# One big Start. Soft, faint words that fade in and out slowly over your other windows (you can click straight through them).
# Safe limits that cannot be changed here: a line stays at least 3 seconds, fades take at least 1 second, a new line comes at
# least 4 seconds after the last, and the words are never brighter than 40 percent. No flashing. No hidden or sped-up sound:
# the voice, if you turn it on, is an ordinary voice you can hear, with its own volume.
# Gurbani is never used as looping text: lines with Gurbani marks are refused (Simran is the place for Naam).
param([switch]$Autostart, [switch]$SelfTest)
$ErrorActionPreference = 'Stop'
# Read here, not inside a function: there $MyInvocation is the function's own, and its path is empty.
$self = $MyInvocation.MyCommand.Path
$here = Split-Path -Parent $self
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, System.Speech
# The console is hidden, so a program that cannot start must say so in a window.
trap {
  if ($SelfTest) { Write-Host ('SELF TEST FAILED: ' + $_.Exception.Message) }
  else { try { [void][System.Windows.Forms.MessageBox]::Show("Positive affirmations could not start.`r`n`r`n" + $_.Exception.Message, 'Positive affirmations') } catch { } }
  exit 1
}
try { Add-Type -AssemblyName PresentationCore } catch { }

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
$defaults = [ordered]@{
  Theme = 'calm'; Language = 'en'; Position = 'Middle'; Font = 'Segoe UI'; Size = 30; Colour = 'Cream'; Opacity = 15
  Gap = 12; Hold = 5; Fade = 2; Panel = 'None'; Voice = $false; VoiceVolume = 25; Sound = ''; SoundVolume = 20; StartWithWindows = $false
  Accepted = $false; MyLines = ''
}
# A value that is not a number (a damaged settings file) becomes the lowest safe one.
function Clamp($v, [double]$lo, [double]$hi) { $n = 0.0; try { $n = [double]$v } catch { $n = $lo }; if ([double]::IsNaN($n)) { $n = $lo }; [Math]::Max($lo, [Math]::Min($hi, $n)) }
function Load-Settings {
  $s = [ordered]@{}; foreach ($k in $defaults.Keys) { $s[$k] = $defaults[$k] }
  if (Test-Path -LiteralPath $settingsFile) { try { $j = Get-Content -LiteralPath $settingsFile -Raw -Encoding UTF8 | ConvertFrom-Json; foreach ($k in @($s.Keys)) { if ($null -ne $j.$k) { $s[$k] = $j.$k } } } catch { } }
  $s.Opacity = Clamp $s.Opacity $limits.MinOpacity $limits.MaxOpacity; $s.Hold = Clamp $s.Hold $limits.MinHold 60; $s.Fade = Clamp $s.Fade $limits.MinFade 6
  $s.Gap = Clamp $s.Gap $limits.MinGap 600; $s.VoiceVolume = Clamp $s.VoiceVolume $limits.MinVoice $limits.MaxVoice; $s.SoundVolume = Clamp $s.SoundVolume 0 60; $s.Size = Clamp $s.Size $limits.MinSize $limits.MaxSize
  foreach ($k in 'Voice', 'StartWithWindows', 'Accepted') { $s[$k] = ($s[$k] -eq $true) }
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
  if ($s.Theme -eq 'mine') { $items = @($mine | ForEach-Object { [pscustomobject]@{ en = $_; pa = '' } }) }
  elseif ($s.Theme -eq 'all') { $items = @($themes | ForEach-Object { $builtIn.$_ }) }
  else { $items = @($builtIn.($s.Theme)) }
  if (-not $items.Count) { $items = @($builtIn.calm) }
  $items
}
function Text-For($item, [string]$lang) {
  if ($lang -eq 'pa' -and $item.pa) { return $item.pa }
  if ($lang -eq 'both' -and $item.pa) { return ($item.en + "`n" + $item.pa) }
  $item.en
}
$inks = @{ Cream = [Drawing.Color]::FromArgb(245, 239, 228); Navy = [Drawing.Color]::FromArgb(18, 48, 63); Gold = [Drawing.Color]::FromArgb(227, 192, 110); White = [Drawing.Color]::White }
$panels = @{ None = $null; Dark = [Drawing.Color]::FromArgb(18, 48, 63); Cream = [Drawing.Color]::FromArgb(245, 239, 228) }

# ---------- the player ----------
$overlay = New-Object SSOverlay
$script:state = 'stopped'; $script:t0 = [DateTime]::UtcNow; $script:order = @(); $script:next = 0; $script:peak = 0.15
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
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
  if (-not $S.Voice) { return }
  $text = $item.en; $speaker.Volume = [int]$S.VoiceVolume
  try { $speaker.SpeakAsyncCancelAll(); [void]$speaker.SpeakAsync($text) } catch { }
}
$timer = New-Object Windows.Forms.Timer; $timer.Interval = 50
$script:cur = $null
$timer.Add_Tick({
  $el = ([DateTime]::UtcNow - $script:t0).TotalSeconds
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
  if ($media -and $S.Sound -and (Test-Path -LiteralPath $S.Sound)) { $media.Open((New-Object Uri($S.Sound))); $media.Volume = [double]$S.SoundVolume / 100.0; $media.Play() }
}
function Stop-Play { $timer.Stop(); $script:state = 'stopped'; $overlay.Opacity = 0; $overlay.Hide(); try { $speaker.SpeakAsyncCancelAll() } catch { }; if ($media) { $media.Stop() } }

function Set-Startup([bool]$on) {
  $lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'Sangat Saathi Affirmations.lnk'
  if ($on) {
    $sh = New-Object -ComObject WScript.Shell; $l = $sh.CreateShortcut($lnk)
    $l.TargetPath = (Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe')
    $l.Arguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $self + '" -Autostart'
    $l.WorkingDirectory = $here; $l.Save()
  } elseif (Test-Path -LiteralPath $lnk) { Remove-Item -LiteralPath $lnk -Force }
}

if ($SelfTest) {
  # Checks the safe limits and the words without showing anything. Exit code 0 = fine.
  $bad = @()
  $S.Opacity = 999; $S.Hold = 0; $S.Fade = 0; $S.Gap = 0; $S.VoiceVolume = 999
  $settingsFile = Join-Path $dataDir 'selftest.json' # never the person's own settings
  Save-Settings $S; $c = Load-Settings
  if ($c.Opacity -gt 40 -or $c.Hold -lt 3 -or $c.Fade -lt 1 -or $c.Gap -lt 4 -or $c.VoiceVolume -gt 60) { $bad += 'limits are not kept' }
  if (@(Get-Lines $c).Count -lt 10) { $bad += 'too few lines' }
  if (-not (Looks-Gurbani ([string][char]0x0965))) { $bad += 'Gurbani mark not refused' }
  $probe = Get-Lines ([pscustomobject]@{ Theme = "mine"; MyLines = ("Be kind to myself." + [Environment]::NewLine + [char]0x0A74 + " x") }); if (@($probe).Count -ne 1) { $bad += "own lines not filtered" }
  Set-Content -LiteralPath $settingsFile -Value '{"Opacity":"x","Gap":null,"Hold":"","Fade":-1,"Size":"big","Voice":"no"}' -Encoding UTF8
  $c = Load-Settings; if ($c.Opacity -ne 5 -or $c.Fade -ne 1 -or $c.Gap -lt 4 -or $c.Voice) { $bad += 'a damaged settings file is not repaired' }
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
$form = New-Object Windows.Forms.Form
$form.Text = 'Sangat Saathi: Positive affirmations'; $form.StartPosition = 'CenterScreen'; $form.AutoScroll = $true; $form.Font = New-Object Drawing.Font('Segoe UI', 10)
$form.BackColor = [Drawing.Color]::FromArgb(245, 239, 228); $form.FormBorderStyle = 'FixedSingle'; $form.MaximizeBox = $false
$y = 14
$btn = New-Object Windows.Forms.Button; $btn.Text = 'Start'; $btn.Font = New-Object Drawing.Font('Segoe UI', 22, [Drawing.FontStyle]::Bold); $btn.SetBounds(20, $y, 520, 84)
$btn.BackColor = [Drawing.Color]::FromArgb(18, 48, 63); $btn.ForeColor = [Drawing.Color]::FromArgb(245, 239, 228); $btn.FlatStyle = 'Flat'; $form.Controls.Add($btn); $y += 98
$note = New-Object Windows.Forms.Label; $note.SetBounds(20, $y, 520, 38); $note.Text = 'Soft words that fade in and out over your windows. Clicks go straight through them. A change made below is used from the next Start.'; $form.Controls.Add($note); $y += 44
function Row([string]$label, $ctl, [int]$h = 28) { $l = New-Object Windows.Forms.Label; $l.Text = $label; $l.SetBounds(20, $script:y + 4, 200, [Math]::Max(24, [Math]::Min(44, $h))); $form.Controls.Add($l); $ctl.SetBounds(225, $script:y, 315, $h); $form.Controls.Add($ctl); $script:y += [Math]::Max(34, $h + 6) }
# A list to choose from: what is kept => what is shown. A kept value that is not in the list becomes the first.
function Combo($pairs, $sel) {
  $c = New-Object Windows.Forms.ComboBox; $c.DropDownStyle = 'DropDownList'; $c.Tag = [string[]]@($pairs.Keys)
  foreach ($v in $pairs.Values) { [void]$c.Items.Add([string]$v) }
  $c.SelectedIndex = [Math]::Max(0, [Array]::IndexOf($c.Tag, [string]$sel)); $c
}
function Picked($c) { [string]$c.Tag[$c.SelectedIndex] }
function Same([string[]]$values) { $o = [ordered]@{}; foreach ($v in $values) { $o[$v] = $v }; $o }
function Slider($lo, $hi, $v) { $t = New-Object Windows.Forms.TrackBar; $t.Minimum = $lo; $t.Maximum = $hi; $t.Value = [int](Clamp $v $lo $hi); $t.TickStyle = 'None'; $t }
$themeNames = [ordered]@{ all = 'All themes' }; foreach ($n in $themes) { $themeNames[$n] = $n.Substring(0, 1).ToUpper() + $n.Substring(1) }; $themeNames['mine'] = 'My own lines (written below)'
$cTheme = Combo $themeNames $S.Theme; Row 'Theme' $cTheme
$cLang = Combo ([ordered]@{ en = 'English'; pa = 'Punjabi'; both = 'English and Punjabi' }) $S.Language; Row 'Language' $cLang
$cPos = Combo (Same @('Top', 'Middle', 'Low', 'Anywhere')) $S.Position; Row 'Position' $cPos
$cFont = Combo (Same @('Segoe UI', 'Calibri', 'Georgia', 'Arial', 'Verdana', 'Nirmala UI')) $S.Font; Row 'Font' $cFont
$nSize = Slider $limits.MinSize $limits.MaxSize $S.Size; Row 'Size' $nSize 40
$cCol = Combo (Same @('Cream', 'Navy', 'Gold', 'White')) $S.Colour; Row 'Colour' $cCol
$tOp = Slider $limits.MinOpacity $limits.MaxOpacity $S.Opacity; Row 'Faintness (higher = brighter, 40 at most)' $tOp 40
$tGap = Slider $limits.MinGap 300 $S.Gap; Row 'Seconds between lines (4 at least)' $tGap 40
$tHold = Slider $limits.MinHold 30 $S.Hold; Row 'Seconds each line stays (3 at least)' $tHold 40
$tFade = Slider $limits.MinFade 6 $S.Fade; Row 'Seconds to fade in and out (1 at least)' $tFade 40
$cPanel = Combo (Same @('None', 'Dark', 'Cream')) $S.Panel; Row 'Background behind the words' $cPanel
$kVoice = New-Object Windows.Forms.CheckBox; $kVoice.Text = 'Say the English line (a normal voice)'; $kVoice.Checked = [bool]$S.Voice; Row 'Voice' $kVoice
$tVV = Slider $limits.MinVoice $limits.MaxVoice $S.VoiceVolume; Row 'Voice volume' $tVV 40
$bSound = New-Object Windows.Forms.Button; $bSound.Text = if ($S.Sound) { [IO.Path]::GetFileName($S.Sound) } else { 'Choose a sound file of your own (optional)' }; Row 'Background sound' $bSound 30
$tSV = Slider 0 60 $S.SoundVolume; Row 'Background sound volume' $tSV 40
$kStart = New-Object Windows.Forms.CheckBox; $kStart.Text = 'Start with Windows, and begin at once'; $kStart.Checked = [bool]$S.StartWithWindows; Row 'Start with computer' $kStart
$eMine = New-Object Windows.Forms.TextBox; $eMine.Multiline = $true; $eMine.ScrollBars = 'Vertical'; $eMine.Text = $S.MyLines; Row 'My own lines (one per line)' $eMine 70
# As tall as its rows, or as the screen lets it be (a small laptop scrolls); before, the last rows were below the window's edge.
$room = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea.Height - 60; $full = $y + 14
$form.ClientSize = New-Object Drawing.Size($(if ($full -gt $room) { 582 } else { 560 }), [Math]::Min($full, $room))
$bSound.Add_Click({ $d = New-Object Windows.Forms.OpenFileDialog; $d.Filter = 'Sound (*.mp3;*.wav;*.wma;*.m4a)|*.mp3;*.wav;*.wma;*.m4a'; if ($d.ShowDialog() -eq 'OK') { $S.Sound = $d.FileName; $bSound.Text = [IO.Path]::GetFileName($d.FileName) } })
function Collect {
  $S.Theme = Picked $cTheme; $S.Language = Picked $cLang; $S.Position = Picked $cPos; $S.Font = Picked $cFont
  $S.Size = $nSize.Value; $S.Colour = Picked $cCol; $S.Opacity = $tOp.Value; $S.Gap = $tGap.Value; $S.Hold = $tHold.Value; $S.Fade = $tFade.Value
  $S.Panel = Picked $cPanel; $S.Voice = $kVoice.Checked; $S.VoiceVolume = $tVV.Value; $S.SoundVolume = $tSV.Value; $S.StartWithWindows = $kStart.Checked; $S.MyLines = $eMine.Text
  $S.Opacity = Clamp $S.Opacity $limits.MinOpacity $limits.MaxOpacity; $S.Hold = Clamp $S.Hold $limits.MinHold 60; $S.Fade = Clamp $S.Fade $limits.MinFade 6; $S.Gap = Clamp $S.Gap $limits.MinGap 600
  Save-Settings $S; Set-Startup ([bool]$S.StartWithWindows)
}
$toggle = {
  if ($script:state -eq 'stopped') {
    Collect
    if ($S.Theme -eq 'mine' -and -not (@(($S.MyLines -split "`r?`n") | Where-Object { $_.Trim() -and -not (Looks-Gurbani $_) }).Count)) { [void][Windows.Forms.MessageBox]::Show('Write at least one line of your own, or choose another theme. Lines with Gurbani marks are not used (Simran is the place for Naam).'); return }
    Start-Play; if ($script:state -ne 'stopped') { $btn.Text = 'Stop'; $btn.BackColor = [Drawing.Color]::FromArgb(150, 60, 50) }
  } else { Stop-Play; $btn.Text = 'Start'; $btn.BackColor = [Drawing.Color]::FromArgb(18, 48, 63) }
}
$btn.Add_Click($toggle)
# Kept the moment it is ticked or unticked, not only at the next Start.
$kStart.Add_CheckedChanged({ Collect })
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
[void][Windows.Forms.Application]::Run($form)
