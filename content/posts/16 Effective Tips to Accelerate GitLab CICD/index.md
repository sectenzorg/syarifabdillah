---
title: '16 Effective Tips to Accelerate GitLab CI/CD'
description: "Sixteen ways to speed up GitLab CI/CD: parallel jobs, smaller images, better caching, targeted rules, interruptible pipelines and project settings."
date: '2024-10-02'
lastmod: 2026-12-22
weight: 28
tags:
    - GitLab CI
---
> 16 practical ways to make your GitLab CI/CD pipelines run faster.

![GitLab CI](./images/gitlab-ci-speed-up.png)

## Introduction
Slow pipelines slow down every change you ship. This post covers general pipeline optimizations that apply to most projects. Tools such as NPM, PNPM, Yarn, Maven, or Gradle have their own tuning options, but those are out of scope here.

I assume you already know the GitLab CI basics. The tips are grouped into CI YAML, project configuration, and runner configuration.

&nbsp;

## CI YAML Optimizations

### 1. Parallelize Large Jobs
For large test suites or long tasks, running work in parallel can cut pipeline time a lot. GitLab's `parallel` keyword splits one job into several jobs that run at the same time.

For example, you can split a test suite into three parallel jobs as follows:

```yaml
tests-in-parallel:
  parallel: 3
  script:
    - bundle
    - bundle exec rspec_booster --job $CI_NODE_INDEX/$CI_NODE_TOTAL
```

The tests now run across three jobs at once, so the suite finishes much sooner.

### 2. Opt for Small Linux Distributions
Smaller Linux distributions make smaller Docker images, which speeds up the pipeline. Alpine Linux, for example, produces much smaller images than Ubuntu or Debian.

```yaml
image: alpine:latest
```

A small base image like Alpine takes less time to pull and makes jobs run faster.

### 3. Optimize Caching Strategies
Good caching has a big effect on pipeline speed. Consider a shared runner cache, and partition the cache where it makes sense. Use `cache:key` or `cache:key:files` to share caches across pipelines, and set the right pull/push policies.

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - .npm
```

The cache key is the commit reference slug, so pipeline runs on the same branch reuse the same cache.

### 4. Conditional Cache Uploads
Share the cache between pipelines where you can, and avoid rebuilding it when nothing changed. Check that the cache exists and is valid before the pipeline steps run.

```yaml
before_script:
  - if [ -f cache.tar.gz ]; then tar -xzf cache.tar.gz; fi
after_script:
  - tar -czf cache.tar.gz .npm
```

In this example, the script checks if a cache file exists before extracting it and updates the cache only when it's necessary.

### 5. Limit Artifact Downloads
By default, a job downloads all artifacts from earlier jobs when it starts. Use the `dependencies` keyword to download only the artifacts the job needs.

```yaml
test:
  stage: test
  script:
    - npm test
  artifacts:
    paths:
      - test-results/
```

Only the test results are saved as artifacts, which reduces the data passed between jobs.

### 6. Implement Targeted Rules
Avoid running jobs you don't need by setting rules for when a pipeline is triggered. Use the `workflow:rules` and `rules` keywords to cut the load on your runners.

```yaml
workflow:
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
```

This rule runs the pipeline only for commits on the main branch, so other branches don't trigger it.

### 7. Strategically Define Stages
Merge stages where you can, and use the `needs` keyword so jobs don't have to wait for the whole previous stage to finish.

```yaml
build:
  stage: build
  script:
    - npm run build
test:
  stage: test
  needs: ["build"]
  script:
    - npm test
```

Here the test job starts as soon as the build job finishes, regardless of the status of other jobs in the same stage.

### 8. Enable Interruptible Pipelines
With `interruptible` set to true, jobs in outdated pipelines are cancelled automatically, which frees up your runners.

```yaml
stages:
  - test
test:
  script:
    - sleep 30
  interruptible: true
```

The test job can be interrupted when a new pipeline starts, so the runner is free for the new jobs.

### 9. Automatic Job Retries
Use the `retry` keyword to retry jobs automatically on transient failures, so nobody has to rerun them by hand.

```yaml
test:
  script:
    - npm test
  retry:
    max: 2
    when:
      - runner_system_failure
      - stuck_or_timeout_failure
```

The test job retries up to two times on a runner system failure or a stuck/timeout failure.

&nbsp;

## Project Configuration Optimizations

### 10. Unified Cache for Protected Branches
By default, GitLab keeps separate caches for protected and non-protected branches. If you turn this off, all branches share one cache and get more cache hits.

### 11. Utilize Fast-Forward Merges
Use fast-forward merges to bring changes from one branch into another without rebuilding Docker images.

### 12. Establish Push Rules
Use push rules to control when pipelines are created, so they run only when needed. This takes load off your runners.

&nbsp;

## Runner Configuration Optimizations

### 13. Cache Docker Builds
Docker layer caching can shorten build times a lot. Pull a similar image before the build starts so its layers can be reused. Kaniko, Buildah, or Img are alternatives worth trying for faster builds.

```yaml
services:
  - docker:19.03.12
variables:
  DOCKER_TLS_CERTDIR: "/certs"
build:
  stage: build
  script:
    - docker build --cache-from my-image:latest -t my-image:latest .
```

`--cache-from` tells Docker to reuse layers from the existing `my-image:latest` image.

### 14. Optimize Image Pull Policy
Set the `if-not-present` pull policy for the Docker executor in the runner's `config.toml`, so job images are downloaded only when they are not already on the runner. This saves time and bandwidth.

```toml
[[runners]]
  executor = "docker"
  [runners.docker]
    pull_policy = ["if-not-present"]
```

With this policy the runner uses its local copy of an image instead of pulling it for every job. Only use it on runners you control: a job can then use any image already cached on that runner, and a mutable tag such as `latest` is not refreshed until the local copy is removed.

### 15. Enhance Compression for Caches and Artifacts
Use FastZip for compression and tune its settings through `FF_USE_FASTZIP`, `ARTIFACT_COMPRESSION_LEVEL`, and `CACHE_COMPRESSION_LEVEL`.

```yaml
variables:
  FF_USE_FASTZIP: "true"
  ARTIFACT_COMPRESSION_LEVEL: "fastest"
  CACHE_COMPRESSION_LEVEL: "fastest"
```

With these settings, artifacts and caches are compressed at the fastest level, trading size for speed.

### 16. Properly Size Runners and Maximize Parallel Jobs
Size your runners for the workload and set the maximum number of concurrent jobs to match.

```yaml
runners:
  limit: 10
```

A limit on concurrent jobs spreads the load across your runners so no single runner is overloaded.

&nbsp;

## Conclusion
Shorter pipelines mean faster feedback on every change. Parallel jobs, small images, good caching, and targeted rules usually give the biggest gains.

Don't trade away readability for speed, though. A pipeline that is fast but hard to follow is hard to maintain, so keep the configuration as simple as you can.

#### References
- GitLab CI/CD Documentation: [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)
- Docker Official Documentation: [Docker Documentation](https://docs.docker.com/)