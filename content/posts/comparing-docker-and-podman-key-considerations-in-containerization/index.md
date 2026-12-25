---
title: "Docker vs. Podman: What Changes Without the Daemon"
description: "Docker and Podman compared: the daemon, rootless containers, Kubernetes YAML, and what to check before you switch."
date: 2024-10-01
lastmod: 2026-12-25
tags: [Containers, Docker, Podman]
aliases:
  - /posts/comparing-docker-and-podman---key-considerations-in-containerization/
---

Docker and Podman build and run the same OCI images, and most commands are identical. The main difference is behind the command line: Docker sends every request to a background service, while Podman starts containers directly.

## Comparison

| | Docker | Podman |
| --- | --- | --- |
| Architecture | Client and daemon (`dockerd`) | No daemon |
| Rootless | Supported, needs extra setup | The normal way to run it as a regular user |
| Images | OCI, any registry | OCI, any registry, Docker Hub included |
| Multi-container | Docker Compose | `podman compose`, pods, Kubernetes YAML |
| Start at boot | Restart policies, handled by the daemon | systemd units (Quadlet) |
| Cluster mode | Docker Swarm | None |
| Desktop | Docker Desktop, paid for larger companies | Podman Desktop, free |

## What the daemon changes

With Docker, `dockerd` owns the containers. It is one place to configure and one API that nearly every tool supports. It is also a privileged service: anyone who can use the Docker socket effectively has root on the host, so treat membership of the `docker` group accordingly.

Podman has no such service. Containers are child processes of the user who started them, and there is no central service that has to be running. Without a daemon, something else has to restart containers after a reboot, and that is systemd.

In daily use the difference in speed and memory is small. Do not choose on that basis without measuring your own workload.

## Rootless containers

Podman runs without root by default when a regular user starts it. Root inside the container maps to that user on the host, which limits what an escaped process can reach. Docker has a rootless mode too, but it has to be set up separately.

Rootless has some limits in both tools. Ports below 1024 need a system setting, and files in mounted folders can show unexpected owners because user IDs are remapped.

## Working with Kubernetes

Podman can group containers into pods, export them as Kubernetes YAML and run that YAML locally:

```bash
podman kube generate my-pod > my-pod.yaml
podman kube play my-pod.yaml
```

This is handy for small tests, but it is not a cluster. Images built with either tool run on Kubernetes without changes.

## Switching from Docker to Podman

Many commands work after `alias docker=podman`. Check these before you move a team:

- **Compose files** that use less common options.
- **Tools that expect the Docker socket**, such as some CI runners and test libraries. Podman offers a compatible socket, but it has to be enabled.
- **Short image names.** Write `docker.io/library/nginx`, because Podman may ask which registry you mean.

## Which one to use

**Docker** is the easier choice when the team already uses it, when tools depend on its API, or when you want the most examples and answers online.

**Podman** fits servers where a privileged daemon is not acceptable, Red Hat based systems where it is already included, and services you want to manage through systemd.

## Conclusion

Since the images are the same, this decision is easy to reverse. Keep Docker where it works, and look at Podman first where rootless operation or systemd integration matters.

### References

- [Docker documentation](https://docs.docker.com/)
- [Podman documentation](https://podman.io/docs)
