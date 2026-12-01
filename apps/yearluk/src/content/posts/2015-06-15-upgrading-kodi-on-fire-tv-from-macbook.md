---
author: admin
origin: wordpress
pubDatetime: 2015-06-15T05:42:34Z
modDatetime: 2021-09-21T02:22:00Z
canonicalURL: upgrading-kodi-on-fire-tv-from-macbook
title: Upgrading Kodi on Fire TV from Macbook
description: "Upgrading Kodi on a Fire TV from a MacBook by downloading the APK and installing it over ADB."
wordpress_id: 910
tags:
- media
- homeserver
- technology
- OS-X
---

From: [http://kodi.wiki/view/HOW-TO:Install_Kodi_on_Fire_TV#tab=OS_X](http://kodi.wiki/view/HOW-TO:Install_Kodi_on_Fire_TV#tab=OS_X)

Download APK:
[https://www.apkmirror.com/apk/xbmc-foundation/kodi/kodi-15-0-beta1-android-apk-download/](https://www.apkmirror.com/apk/xbmc-foundation/kodi/kodi-15-0-beta1-android-apk-download/)
(Or from wherever future versions of it happen to be)

```bash
❯ adb kill-server
❯ adb start-server
* daemon not running. starting it now on port 5037 *
* daemon started successfully *
❯ adb connect 192.168.1.203
connected to 192.168.1.203:5555
❯ cd ~/Downloads

❯ adb install kodi-14.2-Helix-armeabi-v7a.apk
1285 KB/s (62638253 bytes in 47.572s)
pkg: /data/local/tmp/kodi-14.2-Helix-armeabi-v7a.apk
```

Success!
