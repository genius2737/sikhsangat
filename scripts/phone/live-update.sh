#!/bin/sh
# Run by .github/workflows/live-update.yml: the live APK is installed, left open, closed and opened again; each time Settings, About is read.
P=com.sangatsaathi.app
about() { adb shell am start -W -a android.intent.action.VIEW -d 'sangatsaathi://settings?page=about' $P >/dev/null; sleep 6; adb shell 'rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml >/dev/null 2>&1; cat /sdcard/u.xml' | grep -oE '(text|content-desc)="[^"]+"' | sort -u | grep -iE 'version|updated|newer|Use it|responding|stopped' | sed "s/^/   $1: /"; }
kept() { adb shell "ls -la /data/data/$P/files/.expo-internal | wc -l; du -sh /data/data/$P/files/.expo-internal" | tr '\n' ' '; echo; }
logs() { adb logcat -d | grep -iE 'dev.expo.updates|expo-updates|ExpoUpdates|AndroidRuntime|FATAL' | cut -c1-420 | tail -${1:-25}; }
adb root; sleep 4; adb install -g live.apk
adb logcat -c; adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
for i in 1 2 3 4 5 6; do sleep 30; echo "-- open for $((i*30)) s"; kept; done
echo "== first opening"; about first; logs
adb shell am force-stop $P; sleep 3; adb logcat -c
adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 25
echo "== second opening"; about second; kept; logs
adb shell am force-stop $P; sleep 3; adb logcat -c
adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 25
echo "== third opening"; about third; kept; logs
