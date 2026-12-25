---
title: "Kubernetes vs. OpenShift: What Red Hat Adds"
description: "Kubernetes and Red Hat OpenShift compared: what is included, security defaults, operations, portability and cost."
date: 2024-10-02
lastmod: 2026-12-25
tags: [Kubernetes, OpenShift]
aliases:
  - /posts/kubernetes-vs.-openshift---a-comprehensive-comparison-of-10-critical-aspects/
---

OpenShift is Kubernetes with many decisions already made. Red Hat adds a web console, a registry, monitoring, stricter security defaults and support. With plain Kubernetes you choose and operate those parts yourself.

## Comparison

| | Kubernetes | OpenShift |
| --- | --- | --- |
| What you get | The orchestrator | Kubernetes plus an integrated platform |
| Command line | `kubectl` | `oc`, which also accepts `kubectl` commands |
| Web console | Optional add-on | Included |
| Ingress | You install a controller | Router and `Route` objects included |
| Image registry | You provide one | Included |
| CI/CD | You choose | Pipelines (Tekton) and GitOps (Argo CD) as operators |
| Monitoring | You install it | Prometheus-based stack included |
| Pod security | Permissive until you configure it | Restrictive by default |
| Node operating system | Most Linux distributions | Red Hat Enterprise Linux CoreOS for the control plane |
| Upgrades | You coordinate each component | The platform upgrades as one unit |
| Support and cost | Community, or a vendor you pick | Red Hat subscription |

Both use the same scheduler, autoscaling, service discovery and self-healing, because the core is the same software.

## The difference you notice first: security defaults

Many images from Docker Hub start on Kubernetes and fail on OpenShift. By default OpenShift runs containers with a random, non-root user ID and blocks privileged settings through security context constraints.

An image that expects root, writes to its own system folders or listens on port 80 has to be adapted. That is irritating in the first week and useful afterwards. You can enforce similar rules on plain Kubernetes with Pod Security Admission, but you have to switch them on.

## Operations

On Kubernetes you assemble networking, ingress, storage, monitoring, logging and access. You can pick the best tool for each job, and you also own every upgrade and every incompatibility between them.

On OpenShift those parts are tested together and upgraded together. You accept Red Hat's choices, and moving away from them is harder. The platform components also need noticeably more CPU and memory than a minimal Kubernetes cluster.

## Portability

Standard objects such as Deployments and Services work on both. `Route`, `BuildConfig` and other OpenShift objects do not. If you may leave OpenShift one day, use Ingress or Gateway API and build images in a separate pipeline.

## Which one to use

Choose **Kubernetes** when you have people who can run a platform, when you use a managed service such as GKE, EKS or AKS, or when you need specific components.

Choose **OpenShift** when you run on your own infrastructure, need vendor support or have strict compliance rules, and the subscription costs less than the engineers you would otherwise need.

To try OpenShift without a subscription, look at **OKD**, the community distribution it is related to.

## Conclusion

The question is who integrates the platform: your team or Red Hat. Compare the subscription with the engineering time, and test one real application on both. The security defaults will tell you quickly how much work a move would be.

### References

- [Kubernetes documentation](https://kubernetes.io/docs/)
- [OpenShift documentation](https://docs.openshift.com/)
- [OKD](https://okd.io/)
