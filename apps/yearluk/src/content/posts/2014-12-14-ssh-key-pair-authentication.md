---
author: admin
origin: wordpress
pubDatetime: 2014-12-14T13:20:54Z
modDatetime: 2021-09-21T02:22:00Z
canonicalURL: ssh-key-pair-authentication
title: SSH key pair authentication
description: "Personal notes for generating a 4096-bit RSA SSH key and adding its public key to a remote host's authorized_keys file."
wordpress_id: 1391
tags:
- SSH
- sysadmin
- Linux
- OS-X
- technology
---

Well, flummery. It's been a while since I had to do this, so here, future self, some awesome notes...

### LOCAL

```bash
$ ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa_4096
$ scp -P 2222 192.168.0.108:/home/yearluk/.ssh/yearluk.ehecatl.pub
```

### SSH to REMOTE...

```bash
$ cat ~/.ssh/yearluk.ehecatl.pub >> authorized_keys
```
