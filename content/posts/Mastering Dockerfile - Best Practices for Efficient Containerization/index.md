---
title: 'Mastering Dockerfile: Best Practices for Efficient Containerization'
description: "Dockerfile practices with examples: small base images, fewer layers, build cache, step ordering, COPY over ADD, minimal packages and pinned tags."
date: 2023-06-16
lastmod: 2026-12-22
slug: mastering-dockerfile-best-practices-for-efficient-containerization
aliases:
    - /posts/mastering-dockerfile---best-practices-for-efficient-containerization/
weight: 3
tags:
    - Docker
    - Dockerfile
    - Containerization
    - Theory
---

![dockerfile](./images/mastering-dockerfile.png)

## Introduction
Docker lets developers package applications and their dependencies into lightweight, portable containers. How you write the Dockerfile decides how large the image is, how fast it builds, and how secure it is. This post covers 13 tips for writing better Dockerfiles.

### 1. Start with a small base image
Use Alpine Linux or other minimal base images to reduce the size of your Docker image and include only the necessary binaries and libraries.
#### Example
```text
FROM node:16.20.0 image size ~ 332.68 MB
FROM node:16.20.0-alpine image size ~ 40.4MB
```

### 2. Create multi-line arguments
Combine multiple RUN commands into a single command using the backslash character to minimize the number of intermediate image layers.
#### Example
```dockerfile
RUN apt-get update
RUN apt-get -y install nginx
RUN apt-get -y install wget
RUN apt-get -y install nano
```
The commands above can be combined into one to reduce the number of layers.

```dockerfile
RUN apt-get update \
    && apt-get -y install nginx \
    && apt-get -y install wget \
    && apt-get -y install nano
```

### 3. Minimize the number of layers
Combine related instructions and chain RUN commands with the Bash && operator to reduce the number of layers in your Docker image.

### 4. Leverage the build cache
Docker caches intermediate layers, so order your instructions from least to most frequently changing content. More layers then come from cache and builds run faster.

### 5. Order steps by changing content frequency
Put the most frequently changing steps at the end of your Dockerfile, so unchanged layers come from the build cache and rebuilds during development are faster.
#### Example
```dockerfile
FROM debian
COPY . /app
RUN apt-get update\
    && apt-get -y install openjdk-8
CMD [“java”, “-jar”, “/app/app.jar”]
```
You can write the Dockerfile above as

```dockerfile
FROM debian
RUN apt-get update\
    && apt-get -y install openjdk-8
COPY . /app
CMD [“java”, “-jar”, “/app/app.jar”]
```

### 6. Prefer COPY over ADD
Use the COPY instruction instead of ADD when copying files into your container to avoid unnecessary unpacking and potential security risks.
#### Example
```dockerfile
ADD /foo.tar.gz /tmp/
```

### 7. Install only what you need
Skip extra packages. Each one adds dependencies, image size, and build time. Use the "--no-install-recommends" option when installing packages.

### 8. Use specific tags for official images
Instead of relying on the "latest" tag, use specific tags for official images so your builds stay consistent and the base image does not change under you.
#### Example
```dockerfile
FROM ubuntu
COPY . /app
RUN apt-get update\
    && apt-get -y install openjdk-8
CMD [“java”, “-jar”, “/app/app.jar”]
```
Instead use this image

```dockerfile
FROM ubuntu
RUN apt-get update\
    && apt-get -y install openjdk-8
COPY . /app
CMD [“java”, “-jar”, “/app/app.jar”]
```

### 9. Avoid storing sensitive information in Dockerfiles
Do not put secrets or sensitive information directly in Dockerfiles. Other people can read images, and anything in them. Use environment variables or a secret management solution instead.

### 10. Avoid installing SSH or similar services
Leave out SSH and other services that open ports your container does not need. Each one is another attack surface.

### 11. Utilize .dockerignore file
Create a .dockerignore file to exclude files and directories the build does not need from the build context. Builds get faster and the image gets smaller.

### 12. Utilize multi-stage builds
Use multi-stage builds to separate build dependencies from the runtime environment. The final image only contains what the application needs to run, without build artifacts and libraries.
#### Example
```dockerfile
# Stage 1: Build the application
FROM maven:3.8.4-openjdk-11 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package

# Stage 2: Create the final lightweight image
FROM adoptopenjdk:11-jre-hotspot
WORKDIR /app
COPY --from=builder /app/target/app.jar .
CMD ["java", "-jar", "app.jar"]
```

### 13. Run containers as non-root user
Run your application as a non-root user: create a dedicated user inside the container and set the file system permissions it needs.
#### Example
```dockerfile
FROM alpine:3.12 as builder
WORKDIR /build
COPY . .
RUN apk update && \
    apk add --no-cache build-base && \
    gcc -o myapp main.c

FROM alpine:3.12
RUN adduser -D myuser
WORKDIR /app
COPY --from=builder /build/myapp .
RUN chown myuser:myuser myapp
USER myuser
ENTRYPOINT ["./myapp"]
```
---

## Conclusion
Small base images, fewer layers, cache-friendly ordering, .dockerignore, and multi-stage builds make images smaller and builds faster. Pinned tags keep builds reproducible, and keeping secrets and SSH out of the image and running as a non-root user make containers safer.

Treat these tips as a starting point and adapt them to your own use cases. You will refine a Dockerfile over several iterations.

### Reference
- Medium : @praveensirvi