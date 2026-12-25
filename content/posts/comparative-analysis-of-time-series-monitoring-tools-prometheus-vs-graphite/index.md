---
title: "Comparative Analysis of Time-Series Monitoring Tools: Prometheus vs. Graphite"
description: "Prometheus and Graphite compared: labels and paths, pull and push, queries, retention, and when it makes sense to keep or replace Graphite."
date: 2024-01-04
lastmod: 2026-12-25
tags: [Observability, Prometheus]
aliases:
  - /posts/comparative-analysis-of-time-series-monitoring-tools---prometheus-vs.-graphite/
---

Prometheus and Graphite both store numbers over time and both feed Grafana dashboards. They differ in how metrics arrive, how they are named and what happens when you query them. This article compares the two and explains when each one makes sense.

## Comparison

| | Prometheus | Graphite |
| --- | --- | --- |
| Collection | Pull: scrapes HTTP endpoints | Push: applications send metrics to Carbon |
| Naming | Metric name plus labels | Dotted path; tags since version 1.1 |
| Query | PromQL | Functions applied to paths |
| Storage | Local time-series database | Whisper files, one per metric |
| Old data | Deleted after the retention period | Downsampled to lower resolution |
| Alerting | Rules built in, sent by Alertmanager | External, usually Grafana |
| Service discovery | Built in (Kubernetes, cloud, files) | Not needed: clients push |
| Scaling out | Remote write to Thanos, Mimir and others | Carbon relays and clustering |

## The data model
This is the difference you will notice every day. Prometheus attaches labels to a metric:

```text
http_requests_total{service="orders", method="GET", status="500"}
```

Graphite traditionally puts everything into a path:

```text
prod.web01.orders.http.get.500.count
```

With labels you can group by any dimension without planning ahead. With a path, the position of each part matters, and adding a dimension later breaks existing dashboards. Graphite 1.1 added tags, but many installations and tools still use paths.

Labels have a cost: every combination of values is a separate series. A label with user IDs or full URLs can create millions of them and exhaust the memory of a Prometheus server. Keep label values to small, known sets.

## Pull or push
Prometheus fetches metrics from each target at an interval. It therefore knows when a target is gone, because the scrape fails and the `up` metric drops to 0. The server needs network access to every target, and short-lived jobs need the Pushgateway.

With Graphite, applications send their data in a simple text format:

```bash
echo "orders.count 42 $(date +%s)" | nc -q0 graphite.example.com 2003
```

Anything that can open a socket can send a metric, and firewalls only have to allow one direction. On the other hand, silence is ambiguous: the application may be down, or it may have nothing to report.

## Querying
The 5xx error rate per service in PromQL:

```text
sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
```

A comparable view in Graphite:

```text
aliasByNode(perSecond(sumSeriesWithWildcards(prod.*.*.http.get.5*.count, 1)), 1)
```

PromQL takes longer to learn, but it handles ratios, percentiles from histograms and joins between metrics. Graphite functions are easier to read at first and get harder as the paths grow.

## Retention
Prometheus keeps full-resolution data for a limited time, 15 days by default, and drops it afterwards. For longer history, send the data to a remote store such as Thanos or Grafana Mimir.

Graphite downsamples. A typical policy keeps ten-second data for a day, one-minute data for a month and hourly data for years, in files of a fixed size. For slow capacity trends over several years, that is simple and cheap.

## Which one to choose
**Choose Prometheus** for new systems, and in particular for Kubernetes and containers, where targets come and go. Most cloud-native software already exposes Prometheus metrics, and alerting is included.

**Keep Graphite** when it already works, your metrics are stable, and long-term downsampled history matters more than flexible queries.

Migration does not have to be a single step. The Graphite exporter accepts Graphite data and exposes it to Prometheus, and Grafana can show both sources on one dashboard while you move.

## Conclusion
For most new projects Prometheus is the default, because of its labels, service discovery and built-in alerting. Graphite remains a reasonable store for simple metrics that are pushed and kept for years. Look at your targets and your retention needs before you look at features.

### References
- [Atatus: Prometheus vs. Graphite](https://www.atatus.com/blog/prometheus-vs-graphite/)
- [Prometheus documentation: comparison to alternatives](https://prometheus.io/docs/introduction/comparison/)
- [Graphite documentation](https://graphite.readthedocs.io/)
