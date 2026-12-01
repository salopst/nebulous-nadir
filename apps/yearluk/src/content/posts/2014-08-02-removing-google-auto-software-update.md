---
author: admin
origin: wordpress
pubDatetime: 2014-08-02T17:45:01Z
modDatetime: 2021-09-21T02:22:00Z
canonicalURL: removing-google-auto-software-update
title: Removing Google auto-software-update
description: "The macOS command for uninstalling Google Software Update using its bundled ksinstall utility."
wordpress_id: 1012
Categories:
- Uncategorized
tags:
- nogoogle
- sysadmin
---

Not really that insidious ([googles-secret-update-software)](http://applehelpwriter.com/2014/07/13/how-to-remove-googles-secret-update-software-from-your-mac/), IMHO, but, just in case:

```/Library/Google/GoogleSoftwareUpdate/GoogleSoftwareUpdate.bundle/Contents/Resources/GoogleSoftwareUpdateAgent.app/Contents/Resources/ksinstall –nuke```
