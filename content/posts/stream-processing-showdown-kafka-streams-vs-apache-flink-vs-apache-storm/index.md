---
title: "Stream Processing Showdown: Kafka Streams vs. Apache Flink vs. Apache Storm"
description: "Kafka Streams, Apache Flink and Apache Storm compared: where they run, state, event time, exactly-once processing and how to choose."
date: 2023-12-01
lastmod: 2026-12-25
tags: [Architecture, Stream Processing, Kafka]
aliases:
  - /posts/stream-processing-showdown---kafka-streams-vs.-apache-flink-vs.-apache-storm/
---

Stream processing handles events as they arrive and does not wait for a nightly batch: detecting fraud during a payment, or updating stock as orders come in. Kafka Streams, Apache Flink and Apache Storm can all do this. The biggest difference is where they run.

## Comparison

| | Kafka Streams | Apache Flink | Apache Storm |
| --- | --- | --- | --- |
| What it is | Java library | Distributed engine | Distributed engine |
| Runs in | Your application | Its own cluster | Its own cluster |
| Sources | Kafka only | Kafka, files, databases and more | Kafka, queues and more |
| State | Local store, backed up to Kafka | Managed, with checkpoints | Stateful bolts, or Trident |
| Exactly once | Yes, within Kafka | Yes, with suitable sources and sinks | With Trident |
| Event time | Yes, with a grace period | Yes, with watermarks | Basic, in windows |
| SQL | No (ksqlDB is separate) | Yes | Limited |
| Languages | Java, Scala | Java, SQL, Python | Several |

## Two ideas you need first
**Event time and processing time.** An event happens on a phone at 10:00 and reaches you at 10:04, because the phone was offline. If you count orders per minute by arrival, the result is wrong. Systems with event-time support use the timestamp in the event and wait a defined period for late ones.

**State.** Filtering needs no memory. Counting, joining and detecting patterns do. The system has to keep that state and restore it after a crash, and this is where the three tools differ most.

## Kafka Streams
Kafka Streams is a library you add to a Java application. There is no cluster to install: start more instances of the application, and the work is divided among them.

```java
builder.stream("orders", Consumed.with(Serdes.String(), orderSerde))
       .groupByKey()
       .windowedBy(TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(5)))
       .count()
       .toStream()
       .foreach((window, count) -> alertIfUnusual(window, count));
```

**Good at:** services that read from Kafka, transform, and write back to Kafka. You deploy and monitor it like any other service.

**Limits:** input and output have to be Kafka, and the language has to run on the JVM. With large state, restoring an instance can take a while, so configure standby replicas.

## Apache Flink
Flink is a complete engine with its own cluster. It handles large state, complex windows, late data and joins between streams, and it takes periodic checkpoints so that a job continues where it stopped.

Flink SQL makes it accessible to people who do not write Java:

```sql
SELECT customer_id, window_start, COUNT(*) AS orders
FROM TABLE(TUMBLE(TABLE orders, DESCRIPTOR(order_time), INTERVAL '5' MINUTES))
GROUP BY customer_id, window_start, window_end;
```

**Good at:** demanding event-time logic, many sources, very large state, and one engine for streams and batches.

**Limits:** you operate a cluster, and tuning checkpoints, memory and parallelism takes experience. On Kubernetes, the official operator removes part of the work.

## Apache Storm
Storm was one of the first widely used stream processors. You build a topology from spouts, which read data, and bolts, which process it. Latency per event is low, and bolts can be written in several languages.

Its core API is low level and guarantees at-least-once processing. Later versions added windows and stateful bolts, and the Trident layer adds exactly-once state updates, but most new development and community activity has moved to Flink and Kafka Streams.

**Good at:** keeping existing topologies running. For a new project there is rarely a reason to start with it.

## How to choose
1. **Is all the data in Kafka, and do you write Java?** Start with Kafka Streams.
2. **Do you need several sources, SQL, or heavy event-time logic?** Choose Flink, and consider a managed service if nobody has run it before.
3. **Do you already run Storm?** Keep it while it is stable, and plan the move when you next change the logic.
4. **Would a result every five minutes be good enough?** Then a scheduled query may do the job without a stream processor.

## Before production
- Decide what happens to late events: drop, correct or store separately.
- Send events that cannot be parsed to a separate topic. One bad record should not stop the job.
- Test a restart under load, and measure how long the state takes to restore.
- Alert on consumer lag and on failed checkpoints.

## Conclusion
Kafka Streams is a library for teams that already have Kafka, Flink is an engine for complex streaming, and Storm is mostly found in existing systems. Choose by where your data lives and what your team can operate, then test with late and broken events, because those cause the real problems.

### References
- [Kafka Streams documentation](https://kafka.apache.org/documentation/streams/)
- [Apache Flink documentation](https://nightlies.apache.org/flink/flink-docs-stable/)
- [Apache Storm documentation](https://storm.apache.org/)
