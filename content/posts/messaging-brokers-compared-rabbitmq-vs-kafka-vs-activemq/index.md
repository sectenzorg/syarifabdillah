---
title: "Messaging Brokers Compared: RabbitMQ vs. Kafka vs. ActiveMQ"
description: "RabbitMQ, Kafka and ActiveMQ compared: queues and logs, ordering, replay, delivery guarantees, what to monitor and how to choose."
date: 2023-06-27
lastmod: 2026-12-25
tags: [Architecture, Messaging, Kafka]
aliases:
  - /posts/messaging-brokers-compared---rabbitmq-vs.-kafka-vs.-activemq/
---

RabbitMQ, Kafka and ActiveMQ all move messages between applications, but they are built around different ideas. RabbitMQ routes messages to queues, Kafka keeps an ordered log that many readers can replay, and ActiveMQ serves Java and mixed-protocol environments. That idea matters more than any benchmark.

## Comparison

| | RabbitMQ | Kafka | ActiveMQ |
| --- | --- | --- | --- |
| Model | Queues with exchanges | Partitioned log | Queues and topics (JMS) |
| After reading | Message is removed | Message stays until retention ends | Message is removed |
| Replay | Only with streams | Yes | No |
| Ordering | Per queue | Per partition | Per queue |
| Priority | Yes | No | Yes |
| Routing | Very flexible | By topic and key | Selectors and topics |
| Protocols | AMQP, MQTT, STOMP | Kafka protocol | JMS, AMQP, MQTT, STOMP, OpenWire |
| Replication | Quorum queues | Partition replicas | Primary and backup |
| License | MPL 2.0 | Apache 2.0 | Apache 2.0 |

## RabbitMQ: smart routing
Producers send to an exchange, and rules decide which queues receive the message. The broker tracks each message, delivers it to a consumer, and removes it after the acknowledgement. If a consumer dies, the message goes to another one.

This fits **work queues**: sending email, creating reports, processing images. Delayed retries and dead-letter queues are easy to set up.

Two things to know. Use **quorum queues** for anything important, since they replicate data across nodes. And keep queues short: RabbitMQ is happiest when messages are consumed soon after they arrive.

## Kafka: a log you can replay
Kafka appends messages to partitions and keeps them for a set time, whether they were read or not. Each consumer group remembers its own position, so analytics, billing and search can all read the same events separately. A new service can start from the beginning.

This fits **event streams**: activity tracking, change data capture, log pipelines, feeding a data platform. Throughput is very high because reads and writes are sequential.

The design has consequences:

- Order is guaranteed only within a partition. Use a key, such as the customer ID, for events that must stay in order.
- In a classic consumer group, the number of partitions limits how many consumers can work in parallel.
- One message that cannot be processed holds up its partition unless you move it aside.

Since version 4.0, Kafka no longer uses ZooKeeper, which makes a cluster simpler to run. Older guides that begin with a ZooKeeper installation are out of date.

## ActiveMQ: Java and many protocols
ActiveMQ implements JMS, the messaging standard of enterprise Java, and speaks several other protocols. It is a natural choice where applications already use JMS, or where devices and services with different protocols have to meet.

There are two products under the name. **Classic** is the original. **Artemis** is the newer broker with better performance and a different storage engine. For new installations, look at Artemis first.

## Delivery guarantees
All three can deliver a message **at least once**, which means duplicates are possible: a consumer finishes the work and crashes before confirming it. Kafka offers exactly-once processing when both input and output are in Kafka. As soon as an email or an external database is involved, you are back to at least once.

Design consumers so that a duplicate does no harm. Store the ID of each processed message, or use operations that can safely be repeated.

## How to choose
- **Tasks that one worker should do once:** RabbitMQ.
- **Events that several systems read, now or later:** Kafka.
- **Existing JMS applications:** ActiveMQ Artemis.
- **Low volume and a team without messaging experience:** consider a managed service, or even a table in your existing database, before operating a broker.

Using two is not unusual, for example Kafka for events and RabbitMQ for background jobs. Just remember that each one needs monitoring, upgrades and people who know it.

## What to monitor
Whichever you choose, watch the backlog first: queue length in RabbitMQ and ActiveMQ, consumer lag in Kafka. A backlog that keeps growing means consumers are too slow, long before users complain. Add disk usage, the state of replicas and the number of dead-lettered messages.

## Conclusion
Ask whether a message is a task or an event. Tasks are done once and forgotten, which suits RabbitMQ or ActiveMQ. Events are facts that others may want to read again, which suits Kafka. The rest of the comparison follows from that.

### References
- [RabbitMQ documentation: quorum queues](https://www.rabbitmq.com/docs/quorum-queues)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Apache ActiveMQ](https://activemq.apache.org/)
- [Design Gurus: RabbitMQ, Kafka and ActiveMQ](https://www.designgurus.io/blog/RabbitMQ-Kafka-ActiveMQ-System-Design)
