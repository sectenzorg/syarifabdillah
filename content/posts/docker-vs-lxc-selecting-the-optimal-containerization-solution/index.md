---
title: "Docker vs. LXC: Application or System Containers"
description: "Docker packages one application, LXC runs a small Linux system. How they differ in isolation, upkeep and use."
date: 2024-10-01
lastmod: 2026-12-25
tags: [Containers, Docker, LXC]
aliases:
  - /posts/docker-vs.-lxc---selecting-the-optimal-containerization-solution/
---

Docker and LXC use the same Linux kernel features, namespaces and cgroups, but for different purposes. Docker packages one application. LXC gives you something that behaves like a small Linux server. Most of the other differences follow from that.

## Comparison

| | Docker | LXC |
| --- | --- | --- |
| Unit | One application, usually one process | A full Linux user space with init and services |
| Changes | Build a new image, replace the container | Log in and update it like a server |
| Start-up | Process start, often under a second | Boots an init system, usually a few seconds |
| Memory | Only what the application needs | Application plus system services |
| Images | Docker Hub and other registries | Distribution images, far fewer to choose from |
| Tools | Docker CLI, Compose, Docker Desktop | `lxc-*` commands, Incus, Proxmox VE |
| Runs on | Linux; macOS and Windows through a VM | Linux only |

## Docker: ship an application

A Docker image contains the application and its dependencies, built from a Dockerfile that can live in Git. The image you tested is the image you run, and an update means replacing the container.

```bash
docker run -d --name web -p 8080:80 nginx:1.27
```

This works well for CI/CD, for microservices, and for anything that will later run on Kubernetes. It works less well for software that expects a complete system with cron, syslog and several services side by side.

## LXC: run a small system

An LXC container starts an init system and looks like a normal host: you can open a shell, install packages and run several services.

```bash
lxc-create -n legacy01 -t download -- -d debian -r bookworm -a amd64
lxc-start -n legacy01
lxc-attach -n legacy01
```

This suits older applications that assume a full operating system, lab environments, and cases where a virtual machine would be heavier than necessary. The price is that you maintain each container like a server: patches, users, configuration. Networking and storage also need more manual work than with Docker.

## Isolation and security

Both share the host kernel, so a kernel vulnerability affects every container on the host.

The defaults differ. In a standard Docker installation, root in the container is root on the host unless you enable rootless mode or user namespace remapping. LXC supports unprivileged containers, where root inside maps to an ordinary user outside. That limits the damage if someone escapes. Both can be restricted further with AppArmor, SELinux and seccomp.

If a workload needs its own kernel, use a virtual machine or a VM-based runtime such as Kata Containers.

## Which one to use

- **You build and release your own application:** Docker.
- **You need a ready-made database, proxy or tool:** Docker, because the image probably exists.
- **An old application expects a whole server:** LXC.
- **You run Proxmox VE and want something lighter than a VM:** LXC, which is built in.

They can also be used together. An LXC host for infrastructure services and Docker for applications is a common setup in small environments.

## Conclusion

Ask what you want to manage. If it is an application, use Docker. If it is a small Linux system, use LXC. Speed is rarely the deciding factor, since both run on the host kernel with very little overhead.

### References

- [Docker documentation](https://docs.docker.com/)
- [LXC documentation](https://linuxcontainers.org/lxc/introduction/)
