---
title: "Mastering Docker Logging: 7 Best Practices for Effective Container Management"
description: "Seven Docker logging practices with working configuration: stdout, size limits, drivers, structured logs, central collection and retention."
date: 2023-06-22
lastmod: 2026-12-25
tags: [Observability, Containers, Docker, Logging]
aliases:
  - /posts/mastering-docker-logging---7-best-practices-for-effective-container-management/
---

Docker's default logging works well until the disk is full. The `json-file` driver keeps everything a container prints and does not rotate it unless you say so. These seven practices prevent that and make the logs useful when something breaks.

## 1. Write logs to standard output
A container should write to stdout and stderr, not to files inside itself. Docker captures both streams, `docker logs` shows them, and collectors know where to look. Files inside a container disappear with it.

If an application insists on writing to a file, link the file to the stream. The official NGINX image does this:

```dockerfile
RUN ln -sf /dev/stdout /var/log/nginx/access.log \
 && ln -sf /dev/stderr /var/log/nginx/error.log
```

## 2. Limit the size and rotate
Set limits for all containers in `/etc/docker/daemon.json`:

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "5"
  }
}
```

Each container now keeps at most 50 MB. Restart the Docker daemon to apply it. The setting only affects **new** containers, so existing ones have to be recreated, not just restarted.

You can also set it per service in Compose:

```yaml
services:
  api:
    image: registry.example.com/api:1.4.0
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "5"
```

Do not run logrotate on Docker's own files. The daemon holds them open, and rotating them from outside can lose lines or leave the space occupied.

## 3. Choose the logging driver deliberately

| Driver | Notes |
| --- | --- |
| `json-file` | The default. Readable by most collectors. Needs limits. |
| `local` | Compact format, rotates by default. Files are for Docker only. |
| `journald` | Sends logs to the systemd journal. |
| `fluentd`, `syslog`, `gelf`, `awslogs` | Send logs straight to a remote system. |

Remote drivers have a catch: by default, writing a log line can block the application when the receiver is slow. Setting `mode` to `non-blocking` avoids that, but drops lines when the buffer is full. Keeping logs local and letting an agent ship them is usually safer.

## 4. Log structured data
Compare these two lines:

```text
Payment failed for order 8123 after 3 tries
{"time":"2026-12-25T08:14:02Z","level":"error","msg":"payment failed","order_id":8123,"attempts":3,"trace_id":"9f2c61"}
```

The second can be filtered by order, counted by level and joined to a trace. Print one JSON object per line, use UTC timestamps, and keep field names the same across services.

## 5. Collect the logs centrally
With more than a couple of hosts, searching by SSH stops working. Run one agent per host that reads the container logs, adds labels and forwards them. Common combinations are Grafana Alloy with Loki, Fluent Bit with Elasticsearch or OpenSearch, and the Elastic Agent with the Elastic Stack.

Loki indexes only labels, which keeps it cheap to run. Elasticsearch indexes the content, which makes full-text search faster and storage more expensive.

## 6. Add context, but keep secrets out
Every line should say where it came from. The agent can add host, container, image tag and environment. The application should add a request or trace ID.

Never log passwords, tokens, card numbers or full request bodies. Filter them in the application, because after shipping they exist in several places, backups included.

## 7. Set levels, alerts and retention
- **Levels:** run production at `info` and make the level changeable without a rebuild. Leaving `debug` on is expensive and hides what matters.
- **Alerts:** alert on patterns such as a rising error rate, not on single lines.
- **Retention:** decide per type. Two to four weeks is often enough for application logs, while audit logs may have to be kept much longer. Check the rules that apply to you.

## Is a host already full?
Find the largest log files:

```bash
sudo sh -c 'du -h /var/lib/docker/containers/*/*-json.log | sort -h | tail -5'
```

Then empty the file without deleting it, which frees the space immediately. The old lines are gone after this, so copy them first if you need them:

```bash
sudo truncate -s 0 /var/lib/docker/containers/<container-id>/<container-id>-json.log
```

After that, set the limits from practice 2 so it does not happen again.

## Conclusion
If you do only two things, write to standard output and set `max-size`. Then add structure and a central store, and the logs will answer questions during an incident and not cause one.

### References
- [Docker documentation: configure logging drivers](https://docs.docker.com/engine/logging/configure/)
- [Docker documentation: json-file driver](https://docs.docker.com/engine/logging/drivers/json-file/)
- [Semaphore: Docker logging best practices](https://semaphoreci.com/blog/docker-logging-best-practices)
