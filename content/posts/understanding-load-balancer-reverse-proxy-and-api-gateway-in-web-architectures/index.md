---
title: "Understanding Load Balancer, Reverse Proxy, and API Gateway in Web Architectures"
description: "What a load balancer, a reverse proxy and an API gateway each do, how they work together, an NGINX example and common mistakes."
date: 2023-12-07
lastmod: 2026-12-25
tags: [Infrastructure, Architecture, API]
---

Load balancers, reverse proxies and API gateways all sit between clients and servers, and one product can often play all three roles. The names describe jobs, not products. This article separates the jobs, shows where they overlap, and explains which one you need.

## The short version

| | Load balancer | Reverse proxy | API gateway |
| --- | --- | --- | --- |
| Main job | Spread traffic over servers | Stand in front of servers | Manage access to APIs |
| Useful with one server | No | Yes | Yes |
| OSI layer | 4 or 7 | 7 | 7 |
| Typical features | Health checks, failover | TLS, caching, compression, routing | Authentication, rate limits, API keys, quotas |
| Knows about | Connections or requests | HTTP requests | API consumers and versions |
| Examples | HAProxy, AWS NLB, MetalLB | NGINX, Traefik, Caddy | Kong, Apigee, AWS API Gateway |

## Load balancer
A load balancer distributes traffic over several servers and stops sending it to servers that fail their health check. This is how you survive the loss of a server and how you release without downtime.

**Layer 4** balancers work with TCP or UDP connections. They are fast, handle any protocol and do not look inside. **Layer 7** balancers understand HTTP, so they can route by path or header and balance individual requests.

Common methods are round robin, least connections (better when requests differ in length) and hashing by client (when a client should return to the same server).

## Reverse proxy
A reverse proxy receives requests on behalf of the servers behind it. Clients see only the proxy. It terminates TLS, serves cached and static content, compresses responses and routes by host name or path. It is useful even with a single server.

This NGINX configuration is a reverse proxy and a load balancer in one:

```nginx
upstream orders {
    least_conn;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=10s;
}

server {
    listen 443 ssl;
    server_name shop.example.com;
    ssl_certificate     /etc/nginx/tls/shop.crt;
    ssl_certificate_key /etc/nginx/tls/shop.key;

    location /orders/ {
        proxy_pass http://orders;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
        proxy_read_timeout 30s;
    }
}
```

## API gateway
An API gateway is a reverse proxy that understands who is calling and what they may do. It checks tokens or API keys, applies rate limits per consumer, handles versions and collects usage data. Without it, each service has to implement these itself, usually in slightly different ways.

Keep business logic out of it. A gateway that combines data from five services and applies discounts becomes a system that every team has to change and nobody owns.

## How they work together
A typical path in a larger system:

1. A **layer 4 load balancer** receives the traffic and spreads it over the gateways.
2. The **API gateway** checks the identity and the rate limit, and chooses the service.
3. A **reverse proxy or ingress controller** routes to the healthy instances of that service.

Smaller systems need fewer steps. Every extra hop adds latency, another certificate and another place to search during an incident.

In Kubernetes, the same jobs appear under other names: a `Service` balances connections inside the cluster, and an ingress controller or an implementation of the Gateway API acts as the reverse proxy.

## Which one do you need?
- **One application that needs HTTPS and caching:** a reverse proxy.
- **Several copies of one application:** a load balancer, or a reverse proxy that balances.
- **Several APIs used by partners or mobile apps:** an API gateway.
- **Traffic that is not HTTP, such as a database:** a layer 4 load balancer.

## Common mistakes
- **One proxy in front of everything.** It becomes the single point of failure. Run two with a shared IP address (Keepalived) or use a managed service.
- **Health checks that only test the port.** The process may accept connections while its database is gone. Check an endpoint that reflects whether it can serve.
- **Trusting `X-Forwarded-For` from anyone.** Clients can set it. Accept it only from your own proxies.
- **Timeouts that do not match.** If the proxy gives up before the application does, users see errors while the work continues.
- **Services reachable around the gateway.** Then its checks are optional. Restrict access at the network level.

## Conclusion
A load balancer keeps the service available, a reverse proxy protects and speeds up what is behind it, and an API gateway controls who may use your APIs. Start with a reverse proxy, add balancing with the second server, and add a gateway when managing consumers becomes a job of its own.

### References
- [NGINX documentation: HTTP load balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)
- [Kubernetes documentation: Gateway API](https://kubernetes.io/docs/concepts/services-networking/gateway/)
- [Design Gurus: load balancer, reverse proxy and API gateway](https://www.designgurus.io/blog/Load-Balancer-Reverse-Proxy-API-Gateway)
