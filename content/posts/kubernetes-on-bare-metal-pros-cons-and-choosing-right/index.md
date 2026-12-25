---
title: "Kubernetes on Bare Metal: Pros, Cons, and What You Build Yourself"
description: "Kubernetes on physical servers: what you gain, what fails harder, and the load balancing, storage and provisioning you have to supply yourself."
date: 2023-06-17
lastmod: 2026-12-25
tags: [Kubernetes, Infrastructure, Bare Metal]
aliases:
  - /posts/kubernetes-on-bare-metal---pros-cons-and-choosing-right/
---

Most Kubernetes clusters run on virtual machines. Running it directly on physical servers removes the hypervisor layer and gives workloads the whole machine. It also removes several things that a cloud or a virtualization platform did for you. This article covers both sides, and what you have to build yourself.

## What changes without virtual machines
On virtual machines, one physical server hosts several Kubernetes nodes. On bare metal, the server is the node: the operating system runs on the hardware, with the kubelet and a container runtime on top.

| | Virtual machines | Bare metal |
| --- | --- | --- |
| Overhead | Hypervisor and a guest OS per node | None from virtualization |
| New node | Minutes, from a template | Hours or more, longer if you must buy it |
| A failed server | Its VMs restart on another host | The node is gone until it is repaired |
| Node size | Any | Whatever the server has |
| Isolation | Separate kernel per VM | Shared kernel on each server |
| Load balancers and volumes | Often provided by the platform | You install them |

## Reasons to choose it

### Performance
Workloads get direct access to CPU, memory, disk and network. The gain is small for a typical web service, because modern hypervisors are efficient. It is more visible for workloads that are sensitive to latency or do a lot of disk and network work, such as databases, message brokers and packet processing. Measure your own workload before you decide on this basis.

### Direct access to hardware
GPUs, NVMe drives and fast network cards can be used without passthrough configuration. For machine learning and other GPU-heavy work this is often the main reason.

### Cost
There are no hypervisor licenses, and steady workloads on owned hardware can cost less than the same capacity in a cloud. Include power, space, spare parts and the time of the people who run it, or the comparison is not honest.

## Reasons to avoid it

### A failure takes out more
When a server with 100 pods fails, all 100 have to start elsewhere at once, and the remaining nodes need room for them. With only three servers, that means keeping about a third of the capacity free.

### Large servers meet Kubernetes limits
The kubelet allows 110 pods per node by default. A server with 128 cores may reach that limit long before its CPU is busy. The value can be raised, with attention to pod network ranges and kubelet load. Some teams split big servers into virtual machines for this reason alone.

### Provisioning and upgrades are your job
There is no "create VM" button. You need a repeatable way to install the operating system, manage firmware and drivers, and rebuild a node. Without automation, servers slowly become different from each other, and those differences are hard to debug.

## What you have to provide yourself
- **Control plane:** three nodes, so that etcd keeps its quorum when one fails. Put a shared address in front, for example with kube-vip, or HAProxy with Keepalived.
- **Load balancing:** a `Service` of type `LoadBalancer` stays pending until something provides an address. MetalLB is the common answer.
- **Storage:** Rook with Ceph or Longhorn for replicated volumes, local volumes for databases that replicate themselves, or an existing storage system with a CSI driver.
- **Installation:** kubeadm or Kubespray on a general Linux distribution, or an operating system made for Kubernetes such as Talos Linux.
- **Backups:** etcd snapshots and persistent volumes, with a restore that you have tested.

A minimal MetalLB setup for a flat network:

```yaml
apiVersion: metallb.io/v1beta1
kind: IPAddressPool
metadata:
  name: public
  namespace: metallb-system
spec:
  addresses:
    - 192.168.10.200-192.168.10.220
---
apiVersion: metallb.io/v1beta1
kind: L2Advertisement
metadata:
  name: public
  namespace: metallb-system
spec:
  ipAddressPools: [public]
```

In this mode one node answers for each address, and another takes over when it fails. For real distribution across nodes, use BGP with your routers.

## A middle way
You can mix the two. Run the control plane and small services on virtual machines, where they are easy to move and rebuild, and add physical servers as workers for the demanding workloads. Label and taint those nodes, so that only the intended pods land there:

```bash
kubectl label node gpu-01 hardware=gpu
kubectl taint node gpu-01 dedicated=gpu:NoSchedule
```

## When it is the right choice
Bare metal fits when most of these are true:

- the load is steady and predictable;
- you have a measured need for performance or special hardware;
- you own or rent servers for the long term;
- the team can handle hardware, networking and storage as well as Kubernetes.

If the load changes quickly, the team is small, or you only want to run a few services, virtual machines or a managed service will cost less effort.

## Conclusion
Bare metal gives Kubernetes the full hardware and gives you full responsibility for it. The performance benefit is real for some workloads and negligible for many. Measure first, automate the installation before the second server arrives, and consider a mixed cluster before moving everything.

### References
- [Kubernetes documentation: considerations for large clusters](https://kubernetes.io/docs/setup/best-practices/cluster-large/)
- [MetalLB documentation](https://metallb.io/)
- [ITPro Today: pros and cons of Kubernetes on bare metal](https://www.itprotoday.com/hybrid-cloud-and-multicloud/pros-and-cons-kubernetes-bare-metal)
