---
title: "Understanding Observability in IT: Concepts, Benefits, and Challenges"
description: "How observability differs from monitoring, what metrics, logs and traces are each good for, an incident example and how to get started."
date: 2023-12-03
lastmod: 2026-12-25
tags: [Observability, SRE]
aliases:
  - /posts/understanding-observability-in-it---concepts-benefits-and-challenges/
---

Monitoring tells you that something is wrong. Observability helps you find out why, including for problems nobody predicted. A system is observable when you can explain its behavior from the data it already produces, without shipping new code to investigate.

## Monitoring and observability
Monitoring checks known conditions: disk above 85%, error rate above 1%. It answers questions you wrote down in advance.

Observability is for the questions that come up during an incident: why are only customers in one region affected, only on the new version, and only for large orders? To answer that, the data has to contain enough detail to be cut in ways you did not plan.

You need both. Alerts come from monitoring, and the investigation relies on observability.

## The three signals

| Signal | What it is | Good for | Watch out for |
| --- | --- | --- | --- |
| Metrics | Numbers over time | Alerts, trends, dashboards | No detail about a single request |
| Logs | Records of events | Exact details of what happened | Volume and cost |
| Traces | The path of one request through all services | Finding the slow or failing step | Needs instrumentation and sampling |

The value comes from connecting them. In a useful setup you see a spike in a metric, open a trace from that moment, and jump to the logs with the same trace ID. If the three live in tools that share no identifiers, you do this by comparing timestamps by hand.

## An example
An alert reports that checkout is slow: the 95th percentile rose from 400 ms to 3 seconds.

1. **Metrics** show that it began at 14:05 and affects only the payment service.
2. **A trace** of a slow request shows 2.6 seconds spent in one database query.
3. **Logs** with that trace ID show the query, and that it started after version 2.3 was released.

The release is rolled back at 14:20. Without the trace, the team would have started by checking four services and a load balancer.

## What to measure
Start with the same few metrics on every service, often called RED:

- **Rate:** requests per second.
- **Errors:** how many of them fail.
- **Duration:** how long they take, as percentiles.

For machines and other resources, use utilization, saturation and errors (USE). Then add one or two business numbers, such as orders per minute. A drop there finds problems that no technical metric shows.

Turn the most important ones into service level objectives, for example "99.9% of checkouts succeed over 30 days". Alert when that objective is in danger and not on every CPU spike.

## Tools
**OpenTelemetry** is the open standard for producing and shipping all three signals. Instrument with it, and you can change the backend later without touching the application.

For storage and display, a common open-source stack is Prometheus for metrics, Loki for logs and Tempo or Jaeger for traces, with Grafana in front and Grafana Alloy or the OpenTelemetry Collector as the agent. Commercial platforms such as Datadog, Dynatrace and New Relic offer the same in one product, usually priced by data volume.

## Common problems
- **Too much data.** Keeping everything is expensive and makes searching slower. Sample traces but keep the errors, and drop debug logs in production.
- **High cardinality.** User IDs as metric labels can bring down a metrics server. Put them in logs and traces.
- **Too many alerts.** If people ignore alerts, the important one is ignored as well. Every alert needs an action.
- **Dashboards nobody opens.** One good overview per service beats thirty graphs.
- **Personal data in logs.** Remove it at the source.

## Getting started
1. Choose the one user journey that matters most.
2. Add rate, errors and duration for each service in it.
3. Switch to structured logs with a trace ID.
4. Add OpenTelemetry tracing to the same services.
5. Define one objective and one alert for it.
6. After the next incident, ask which question you could not answer, and add that data.

The last step is the one that keeps the system improving.

## Conclusion
Observability is not a product you install. It is the habit of making systems explain themselves: consistent metrics, structured logs, traces that connect them, and alerts tied to what users notice. Begin with one journey, and let real incidents show you what is missing.

### References
- [OpenTelemetry documentation: observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)
- [Google SRE Book: monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [DevOpsCube: what is observability?](https://devopscube.com/what-is-observability/)
