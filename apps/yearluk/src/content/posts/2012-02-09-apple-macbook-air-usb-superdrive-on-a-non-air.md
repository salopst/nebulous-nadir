---
title: Apple Macbook Air USB "superdrive" on a non-Air
description: "A one-line macOS boot configuration change lets a MacBook Pro use an external USB SuperDrive intended for the MacBook Air."
author: salopst
pubDatetime: 2012-02-09T08:35:01Z
modDatetime: 2021-08-31T06:23:00Z
canonicalURL: apple-macbook-air-usb-superdrive-on-a-non-air
wordpress_id: 126
tags:
- Apple
- hardware
- Mac
- MacOS X
- technology
---


So I borrowed a mate's external USB superdrive in order to get some
old files off of archived CDs, and the internal optical drive in my
April '08 MacBook Pro has long since shit the bed. Requirements for the
drive suggest that an Air is required (Apple website, original
packaging and a call to an Apple store), and sure enough when plugged
into the MBP running Lion (10.7.2)... no dice.

I've been toying with geting some sort of Apple
certification/credential, so I've a not unreasonable collection of old
(and new tech docs from them). Reading through that I came to the
following:

as root, edit:
`/Library/Preferences/SystemConfiguration/com.apple.Boot.plist`

after:

`<key>Kernel Flag</key>` 

add entry:

`<string>mbasd=1</string>`

Recycle the machine, and...
#### 💥 bingo!