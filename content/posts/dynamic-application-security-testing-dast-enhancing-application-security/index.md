---
title: "Dynamic Application Security Testing (DAST): Enhancing Application Security"
description: "How DAST works, what it finds and misses, the main tools, and a ZAP baseline scan in GitLab CI that does not block every release."
date: 2023-06-22
lastmod: 2026-12-25
tags: [Security, CI/CD, DAST]
aliases:
  - /posts/dynamic-application-security-testing-dast---enhancing-application-security/
---

Dynamic Application Security Testing (DAST) attacks a running application from the outside, the way an attacker would, and reports what it finds. It needs no source code. This article explains what DAST finds and misses, and how to add it to a pipeline without blocking every release.

## How DAST works
A DAST scan has three stages:

1. **Discover.** The scanner crawls the application, or reads an OpenAPI or GraphQL definition, to build a list of URLs and parameters.
2. **Test.** It sends requests, normal and malicious, and watches the responses. A passive scan only inspects traffic; an active scan sends attack payloads.
3. **Report.** Findings are listed with a severity, the request that triggered them and a suggested fix.

## What it finds and what it misses
DAST is good at problems that are visible from the outside: missing security headers, weak TLS and cookie settings, reflected cross-site scripting, some SQL injection, exposed files and verbose error pages.

It is weak at problems that need an understanding of the application. If user A can open user B's invoice by changing an ID, a scanner usually sees a normal 200 response. It also cannot test pages it never reached, and it cannot point to the line of code.

That is why it works best in combination:

| Method | Looks at | Runs | Typical findings |
| --- | --- | --- | --- |
| SAST | Source code | On each change | Injection, unsafe functions, hard-coded secrets |
| SCA | Dependencies | On each change | Known vulnerabilities in libraries |
| DAST | Running application | After deployment to staging | Configuration, headers, XSS, injection |
| Manual test | Everything | Before major releases | Access control, business logic |

A related technique, IAST, places an agent inside the running application while tests execute. It reports the affected code, at the price of instrumenting the application.

## Tools
- **ZAP** (long known as OWASP ZAP): free and open source, with ready-made container images and scripts for automation. A good starting point.
- **Burp Suite**: the usual tool for manual testing, with an automated edition for scheduled scans.
- **Nuclei**: fast, template-based checks for known vulnerabilities and misconfigurations.
- **Acunetix** and **Invicti**: commercial scanners with reporting and support.

## Adding ZAP to GitLab CI
The baseline scan crawls the site for a short time and only runs passive checks, so it is safe as a first step:

```yaml
dast:
  stage: test
  image: ghcr.io/zaproxy/zaproxy:stable
  script:
    - mkdir -p /zap/wrk
    - zap-baseline.py -t "$STAGING_URL" -r report.html -I
  after_script:
    - cp /zap/wrk/report.html .
  artifacts:
    when: always
    paths: [report.html]
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

The `-I` option keeps warnings from failing the job. Remove it once the existing findings have been handled.

Run the full active scan (`zap-full-scan.py`) on a schedule, for example every night. It takes longer and changes data.

## Practices that make it useful
- **Scan only what you are allowed to scan.** An active scan is an attack. Get permission, and tell the people who watch the alerts.
- **Use staging with test data.** Active scans submit forms, create records and can trigger emails.
- **Log in.** Without a session, the scanner sees only the login page. Create a test account and check in the report that protected pages were reached.
- **Give it the API definition.** Crawlers find little in single-page applications and nothing in a bare API.
- **Triage before you block.** Review the first report, mark false positives with a reason, and fail the pipeline only for new findings of high severity.
- **Give findings an owner.** A report that belongs to nobody changes nothing.

## Conclusion
DAST shows what an outsider can see in the application you actually deployed, including mistakes in configuration that code analysis cannot know about. Start with a passive baseline scan in staging, add login and an API definition, then schedule active scans. Keep SAST, dependency scanning and manual tests for the rest.

### References
- [ZAP: baseline scan](https://www.zaproxy.org/docs/docker/baseline-scan/)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Semaphore: DAST tools](https://semaphoreci.com/blog/dast-tools)
