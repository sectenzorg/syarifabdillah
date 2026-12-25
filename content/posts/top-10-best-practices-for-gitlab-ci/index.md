---
title: "Top 10 Best Practices for GitLab CI"
description: "Ten GitLab CI practices: versioned public images, mono-repos, local YAML, raw script commands, workflow rules, YAML anchors, artifacts, cache and job splitting."
date: 2024-10-02
lastmod: 2026-12-25
tags: [CI/CD, GitLab CI]
---

> GitLab CI has become a standard tool for many developers over the past decade. There is plenty of material about it online, but it is often hard to tell good practices from common pitfalls.

Below are ten practices for writing GitLab CI pipelines, each with the mistake it helps you avoid.

## 1. Use versioned public Docker images
A containerized job in GitLab CI depends heavily on the Docker image it runs in. Many package managers publish well-maintained public Docker images with settings and dependencies already configured. Pin a version and update it regularly instead of using the `latest` tag, which can introduce breaking changes that are hard to debug.

### Why not custom images?
Building custom Docker images looks simple, but it adds work: you need a Docker registry, runners that can authenticate with it, and someone to manage the registry's storage. Custom images also tend to become 'black boxes' that need careful oversight and upgrade planning.

### Install small tools at runtime
Instead of custom images, structure jobs around their main goal and pick an image that matches the toolchain for that goal. Install any extra tools at runtime; if the additions are small, execution time stays low and you avoid maintaining custom images. Configuring runners to use local images also helps you avoid Docker Hub rate limits and speeds up jobs.

## 2. Start new projects in a mono-repo
When starting a new project, developers are often faced with the decision of using either multiple repositories (multi-repo) or a single repository (mono-repo).

| Area | Multi-repo | Mono-repo |
| --- | --- | --- |
| Pipeline setup | Basic knowledge is enough | Needs a deeper understanding of pipelines |
| Merge requests | Several for a single feature | One per feature |
| Versioning | Needs an advanced strategy | No complex strategy needed |
| CI/CD | Limited without sophisticated tooling | Works without advanced tools |
| Cache | Not shared between modules | Shared among modules |

Mono-repos make shared code easier to manage and changes easier to test, which is why more teams are choosing them.

## 3. Keep CI YAML in the project first
Start by writing your CI YAML files in the project itself rather than relying on centralized GitLab templates. Centralized templates bring slow feedback loops and template versioning problems. Move to a central template only when several projects have the same use case.

## 4. Put raw commands in the pipeline
Wrapping commands in scripts keeps local and remote runs consistent, but it hides what is being executed and makes errors harder to find. Put raw commands in the pipeline so the job log shows exactly what ran. Keep the number of commands per job small, and pick Docker images that already contain what the job needs so the scripts stay short.

## 5. Control pipelines with `workflow:rules` and `rules`
To avoid running jobs that are not needed, use the `workflow:rules` keyword to control when a pipeline is triggered, and the `rules` keyword to control individual jobs. Avoid the deprecated `only` and `except` keywords; `rules` covers everything they do.

## 6. Reuse code with `extends`, not YAML anchors
GitLab CI supports job templates to remove code duplication. Use the `extends` and `!reference` keywords for this. Avoid YAML anchors: they make the code harder to read and only work within the current YAML file.

## 7. Know when to use artifacts or cache
Artifacts and cache in GitLab CI serve different purposes:

- **Artifacts**: These are used to pass small files between jobs within the same pipeline.  
- **Cache**: This handles larger files to speed up pipelines.  

Artifacts guarantee that files reach the next job, while cache only speeds up repeated downloads and may not be present. Using one where you need the other makes pipelines slower or less reliable.

## 8. Split jobs, but not too finely
When designing a pipeline, you have to balance one large job against several smaller ones. The trade-offs are:

### One large job
- Faster pipeline execution  
- More challenging to track progress  
- Risk of exceeding the runner’s log limit  
- Less clarity regarding the causes of failure  

### Several smaller jobs
- Easier progress tracking  
- Reduced reliance on custom Docker images  
- Improved understanding of failure reasons  

Split jobs where it helps tracking and debugging, but do not split so finely that the pipeline becomes hard to follow.

## 9. Keep `needs` chains simple
The `needs` keyword in GitLab CI lets a job start as soon as the jobs it depends on finish, so jobs run in parallel instead of waiting for whole stages. This can make pipelines much faster, but avoid long, tangled dependency chains, which make the pipeline unstable. Synchronization jobs help keep complex setups manageable.

## 10. Avoid downstream pipelines
### Child pipelines
Child pipelines run independently from the main pipeline, which makes them harder to manage. The UI is awkward, the parent pipeline has limited control over them, and syncing artifacts between them is complicated. Avoid them when you can.

### Multi-project pipelines
Multi-project pipelines trigger workflows in other projects, but give you limited control and limited access to artifacts. A mono-repo usually removes the need for them.

## Conclusion
In short: use versioned public images, prefer a mono-repo, keep CI YAML local and commands visible, control triggers with `rules`, reuse code with `extends` instead of anchors, use artifacts and cache for what each is meant for, split jobs sensibly, keep `needs` chains simple, and avoid downstream pipelines. If you have other tips, send me an [email](mailto:abdillahsyarip@gmail.com) or a message on [LinkedIn](https://www.linkedin.com/in/syarifabdillah/).

### References
- GitLab CI/CD Documentation: [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)
- Docker Official Documentation: [Docker Documentation](https://docs.docker.com/)
