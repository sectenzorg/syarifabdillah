---
title: "Proxmox VE vs. XCP-ng: 5 Differences That Matter"
description: "Proxmox VE and XCP-ng compared: containers, management, storage, backup and GPU support, and which one fits which setup."
date: 2024-10-01
lastmod: 2026-12-25
tags: [Infrastructure, Virtualization]
aliases:
  - /posts/5-key-differences-between-proxmox-ve-and-xcp-ng---a-detailed-comparison/
---

Proxmox VE and XCP-ng are both open-source platforms for running virtual machines on your own servers. Proxmox VE is based on KVM and Debian, XCP-ng on the Xen hypervisor. In practice, the choice is mostly about containers, storage, backup and how you want to manage the hosts.

## Comparison

| | Proxmox VE | XCP-ng |
| --- | --- | --- |
| Hypervisor | KVM | Xen |
| Containers | LXC, built in | None, run them inside a VM |
| Management | Web interface on every host | Xen Orchestra, installed separately |
| High availability | Yes | Yes |
| Live migration | Yes | Yes |
| Storage | ZFS, Ceph, LVM, NFS, iSCSI | Local, NFS, iSCSI and others |
| Backup | Built in, plus Proxmox Backup Server | Through Xen Orchestra |
| Automation | REST API | API, usually through Xen Orchestra |
| Background | Debian with its own packages | Fork of Citrix XenServer |

## 1. Virtual machines only, or containers too

Proxmox VE manages virtual machines and LXC containers in the same interface. For small Linux services, a container saves the memory of a complete guest system. XCP-ng runs virtual machines only.

## 2. How you manage it

Every Proxmox VE host serves its own web interface over HTTPS on port 8006, and any node can manage the whole cluster. There is nothing else to install.

XCP-ng is managed through Xen Orchestra, which normally runs as a virtual machine. One Xen Orchestra can manage many separate pools, which is practical with several sites. It is one more component to install, update and back up.

## 3. Storage

Proxmox VE includes ZFS and can run Ceph on the same hosts, so three servers with local disks can provide replicated storage. XCP-ng is more often used with existing shared storage over NFS or iSCSI.

On both, use SSDs for virtual machines. Hard disks are fine for backups and archives, but many machines sharing a few of them will feel slow.

## 4. Backup

Proxmox VE has scheduled backups built in. Proxmox Backup Server adds incremental, deduplicated backups. On XCP-ng, Xen Orchestra handles backups, including incremental ones and replication to another host.

Whichever you use, keep a copy outside the cluster and restore one regularly.

## 5. GPU support

Both can pass a whole GPU through to one virtual machine. XCP-ng does not support NVIDIA vGPU, which splits one card between several machines. If you need that for machine learning or virtual desktops, check the current documentation of both before you buy hardware.

## Requirements

Both need a 64-bit CPU with virtualization extensions (Intel VT-x or AMD-V) enabled in the firmware. The official minimum values are low, and enough only to start the installer. For a useful lab, plan at least 16 GB of memory and an SSD. ZFS and Ceph need additional memory.

## Which one to use

**Proxmox VE** suits a single server or a small cluster, a mix of VMs and containers, and anyone who wants storage and backup included.

**XCP-ng** suits teams that come from XenServer, already have shared storage, or manage several pools from one place.

## Conclusion

Install both on a spare machine and do the same three things: create a VM, back it up and restore it. An afternoon of that will tell you more than a feature list.

### References

- [Proxmox VE documentation](https://pve.proxmox.com/wiki/Main_Page)
- [XCP-ng documentation](https://docs.xcp-ng.org/)
- [Xen Orchestra](https://xen-orchestra.com/)
