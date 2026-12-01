---
author: admin
origin: wordpress
pubDatetime: 2018-10-06T16:17:00Z
canonicalURL: audacity-is-already-running-ps-ef-grep-aud-says-nada
title: "`Audacity is already running... ps -ef | grep aud` says nada"
description: "Fixing Audacity’s misleading already-running error on macOS by removing a stale lock file after a system hang."
wordpress_id: 1459
tags:
- apps
- audacity
- media
- technology
- Apple
---

Machine crashed-- well, hung-- after [insert reason]. Age?
PS showed nothing, neither did "Activity Monitor", and my googlefu must have been for **/ʃaɪt/**, since I found nothing there either.

After some digging around the usual directories... a lock file. Kill that, and we're back in business.

![audacity-the-second-running](../images/2018-10-06-audacity-the-second-running.png)
