---
title: "5 Scalable Deployment Options for Microservices: Choose the Right Approach"
description: "Five ways to run microservices, from processes on one machine to Kubernetes and serverless: what each one costs you, and how to choose."
date: 2023-06-23
lastmod: 2026-12-25
tags: [Architecture, Containers, Microservices]
aliases:
  - /posts/5-scalable-deployment-options-for-microservices---choose-the-right-approach/
---

There are five common ways to run microservices: plain processes on one machine, processes on several machines, containers, an orchestrator such as Kubernetes, and serverless functions. Each step adds capability and also adds something you have to operate. The aim is to stop at the step that solves the problem you have.

## The five options at a glance

| Option | Scales by | You operate | Good fit |
| --- | --- | --- | --- |
| One machine, many processes | A bigger machine | One server | Prototypes, internal tools |
| Many machines, many processes | Adding servers | Servers, deploy scripts, a load balancer | A few stable services |
| Containers | Adding containers or hosts | Images, a registry, hosts | Small teams that want repeatable releases |
| Orchestrator | Adding replicas and nodes | The cluster, or a managed one | Many services, frequent releases |
| Serverless functions | Automatically, per request | Code and configuration | Event-driven or irregular traffic |

## Option 1: one machine, multiple processes
Every service runs as a process on the same server, usually under systemd. There is no network between hosts to debug, logs are in one place, and the cost is fixed.

The limits are just as clear. The machine is a single point of failure, services compete for the same CPU and memory, and a deployment that goes wrong can affect everything on the host. If you stay here, use systemd's `MemoryMax` and `CPUQuota` so that one service cannot starve the others.

## Option 2: multiple machines
Spreading the services over several machines removes the single point of failure and allows horizontal scaling. It also creates new work: a load balancer in front, a way for services to find each other, central logs and metrics, and a deployment process that updates servers one at a time.

Configuration management such as Ansible is close to mandatory here. Without it the servers drift apart, and "it works on server 2" becomes a regular sentence.

## Option 3: containers
A container image packages the service with its dependencies, so the thing you tested is the thing you run. Containers also give you resource limits, fast start-up and simple rollback to the previous image tag.

You can run them on your own hosts with Docker Compose, or on a managed service such as AWS Fargate or Google Cloud Run, where the provider runs the hosts. The managed route costs more per unit of compute and ties you to the provider's networking and limits, but it removes a lot of maintenance.

Plain containers on a few hosts leave some gaps: nothing moves a container to another host when its host dies, and scaling is manual.

## Option 4: an orchestrator
An orchestrator closes those gaps. You declare the state you want, and it keeps the system there: it restarts failed containers, moves them off broken nodes, rolls out new versions gradually and scales on load. Kubernetes is the usual choice; Nomad is a smaller alternative.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 3
  selector:
    matchLabels: { app: orders }
  template:
    metadata:
      labels: { app: orders }
    spec:
      containers:
        - name: orders
          image: registry.example.com/orders:1.8.2
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /healthz, port: 8080 }
```

The price is complexity. Networking, storage, access control, upgrades and monitoring of the cluster all need someone who understands them. A managed control plane (GKE, EKS, AKS) removes part of that work, not all of it.

## Option 5: serverless functions
With AWS Lambda or Google Cloud Functions you deploy code and the platform runs it on demand. Scaling is automatic and idle time is free, which suits webhooks, scheduled jobs and traffic that comes in bursts.

Watch for cold starts, limits on run time and memory, and database connections: a thousand parallel functions can open a thousand connections. Under steady high traffic, functions often cost more than containers.

## How to choose
Work through these questions in order:

1. **Can you afford downtime when one machine fails?** If yes, option 1 may be enough.
2. **Do releases break because environments differ?** Containers solve that, even without an orchestrator.
3. **How many services do you have, and how often do you release them?** With a handful of services released monthly, an orchestrator is hard to justify. With dozens released daily, it pays for itself.
4. **Is the traffic irregular or event-driven?** Consider functions for those parts.
5. **Who will operate it at 3 a.m.?** Do not pick a platform that nobody on the team can debug.

## Conclusion
The options are not exclusive. A common mix is an orchestrator for the core services, functions for occasional jobs, and a database on virtual machines or bare metal. Start with the simplest option that meets your availability needs, package the services as containers early, and move up when a concrete problem asks for it.

### References
- [Semaphore: 5 options for deploying microservices](https://semaphoreci.com/blog/deploy-microservices)
- [Kubernetes documentation: Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
