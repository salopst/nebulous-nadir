---
title: "Installing Fedora 36 Beta (GNOME 42) in QEMU/KVM"
author: salopst
pubDatetime: 2022-03-12T09:04:06Z
modDatetime: 2022-03-18T10:17:19Z
canonicalURL: installing-fedora-36-gnome-42-qemu
description: "Quick notes re. VM testing in QEMU..."
origin: hugo
tags:
- VM
- KVM-QEMU
- Fedora
- GNOME
- networking
- technology
- Linux
---

![Fedora 36 Beta and GNOME 42](../images/2022-03-24-fedora-36-beta.png)

Since we already have Fedoa 35 installed in a KVM let's just build off of this... superquick instructions here: [https://stephen.yearl.us/moving-from-virtualbox-to-qemu-kvm/](https://stephen.yearl.us/moving-from-virtualbox-to-qemu-kvm/#quickemu)

We can simply

```bash
sudo dnf update
sudo dnf upgrade --refresh
sudo dnf autoremove
sudo dnf install dnf-plugin-system-upgrade -y
sudo dnf system-upgrade download --releasever=36 --allowerasing
sudo dnf distro-sync
dnf system-upgrade reboot
dnf system-upgrade clean
```

## 🎲🎲 Dice
