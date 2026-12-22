---
title: 'Top 10 Best Practices for GitLab CI'
description: "Ten GitLab CI practices: versioned public images, mono-repos, local YAML, raw script commands, workflow rules, YAML anchors, artifacts, cache and job splitting."
date: '2024-10-02'
lastmod: 2026-12-22
weight: 27
tags:
    - GitLab CI
---
> GitLab CI has become a standard tool for many developers over the past decade. There is plenty of material about it online, but it is often hard to tell good practices from common pitfalls.

![GitLab CI](./images/gitlab-ci.png)

## Introduction
Below are ten practices for writing GitLab CI pipelines, each with the mistake it helps you avoid.

&nbsp;

## 1. Leverage Versioned Public CI Docker Images
A containerized job in GitLab CI depends heavily on the Docker image it runs in. Many package managers publish well-maintained public Docker images with settings and dependencies already configured. Pin a version and update it regularly instead of using the `latest` tag, which can introduce breaking changes that are hard to debug.

### Common Pitfall: Custom Docker Images
Building custom Docker images looks simple, but it adds work: you need a Docker registry, runners that can authenticate with it, and someone to manage the registry's storage. Custom images also tend to become 'black boxes' that need careful oversight and upgrade planning.

### Recommended Strategy: Minor Installations at Runtime
Instead of custom images, structure jobs around their main goal and pick an image that matches the toolchain for that goal. Install any extra tools at runtime; if the additions are small, execution time stays low and you avoid maintaining custom images. Configuring runners to use local images also helps you avoid Docker Hub rate limits and speeds up jobs.

&nbsp;

## 2. Choose Mono-repo for New Projects
When starting a new project, developers are often faced with the decision of using either multiple repositories (multi-repo) or a single repository (mono-repo).

### Multi-repositories:
✅ Requires basic knowledge for setting up pipelines  
❌ Leads to multiple merge requests for a single feature  
❌ Necessitates advanced versioning strategies  
❌ Limited continuous integration and delivery capabilities without sophisticated tooling  
❌ Lacks cache sharing between different modules  

### Mono-repositories:
❌ Requires advanced understanding of pipeline setup  
✅ Simplifies merge requests to a single one per feature  
✅ Eliminates the need for a complex versioning strategy  
✅ Supports continuous integration and delivery without the need for advanced tools  
✅ Allows for cache sharing among modules  

Mono-repos make shared code easier to manage and changes easier to test, which is why more teams are choosing them.

&nbsp;

## 3. Initiate CI with Local GitLab CI YAML Files
Start by writing your CI YAML files in the project itself rather than relying on centralized GitLab templates. Centralized templates bring slow feedback loops and template versioning problems. Move to a central template only when several projects have the same use case.

&nbsp;

## 4. Utilize Raw Commands in Scripts
Wrapping commands in scripts keeps local and remote runs consistent, but it hides what is being executed and makes errors harder to find. Put raw commands in the pipeline so the job log shows exactly what ran. Keep the number of commands per job small, and pick Docker images that already contain what the job needs so the scripts stay short.

&nbsp;

## 5. Implement `workflow:rules` and `rules`
To avoid running jobs that are not needed, use the `workflow:rules` keyword to control when a pipeline is triggered, and the `rules` keyword to control individual jobs. Avoid the deprecated `only` and `except` keywords; `rules` covers everything they do.

&nbsp;

## 6. Avoid Code Duplication without YAML Anchors
GitLab CI supports job templates to remove code duplication. Use the `extends` and `!reference` keywords for this. Avoid YAML anchors: they make the code harder to read and only work within the current YAML file.

&nbsp;

## 7. Effectively Use Artifacts and Cache
Artifacts and cache in GitLab CI serve different purposes:

- **Artifacts**: These are used to pass small files between jobs within the same pipeline.  
- **Cache**: This handles larger files to speed up pipelines.  

Artifacts guarantee that files reach the next job, while cache only speeds up repeated downloads and may not be present. Using one where you need the other makes pipelines slower or less reliable.

&nbsp;

## 8. Strategically Split Jobs
When designing a pipeline, you have to balance one large job against several smaller ones. The trade-offs are:

### Single Job:
- Faster pipeline execution  
- More challenging to track progress  
- Risk of exceeding the runner’s log limit  
- Less clarity regarding the causes of failure  

### Multiple Jobs:
- Easier progress tracking  
- Reduced reliance on custom Docker images  
- Improved understanding of failure reasons  

Split jobs where it helps tracking and debugging, but do not split so finely that the pipeline becomes hard to follow.

&nbsp;

## 9. Optimize the Use of the `needs` Keyword
The `needs` keyword in GitLab CI lets a job start as soon as the jobs it depends on finish, so jobs run in parallel instead of waiting for whole stages. This can make pipelines much faster, but avoid long, tangled dependency chains, which make the pipeline unstable. Synchronization jobs help keep complex setups manageable.

&nbsp;

## 10. Avoid Downstream Pipelines
### a. Steer Clear of Child Pipelines
Child pipelines run independently from the main pipeline, which makes them harder to manage. The UI is awkward, the parent pipeline has limited control over them, and syncing artifacts between them is complicated. Avoid them when you can.

### b. Limit Multi-Project Pipelines
Multi-project pipelines trigger workflows in other projects, but give you limited control and limited access to artifacts. A mono-repo usually removes the need for them.

&nbsp;

## Conclusion
In short: use versioned public images, prefer a mono-repo, keep CI YAML local and commands visible, control triggers with `rules`, reuse code with `extends` instead of anchors, use artifacts and cache for what each is meant for, split jobs sensibly, keep `needs` chains simple, and avoid downstream pipelines. If you have other tips, share them in the comments.

#### References
- GitLab CI/CD Documentation: [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)
- Docker Official Documentation: [Docker Documentation](https://docs.docker.com/)
