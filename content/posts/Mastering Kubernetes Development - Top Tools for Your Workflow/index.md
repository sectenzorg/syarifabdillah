---
title: 'Mastering Kubernetes Development: Top Tools for Your Workflow'
description: "Tools for the inner development loop on Kubernetes: Skaffold, Tilt, Telepresence, Okteto, Docker Compose and Garden."
date: 2024-05-19
lastmod: 2026-12-22
slug: mastering-kubernetes-development-top-tools-for-your-workflow
aliases:
    - /posts/mastering-kubernetes-development---top-tools-for-your-workflow/
weight: 22
tags:
    - Kubernetes
    - Development Tools
    - CI/CD
---

> Specification: Kubernetes, Development Tools

![kubernetes-development](./images/kubernetes.png)

## Introduction:
Kubernetes is the standard platform for running containerized applications, but the edit-build-deploy loop against a cluster is slow if you do it by hand. This post looks at six tools that shorten that loop, with their features, benefits, and limitations, to help you pick the right ones for your workflow.

&nbsp;
### Skaffold
**Skaffold** automates the development workflow for Kubernetes applications. It supports continuous development by automating image builds, deployments, and monitoring changes in the source code.

**Configuration Example:**
```yaml
apiVersion: skaffold/v2beta15
kind: Config

build:
  artifacts:
    - image: my-app
      context: ./app
      docker:
        dockerfile: Dockerfile

deploy:
  kubectl:
    manifests:
      - k8s/deployment.yaml
      - k8s/service.yaml
```

**Benefits:**
- Modular architecture that plugs in other tools.
- Supports multiple build tools.
- Google’s Cloud Code plugin for local and remote development from the IDE.
- Maintains distinct configurations for different environments using profiles.

**Limitations:**
- Handling numerous resource-intensive microservices locally can be challenging.
- Mocking certain services might deviate from actual production behavior.

&nbsp;
### Tilt
**Tilt** uses a configuration file (Tiltfile) that defines how your application should be built, deployed, and managed during development.

**Configuration Example:**
```python
docker_build(
    './app',
    dockerfile='Dockerfile',
    image='my-app'
)

k8s_yaml('k8s/deployment.yaml')
k8s_yaml('k8s/service.yaml')
```

**Benefits:**
- A UI for monitoring service health, build progress, and logs.
- A web UI that shows all running services at a glance.

**Limitations:**
- Requires additional learning, especially for those unfamiliar with Starlark.
- Tiltfile’s language might lack flexibility compared to YAML.

&nbsp;
### Telepresence
**Telepresence** allows you to run a single service locally while connecting it to a remote Kubernetes cluster, eliminating the need for continuous publishing and deployment of new artifacts.

**Usage Example:**
1. Connect your local development environment to the remote cluster:
   ```bash
   telepresence connect
   ```
2. Intercept traffic to a local service:
   ```bash
   telepresence intercept order-service --port 8080
   ```

**Benefits:**
- Remote development with little local resource usage.
- Well suited to distributed systems and microservices architectures.

**Limitations:**
- Relies on the availability and connectivity of the remote Kubernetes cluster.
- May require extra setup in environments with strict network or firewall restrictions.

&nbsp;
### Okteto
**Okteto** shifts the inner development loop to the cluster, defining the development environment in a `okteto.yaml` manifest file.

**Configuration Example:**
```yaml
environment:
  name: my-dev-env
  namespace: my-namespace
  image: my-app:latest

sync:
  - local_path: ./app
    remote_path: /app

port_forwarding:
  - service: my-app
    local_port: 8080
    remote_port: 80
```

**Benefits:**
- Automatic file synchronization between local and remote Kubernetes clusters.
- Fast hot code reload and bi-directional port forwarding.

**Limitations:**
- Heavy reliance on a remote Kubernetes cluster can disrupt the development workflow if there are connectivity issues.
- Increased resource consumption and potential cost implications.

&nbsp;
### Docker Compose
**Docker Compose** is widely used for defining and running multi-container applications. With Docker's Kubernetes integration, Compose files can deploy applications to a Kubernetes cluster.

**Configuration Example:**
```yaml
version: '3'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    volumes:
      - ./src/main/resources:/app/config
```

**Benefits:**
- Makes multi-service development environments easy to set up.
- Follows the KISS principle, so developers new to container orchestration can pick it up quickly.

**Limitations:**
- Differences between Docker Compose setups and actual Kubernetes environments can complicate debugging.
- Primarily suited for single-host applications, making it less ideal for production Kubernetes clusters.

&nbsp;
### Garden
**Garden** provides a reproducible local development environment for Kubernetes. It works with popular IDEs and includes hot reloading and service discovery.

**Configuration Example:**
```yaml
services:
  web:
    build: .
    ports:
      - target: 3000
        published: 3000
        protocol: tcp
```

**Benefits:**
- Speeds up setting up cloud-native development environments.
- Simplifies Kubernetes configuration and deployment tasks.

**Limitations:**
- More complex setup and a steeper learning curve than the other tools.
- Some features are commercial, requiring payment for full access.

&nbsp;
## Conclusion:
Each tool fits a different way of working. Skaffold and Tilt automate the build-deploy loop for iterative development. Telepresence and Okteto let you develop against a remote cluster. Docker Compose is the familiar option for multi-container applications, and Garden covers the whole development environment at the cost of a steeper setup. Pick based on whether your services run locally or in a remote cluster and how much setup your team is willing to take on.

#### References:
- semaphore: [Simplifying Kubernetes Development: Your Go-To Tools Guide](https://semaphoreci.com/blog/kubernetes-development-tools)