---
title: "Active-Active vs. Active-Passive High Availability"
description: "Active-active and active-passive compared: failover, spare capacity, split brain, replication delay and which to use."
date: 2024-10-01
lastmod: 2026-12-25
tags: [Reliability, High Availability]
aliases:
  - /posts/understanding-high-availability-configurations---active-active-vs.-active-passive/
---

![Active-active and active-passive systems compared](diagram.png)

High availability means that a service keeps running when one of its nodes fails. There are two common ways to arrange that. In an **active-active** setup all nodes handle traffic. In an **active-passive** setup one node works and another waits to take over.

## Comparison

| | Active-active | Active-passive |
| --- | --- | --- |
| Who handles traffic | All nodes | One node |
| When a node fails | The others take its share | The standby is promoted |
| Interruption | Requests in progress on that node | Detection plus takeover, usually seconds to minutes |
| Scaling | Add nodes | A bigger node |
| Data | Every node must be able to write, or share a store | One writer, copied to the standby |
| Unused hardware | None, but you need spare capacity | The standby |
| Complexity | Higher | Lower |

## Active-active

A load balancer spreads requests over all nodes and stops using one that fails its health check. This is simple for stateless services such as web servers and APIs, where any node can answer any request.

It gets hard when the nodes hold data. Two nodes that accept writes for the same record need a way to agree, either by coordinating each write, which costs latency, or by resolving conflicts later.

**Watch the capacity.** Two nodes at 70% load are not highly available: when one fails, the other would need 140%. With two nodes, keep each below half. With three, stay below two thirds.

## Active-passive

One node does the work and the standby receives a copy of the data. If the active node stops responding, the standby takes over, often together with a shared IP address so that clients do not notice a new address.

This is the usual design for relational databases, firewalls and older applications that can only run once.

The risks are in the takeover:

- **Split brain.** If the nodes lose contact but both still run, both may become active and write different data. Use a quorum of at least three votes, and fencing to shut the old node down.
- **Replication delay.** With asynchronous copies, the last transactions can be lost. Synchronous copies avoid that and make each write slower.
- **An untested standby.** It may have an old configuration or a full disk. You find out during the outage unless you test.

Give the standby the same resources as the active node. A smaller one saves money until the day it has to carry the full load.

## Which one to use

- **Stateless web services and APIs:** active-active.
- **Relational databases:** active-passive, with read replicas if you need to scale reads.
- **Distributed databases built for it**, such as Cassandra: active-active.
- **Software that is licensed or designed for one instance:** active-passive.

Most systems combine them: several active application servers in front of one primary database with a standby.

## Test it

Switch a node off on purpose, during working hours, and measure how long users are affected. Repeat it after every larger change. A failover that has never been tried is only a plan.

## Conclusion

Use active-active where nodes can share the work without sharing state, and active-passive where one node has to be in charge. In both cases, the spare capacity and the tested failover give you the availability, and the diagram alone does not.

### References

- [Pure Storage: active-active vs. active-passive](https://blog.purestorage.com/purely-educational/active-active-vs-active-passive-decoding-high-availability-configurations-for-massive-data-networks/)
