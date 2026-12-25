---
title: "How to Write a Disaster Recovery Plan"
description: "How to write a disaster recovery plan: RTO and RPO, application tiers, backups, recovery steps, roles and regular tests."
date: 2024-10-03
lastmod: 2026-12-25
tags: [Reliability, Infrastructure, Disaster Recovery]
aliases:
  - /posts/mastering-disaster-recovery-planning---essential-steps-and-strategies/
---

A disaster recovery plan describes how you bring systems back after something serious: a lost data center, ransomware, a deleted database. It has to work on a bad day, with people missing and the documentation server possibly down as well. This article covers how to write one, test it and use it.

## Start with two numbers

Agree on two values with the business for every application:

- **RTO (recovery time objective):** how long it may be unavailable.
- **RPO (recovery point objective):** how much data may be lost, measured in time.

An RPO of one hour means that a nightly backup is not enough. Shorter values cost more, so the business should choose them knowing the price.

## Step 1: list the applications

For each one, write down what it does, who owns it, what data it holds, and what it depends on. Dependencies are the part people forget. An application cannot start without DNS, identity, certificates and its database, so those come first in every recovery.

## Step 2: sort them into tiers

| Tier | Example | RTO | RPO |
| --- | --- | --- | --- |
| 0 | DNS, identity, network, backup system | 1 hour | 15 minutes |
| 1 | Payments, orders | 4 hours | 1 hour |
| 2 | Internal tools, reporting | 1 day | 1 day |
| 3 | Archives, test systems | 1 week | 1 week |

The values are examples. If everything ends up in tier 1, ask which system you would restore first with only one person available.

## Step 3: look at the risks

Consider hardware failure, human error, ransomware, a supplier outage, fire and flooding. For each one, ask whether your backups would survive it. Replication protects against a broken server, but it copies a deletion or an encrypted file within seconds. It does not replace a backup.

## Step 4: fix the backups

A common rule is 3-2-1: three copies, on two kinds of storage, one of them somewhere else. Make at least one copy immutable or offline, so that an attacker with administrator rights cannot delete it. Store the encryption keys separately from the backups, or neither is of any use.

## Step 5: write the recovery steps

Write them for a colleague who did not build the system:

- where the backup is and how to get access;
- the exact commands, in order;
- how to check that the result is correct;
- how long each step took in the last test.

Keep a copy that you can read when your own network is down.

## Step 6: agree on roles and communication

Decide in advance who may declare a disaster, who leads the recovery, and who talks to customers, partners and authorities. The person who leads should not also be typing commands. Prepare short message templates, and a contact list with phone numbers, because email may not work.

## Test the plan

| Test | How | How often |
| --- | --- | --- |
| Restore one system | Restore a backup and check the data | Monthly |
| Tabletop exercise | Talk through a scenario with everyone involved | Twice a year |
| Full recovery | Rebuild a tier in a separate environment | Yearly |

Measure the time and compare it with the RTO. Write down what went wrong, give each problem an owner, and update the plan. Do the same after every larger change to the infrastructure.

## When it happens

1. **Declare it.** Say clearly that the plan is active and who leads.
2. **Stop the damage.** After an attack, isolate systems before you restore, or the clean copy is infected again.
3. **Recover by tier**, starting with tier 0.
4. **Report regularly**, even if there is nothing new.
5. **Check the data** before users return.
6. **Review it afterwards** and change the plan.

## Conclusion

Most plans fail at a detail: a missing password, an expired certificate, a backup that was never restored. You find those by testing. If you have no plan yet, restore your most important database this week and write down each step. That is the first page.

### References

- [NIST SP 800-34: contingency planning guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
