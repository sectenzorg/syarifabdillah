---
title: "Load Testing: A Comprehensive Guide to Processes, Types, Best Practices, Tools, and More"
description: "How to plan and run a load test: test types, measurable targets, a k6 example, finding the bottleneck, and choosing a tool."
date: 2023-07-11
lastmod: 2026-12-25
tags: [Reliability, Load Testing]
aliases:
  - /posts/load-testing---a-comprehensive-guide-to-processes-types-best-practices-tools-and-more/
---

A load test answers a practical question: will the system still respond in time when the expected number of users arrives? This guide covers the types of test, how to plan one, a working example with k6, and how to read the result.

## Types of performance test

| Type | Load | Question it answers |
| --- | --- | --- |
| Smoke | A few users, one minute | Does the script work? |
| Load | Expected peak, 15 to 60 minutes | Do we meet our targets at peak? |
| Stress | Rising beyond the peak | Where does it break, and how? |
| Spike | Sudden jump | Can it absorb a burst and recover? |
| Soak | Normal load, several hours | Are there leaks or slow degradation? |

Load testing and stress testing are often confused. A load test checks the traffic you expect. A stress test looks for the limit and watches what happens there: slower responses are acceptable, lost data is not.

## Step 1: set targets
"The site should be fast" cannot be tested. A target needs a number for load, latency and errors:

> At 500 requests per second, 95% of requests finish within 300 ms, and fewer than 0.1% fail.

Take the load from production metrics, such as the busiest hour of the last months plus expected growth. For a new system, estimate it from the number of users and what they do. Use percentiles rather than averages: an average of 200 ms can hide that one user in twenty waits five seconds.

## Step 2: model real behavior
Users do not request the same URL in a loop. Include the most frequent journeys in realistic proportions, for example 70% browsing, 25% searching and 5% paying. Add pauses between steps, and use varied test data. If every virtual user asks for the same product, you are testing the cache.

## Step 3: prepare the environment
The test environment should resemble production in versions, configuration and data volume. A query that is fast on a thousand rows may be slow on ten million. If the environment is smaller, use the result to compare versions and not to predict capacity.

Agree with everyone affected: the network and security teams, your cloud provider where its rules require it, and the owners of external services. Replace payment and email providers with stubs.

## Step 4: run the test
A short k6 script that raises the load, holds it and checks the targets:

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '3m', target: 200 },  // ramp up
    { duration: '15m', target: 200 }, // hold
    { duration: '2m', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed: ['rate<0.001'],
  },
};

export default function () {
  const res = http.get('https://staging.example.com/products');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
```

If a threshold is missed, k6 exits with an error, so the same script can run in a pipeline.

Increase the load in steps. When something breaks, you will know at which level. Watch the load generator as well: if its CPU is at 100%, you are measuring the generator.

## Step 5: find the bottleneck
Compare the response times with the metrics of each component at the same moment.

| Symptom | Likely cause |
| --- | --- |
| Latency rises while CPU stays low | Waiting: locks, connection pool, a slow dependency |
| CPU at its limit | Inefficient code or too few instances |
| Errors begin at a fixed level | A limit: connections, file descriptors, rate limiting |
| Slower and slower over hours | Memory leak, growing table, full disk |
| Adding servers changes nothing | The shared part, usually the database |

Fix one thing, then repeat the same test. Changing several things at once tells you nothing about which one helped.

## Choosing a tool
- **k6:** scripts in JavaScript, easy to keep in Git and run in CI.
- **JMeter:** mature, supports many protocols, and has a graphical editor.
- **Gatling:** scenarios as code, with detailed reports.
- **Locust:** scenarios in Python.
- **Commercial services** such as BlazeMeter generate load from several regions.

Choose the one your team can maintain. A test that only one person can edit will not be repeated.

## Conclusion
Define a target, model real users, raise the load step by step and look for the first bottleneck. Run a small load test regularly in the pipeline and a full one before big events. A test repeated every month is worth more than a perfect one done once.

### References
- [Grafana k6 documentation](https://grafana.com/docs/k6/latest/)
