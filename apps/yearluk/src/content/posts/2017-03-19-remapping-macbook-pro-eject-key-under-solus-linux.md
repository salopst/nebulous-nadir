---
author: admin
origin: wordpress
pubDatetime: 2017-03-19T12:35:43Z
canonicalURL: remapping-macbook-pro-eject-key-under-solus-linux
title: Remapping Macbook Pro eject key under Solus linux
description: "Remap the MacBook Pro eject key to BackSpace in Solus with Xmodmap, xev and a startup entry."
wordpress_id: 1296
tags:
- Linux
- os-x
- Solus
- technology
- Apple
---

### Disable "Eject" in keyboard settings. It is the first entry under "Sound and Media"
### create a file, **~/.Xmodmap**, adding the line:

`keycode 151 = BackSpace`

### run 
```bash
xmodmap ~/.Xmodmap
```

### add that to wherever your startup scripts are for persistence

The keycode mappings I got from **xev**, kind of like "keyboard viewer" in OS X. Its available in the Solus repo:

```bash
sudo eopkg install xev
```
