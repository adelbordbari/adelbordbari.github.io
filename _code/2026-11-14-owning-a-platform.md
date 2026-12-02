---
title: "Owning a Django Platform on One VPS"
layout: "post"
---

For the past year, I have owned the backend and infrastructure for a web and mobile application. I work with Next.js and Flutter developers, a designer, and a marketing person; the Django API, PostgreSQL database, deployments, networking, security, and production operations are mine.

The production system serves roughly 100 registered users from a 4-vCPU, 7.8-GiB Ubuntu VPS. Docker Compose runs Django, PostgreSQL, Next.js, Nginx, and the monitoring services. The traffic is modest. The useful engineering work started when this small system had to handle payment retries, concurrent requests, unsafe releases, and a compromised server without a second operations engineer or spare infrastructure.

## Controlled releases on a shared host

Development and production live on the same VPS, so I separated everything that could be separated without another machine: application containers, PostgreSQL instances, networks, volumes, environment files, and Git worktrees. The host and Docker daemon remain shared. That boundary gives the frontend developers an integration target while keeping test data and ordinary development changes out of production.

GitHub Actions tests Django against PostgreSQL, validates the Compose configuration, and builds the Django and Next.js images. I trigger production releases manually with a server-side script. It verifies the repository and branch, validates secrets, builds the image, runs Django's deployment checks, backs up PostgreSQL, applies migrations, replaces the application container, checks its health, reloads Nginx, and runs smoke tests through the public HTTPS route.

The script also fails if a routine application release tries to recreate PostgreSQL or Nginx. Those guards came from treating the deployment script as production code: its job includes limiting the damage from my own mistakes.

This release process has a short interruption because there is one Django instance. It is controlled and repeatable, although it is not atomic and rollback is not yet automated.

## Keeping money and background work consistent

Payment initiation is the part of the API where a retry can become a real financial problem. A client can time out after the provider accepts a request, leaving the application unsure whether another attempt is safe.

I built the payment path around idempotency keys, request fingerprints, persisted operation state, and PostgreSQL advisory locks. The fingerprint ties a key to the request it represents. Persisted state records the operation beyond the lifetime of one HTTP request. The advisory lock serializes competing attempts for the same operation. Together, these controls prevent a blind replay while an earlier provider result is uncertain.

Other capacity-sensitive operations use transactions, row-level locks, and database-side updates so concurrent requests cannot both claim the same remaining capacity.

I used PostgreSQL for durable background reporting as well. A separate worker polls persisted events, locks pending work, records delivery state, and applies bounded retries. Pending work survives a worker restart. At this scale, that design provides the required recovery behavior without adding another stateful service to operate.

## A compromise changed the security model

The VPS once became unresponsive and its Docker services went down. During the investigation I found an unexpected user account and a file associated with a known cryptocurrency miner. I did not collect enough evidence to identify the original entry point, so I cannot assign the incident to a specific vulnerability.

I rebuilt the operational boundary after the incident. SSH now requires keys; password authentication and root login are disabled; fail2ban watches the host. Application containers run as non-root users with unnecessary capabilities dropped. PostgreSQL stays on an internal Docker network. Deployment checks reject invalid production secrets and authentication settings. Nginx handles TLS, security headers, and rate limits for sensitive endpoints.

The incident also changed what I inspect during an outage. Host accounts, SSH activity, processes, and container state now belong to the same investigation instead of being treated as separate layers.

## Measuring the box

I added Prometheus, Grafana, and Loki when individual container logs stopped being enough to explain failures. Host, container, and PostgreSQL exporters expose resource pressure and database health. Nginx writes structured request and upstream timings, which lets me distinguish proxy time from application time. Blackbox checks exercise the public HTTP path.

The same measurements informed a k6 test through public HTTPS and Nginx. I excluded paid providers such as payments, SMS, and AI services. At about 80 requests per second, three Gunicorn workers produced better tail latency than four:

| Metric | 3 workers | 4 workers |
|---|---:|---:|
| Throughput | 80.09 req/s | 80.10 req/s |
| p95 latency | 66 ms | 90 ms |
| p99 latency | 169 ms | 296 ms |
| Failed requests | 0 | 0 |

A fourth worker left throughput unchanged while p95 rose by about 36% and p99 by about 75%, so I kept three. The test was a short synthetic comparison, and the load generator shared the VPS with the application. I skipped a planned 20-minute soak test when real traffic appeared. The original raw results are no longer available, so these figures are recorded observations, not a reproducible capacity claim.

That result was still useful: it reversed a plausible configuration change before it reached production and gave me a measured baseline for the workload I had actually tested.
