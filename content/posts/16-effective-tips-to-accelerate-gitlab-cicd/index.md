---
title: "16 Ways to Speed Up GitLab CI/CD"
description: "Sixteen ways to speed up GitLab CI/CD: parallel jobs, smaller images, better caching, targeted rules, interruptible pipelines and project settings."
date: 2024-10-02
lastmod: 2026-12-25
tags: [CI/CD, GitLab CI]
---

Slow pipelines slow down every change you ship. This post covers general pipeline optimizations that apply to most projects. Tools such as NPM, PNPM, Yarn, Maven, or Gradle have their own tuning options, but those are out of scope here.

I assume you already know the GitLab CI basics. The tips are grouped into CI YAML, project configuration, and runner configuration.


## CI YAML

### 1. Run large jobs in parallel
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

### 2. Use small base images
Smaller Linux distributions make smaller Docker images, which speeds up the pipeline. Alpine Linux, for example, produces much smaller images than Ubuntu or Debian.

```yaml
image: alpine:3.22
```

A small base image like Alpine takes less time to pull and makes jobs run faster.

### 3. Choose good cache keys
Good caching has a big effect on pipeline speed. Consider a shared runner cache, and partition the cache where it makes sense. Use `cache:key` or `cache:key:files` to share caches across pipelines, and set the right pull/push policies.

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - .npm
```

The cache key is the commit reference slug, so pipeline runs on the same branch reuse the same cache.

### 4. Upload the cache only when needed
By default, every job downloads the cache at the start and uploads it again at the end. Jobs that only read the cache can skip the upload with the `pull` policy.

```yaml
test:
  cache:
    key:
      files:
        - package-lock.json
    paths:
      - .npm
    policy: pull
```

Let one job, such as the one that installs dependencies, keep the default `pull-push` policy and update the cache for the others.

### 5. Download only the artifacts you need
By default, a job downloads all artifacts from earlier stages when it starts. Use the `dependencies` keyword to name the jobs whose artifacts it needs.

```yaml
deploy:
  stage: deploy
  dependencies:
    - build
  script:
    - ./deploy.sh
```

This job downloads only the artifacts of `build`. For a job that needs none, set `dependencies: []`.

### 6. Run jobs only when they matter
Avoid running jobs you don't need by setting rules for when a pipeline is triggered. Use the `workflow:rules` and `rules` keywords to cut the load on your runners.

```yaml
workflow:
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
```

This rule runs the pipeline only for commits on the main branch, so other branches don't trigger it.

### 7. Use fewer stages and `needs`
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

### 8. Cancel outdated pipelines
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

### 9. Retry jobs automatically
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


## Project settings

### 10. Share the cache with protected branches
By default, GitLab keeps separate caches for protected and non-protected branches. If you turn this off, all branches share one cache and get more cache hits.

### 11. Use fast-forward merges
With the fast-forward merge method, GitLab creates no merge commit. The commit that was tested in the merge request is the one that lands on the main branch, so you can promote the image you already built and skip building it again.

### 12. Skip pipelines you do not need
For a change that needs no pipeline, such as a typo in the documentation, skip it when you push:

```bash
git push -o ci.skip
```

If this happens often for the same files, use `rules:changes` so that the jobs are left out automatically.

## Runner settings

### 13. Cache Docker builds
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

### 14. Avoid pulling images again
Set the `if-not-present` pull policy for the Docker executor in the runner's `config.toml`, so job images are downloaded only when they are not already on the runner. This saves time and bandwidth.

```toml
[[runners]]
  executor = "docker"
  [runners.docker]
    pull_policy = ["if-not-present"]
```

With this policy the runner uses its local copy of an image instead of pulling it for every job. Only use it on runners you control: a job can then use any image already cached on that runner, and a mutable tag such as `latest` is not refreshed until the local copy is removed.

### 15. Compress caches and artifacts faster
Use FastZip for compression and tune its settings through `FF_USE_FASTZIP`, `ARTIFACT_COMPRESSION_LEVEL`, and `CACHE_COMPRESSION_LEVEL`.

```yaml
variables:
  FF_USE_FASTZIP: "true"
  ARTIFACT_COMPRESSION_LEVEL: "fastest"
  CACHE_COMPRESSION_LEVEL: "fastest"
```

With these settings, artifacts and caches are compressed at the fastest level, trading size for speed.

### 16. Match runners to the workload
Size your runners for the jobs they run, and set the number of concurrent jobs in `config.toml` to match.

```toml
concurrent = 10

[[runners]]
  name = "docker-runner"
  limit = 6
```

`concurrent` is the maximum for all runners on the host, and `limit` is the maximum for one of them. If the values are too high, jobs compete for CPU and all of them get slower.

## Conclusion
Shorter pipelines mean faster feedback on every change. Parallel jobs, small images, good caching, and targeted rules usually give the biggest gains.

Don't trade away readability for speed, though. A pipeline that is fast but hard to follow is hard to maintain, so keep the configuration as simple as you can.

### References
- GitLab CI/CD Documentation: [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)
- Docker Official Documentation: [Docker Documentation](https://docs.docker.com/)
