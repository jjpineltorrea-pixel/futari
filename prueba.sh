mkdir -p cap; adb install Futari.apk
s() { adb exec-out screencap -p > cap/$1.png; }
adb logcat -c
adb shell am start -n com.jjpineltorrea.futari/.MainActivity
sleep 14; s 1; adb shell input tap 540 1150; sleep 2; s 2; sleep 7; s 3
for i in 1 2 3; do adb shell input tap 540 2180; sleep 2; done; s 4
adb logcat -d | grep -E "Capacitor|chromium|AndroidRuntime" | tail -80 > cap/log.txt
exit 0
