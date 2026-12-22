mkdir -p cap; adb install Futari.apk
s() { adb exec-out screencap -p > cap/$1.png; }
sleep 45; adb logcat -c
adb shell am start -n com.jjpineltorrea.futari/.MainActivity
sleep 25; s 1; adb shell input tap 540 1150; sleep 2; s 2; sleep 12; s 3
for i in 1 2 3; do adb shell input tap 540 2100; sleep 3; done; s 4
adb logcat -d | grep -E "ANR|Reason|AndroidRuntime|Capacitor/Console|Choreographer" | tail -60 > cap/log.txt
adb shell cat /proc/loadavg >> cap/log.txt
exit 0
