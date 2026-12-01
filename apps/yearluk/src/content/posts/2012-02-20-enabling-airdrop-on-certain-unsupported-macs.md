---
title: Enabling AirDrop on (certain) unsupported Macs
description: "Terminal commands that enabled AirDrop on an early 2008 MacBook Pro by browsing all network interfaces and restarting Finder."
author: salopst
pubDatetime: 2012-02-20T12:18:04Z
modDatetime: 2012-02-20T12:18:04
canonicalURL: enabling-airdrop-on-certain-unsupported-macs
tags:
- Apple
- MacOS X
- technology
---

# Macs that support AirDrop (must have MacOS X Lion):

- MacBook Pro (Late 2008 or newer)*  
- MacBook Air (Late 2010 or newer)
- MacBook (Late 2008 or newer)*
- iMac (Early 2009 or newer)
- Mac Mini (Mid 2010 or newer)
- Mac Pro (Early 2009 with AirPort Extreme card, or Mid 2010)
- * The MacBook Pro (17-Inch Late 2008) and the white MacBook (Late 2008) do not support AirDrop.

-----
-----
-----

My early 2008 Macbook pro does not but....

```bash
defaults write com.apple.NetworkBrowser BrowseAllInterfaces 1
killall Finder && open /System/Library/CoreServices/Finder.app
```

and:

Airdrop_early_2008_mbp

## 💥 Boomshaka!
