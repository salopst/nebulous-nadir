---
author: admin
origin: wordpress
pubDatetime: 2019-01-06T05:57:12Z
canonicalURL: us-keyboard-uk-settings-aka-wheres-my-pipe
title: 'US Keyboard, UK settings: AKA where''s my pipe?'
description: "Reconfiguring Debian’s keyboard settings so a US keyboard produces the expected pipe character instead of UK layout mappings."
wordpress_id: 1474
tags:
- Debian
- keyboard
- settings
- Linux
- technology
---

`SSH`ed into a local Debian 9 server with a USB-attached US ANSI keyboard only to find the settings geared-up for a UK ISO keyboard. Not a biggie except for the location of the "|" ... pretty important as chars go 😋

So...


```bash
sudo install console-common
sudo dpkg-reconfigure keyboard-configuration
```

Follow all the things

```bash 
sudo service keyboard-setup restart
```

💰💰 PROFIT!!
