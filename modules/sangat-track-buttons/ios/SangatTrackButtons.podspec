Pod::Spec.new do |s|
  s.name           = 'SangatTrackButtons'
  s.version        = '1.0.0'
  s.summary        = 'Next and Previous on the lock screen and headsets for the app\'s own list'
  s.description    = 'Local Expo module of Sangat Saathi. See docs/LOCK-SCREEN.md.'
  s.license        = 'UNLICENSED'
  s.author         = 'Sangat Saathi'
  s.homepage       = 'https://github.com/genius2737/sikhsangat'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'MediaPlayer'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = '**/*.{h,m,swift}'
end
