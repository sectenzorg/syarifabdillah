---
title: "Monitor a Linux VM with Prometheus, Node Exporter, and Grafana"
description: "Step-by-step setup of Prometheus, Node Exporter and Grafana to collect and visualize Linux VM metrics such as CPU, memory, disk and network."
date: 2023-06-15
lastmod: 2026-12-25
tags: [Observability, Prometheus, Grafana]
---

To tune a virtual machine (VM) you first need to see what it is doing. This guide sets up three tools for that: Node Exporter collects system metrics from the VM, Prometheus scrapes and stores them, and Grafana shows them in dashboards. With these in place you can spot bottlenecks and adjust resource allocation.

## Installation

#### Install Grafana
Set up Grafana before installing Prometheus and Node Exporter. Grafana is the interface you will use to visualize and analyze the data.

Install and configure Grafana by following the steps on the [Grafana Download Page](https://grafana.com/grafana/download). Make sure it is up and running, since that is where the Prometheus and Node Exporter data will be displayed.

#### Create the users
```bash
useradd --no-create-home --shell /bin/false prometheus
useradd --no-create-home --shell /bin/false node_exporter
```

#### Create the Prometheus folders
```bash
mkdir /etc/prometheus
mkdir /var/lib/prometheus
```
#### Set the owner
```bash
chown prometheus:prometheus /etc/prometheus
chown prometheus:prometheus /var/lib/prometheus
```

### 1. Download Prometheus
To download Prometheus, you can visit the [Prometheus](https://github.com/prometheus/prometheus/releases/) releases page on GitHub. From there, you can select the desired version and download the corresponding release package.
```bash
wget https://github.com/prometheus/prometheus/releases/download/v3.17.0/prometheus-3.17.0.linux-amd64.tar.gz
tar -xzvf prometheus-3.17.0.linux-amd64.tar.gz
```
#### Copy the prometheus and promtool binaries
```bash
cp prometheus-3.17.0.linux-amd64/prometheus /usr/local/bin/
cp prometheus-3.17.0.linux-amd64/promtool /usr/local/bin/
```
#### Set the owner
```bash
chown prometheus:prometheus /usr/local/bin/prometheus
chown prometheus:prometheus /usr/local/bin/promtool
```
### 2. Configure Prometheus
#### Create the configuration file
```bash
nano /etc/prometheus/prometheus.yml
```
and add file:
```yaml
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: 'prometheus'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.11:17845'] 
```
Set user and group ownership prometheus.yml
```bash
chown prometheus:prometheus /etc/prometheus/prometheus.yml
```

### 3. Create the Prometheus service
Create service for Prometheus
```bash
nano /etc/systemd/system/prometheus.service
```
and add file:
```ini
[Unit]
Description=Prometheus
Wants=network-online.target
After=network-online.target

[Service]
User=prometheus
Group=prometheus
Type=simple
ExecStart=/usr/local/bin/prometheus \
    --config.file /etc/prometheus/prometheus.yml \
    --storage.tsdb.path /var/lib/prometheus/ \
    --web.listen-address=:17845

[Install]
WantedBy=multi-user.target
```
and activate prometheus service
```bash
systemctl daemon-reload
systemctl enable prometheus
systemctl start prometheus
systemctl status prometheus
```

### 4. Download Node Exporter
To download Node Exporter, you can visit the [Node Exporter](https://github.com/prometheus/node_exporter/releases/) releases page on GitHub. From there, you can select the desired version and download the corresponding release package.

```bash
wget https://github.com/prometheus/node_exporter/releases/download/v1.13.1/node_exporter-1.13.1.linux-amd64.tar.gz
tar -xzvf node_exporter-1.13.1.linux-amd64.tar.gz
```
Copy node_exporter. Set user and group ownership node_exporter.
```bash
cp node_exporter-1.13.1.linux-amd64/node_exporter /usr/local/bin/
chown node_exporter:node_exporter /usr/local/bin/node_exporter
```

### 5. Create the Node Exporter service
Create service for node_exporter
```bash
nano /etc/systemd/system/node_exporter.service
```
and add file:
```ini
[Unit]
Description=Node Exporter
Wants=network-online.target
After=network-online.target

[Service]
User=node_exporter
Group=node_exporter
Type=simple
ExecStart=/usr/local/bin/node_exporter --web.listen-address=:1322

[Install]
WantedBy=multi-user.target  
```
and activate node_exporter service
```bash
systemctl daemon-reload
systemctl enable node_exporter
systemctl start node_exporter
systemctl status node_exporter
```

### 6. Add Node Exporter to Prometheus
Open prometheus.yml configuration file
```bash
nano /etc/prometheus/prometheus.yml
```
and add job for node_exporter
```yaml
  - job_name: 'node_exporter'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.11:1322'] 
```
and the final result prometheus.yml file
```yaml
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: 'prometheus'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.11:17845']
  - job_name: 'node_exporter'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.11:1322']
```
and then, restart prometheus
```bash
systemctl restart prometheus
systemctl status prometheus
```

### 7. Add more servers (optional)
Prometheus can access metrics that are on other servers that have Node Exporter installed by adding the IP address in the prometheus.yml configuration.
```yaml
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: 'prometheus'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.10:17845']
  - job_name: 'node_exporter'
    scrape_interval: 5s
    static_configs:
      - targets: ['192.168.13.11:1322', '192.168.13.12:1322']
```
#### Import the Grafana dashboard

In Grafana, add Prometheus as a data source, then import dashboard ID `11074` to see the Node Exporter metrics.
