---
title: "SLA vs. SLO vs. SLI, with Examples"
description: "SLI, SLO and SLA explained with numbers: what to measure, allowed downtime, error budgets, and what belongs in the contract."
date: 2024-10-03
lastmod: 2026-12-25
tags: [Reliability, SRE]
---

The three terms sound alike and describe different things. An **SLI** is a measurement, an **SLO** is the target for that measurement, and an **SLA** is a contract that says what happens when you miss a promised level.

| | SLI (indicator) | SLO (objective) | SLA (agreement) |
| --- | --- | --- | --- |
| What it is | A measured value | An internal target | A promise to the customer |
| Example | 99.97% of requests succeeded | 99.95% over 30 days | 99.9% per month, or a refund |
| Who sets it | Engineering | Engineering and product | Business, legal and engineering |
| When missed | You have data | Reliability work comes first | Credits, penalties, unhappy customers |

Work in that order: measure first, then set a target, then promise something slightly lower.

## SLI: measure what users notice

A good indicator is a ratio of good events to all events:

```text
availability = successful requests / all valid requests
latency      = requests faster than 300 ms / all requests
```

Measure as close to the user as possible, for example at the load balancer. CPU usage is not a useful SLI, because users do not notice a busy processor. They notice slow pages and errors.

Two or three indicators per service are enough.

## SLO: choose a target you can keep

A target needs a number and a period: "99.9% of requests succeed, measured over 30 days." The number decides how much downtime is acceptable:

| Target | Allowed downtime in 30 days |
| --- | --- |
| 99% | 7 hours 12 minutes |
| 99.5% | 3 hours 36 minutes |
| 99.9% | 43 minutes |
| 99.95% | 22 minutes |
| 99.99% | 4 minutes |

At 99.99%, a person who is woken up by an alert is already too late, so recovery has to be automatic. Look at your results from the last months before you pick a number, and do not aim for 100%.

The allowed downtime is your **error budget**. While some is left, release new features. When it is used up, work on reliability until it recovers. This turns the argument between speed and stability into a number both sides agreed on.

## SLA: promise less than you aim for

Keep the SLA looser than the SLO. With an internal target of 99.95% and a promise of 99.9%, you have time to react before a contract is broken.

An SLA should state clearly:

- what is measured, where, and over which period;
- what does not count, such as announced maintenance;
- how quickly support responds, by severity;
- what the customer receives when the level is missed, and how to claim it.

Let engineers read it before it is signed. An SLA also depends on your suppliers: if your hosting provider promises 99.9%, you cannot safely promise 99.99% on a single region.

## Example: an online store

Imagine a store that wants to improve its checkout.

- **SLI:** the share of checkout requests that succeed within one second, measured at the load balancer.
- **SLO:** 99.95% over 30 days.
- **SLA:** 99.9% availability per month for the merchants who use the platform, with a credit if it is missed.

An alert fires when the error budget is being used much faster than planned. A short spike at night does not wake anyone, but an hour of failing payments does.

## Common mistakes

- **Starting with the contract.** Promising 99.99% without measuring first is a guess with a penalty attached.
- **Too many objectives.** If everything is critical, nobody knows what to fix first.
- **Averages.** An average response time hides the slowest users. Use percentiles or ratios.
- **Targets without consequences.** If nothing changes when the budget is gone, the SLO is decoration.

## Conclusion

Pick the most important user journey, measure it for a month, and set a target slightly above what customers need. Write the SLA last, with a margin. Review all three when the service or its customers change.

### References

- [Google SRE Book: service level objectives](https://sre.google/sre-book/service-level-objectives/)
- [Google SRE Workbook: implementing SLOs](https://sre.google/workbook/implementing-slos/)
