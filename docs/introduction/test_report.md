---
sidebar_position: 4
---

# Performance Test Report

## Telemetry and automation on 2,500 devices (December 23, 2026)

**The second run averaged about 10,000 points per second over 120 seconds.** All 1.2 million historical points matched the expected values. All 50 scheduled alarm actions succeeded within 2.004 seconds. Both consumers finished within 0.522 seconds of the last publish.

Across two independent runs, all 1.8 million historical points were present without duplicates. One alarm in the first run took longer than three seconds. These short runs do not establish sustained capacity. The Raspberry Pi and cloud server reports below used different software versions and workloads.

### Hardware and software

| Component | Configuration |
| --- | --- |
| Host | Apple M1, 8 CPU cores, 16 GB unified memory, SSD, macOS 27.3 |
| Containers | OrbStack, Docker Engine 29.8.2, 8 cores and approximately 7.82 GiB available to the VM |
| Topology | Load generator, MQTT broker, authentication service, application backend, automation service, database and cache on one host using a container network |
| MQTT | Mosquitto 2.1.2, QoS 1, persistent sessions. Per-client limits of 2,048 in-flight messages and 180,000 queued messages or 192 MiB, whichever queue limit was reached first |
| Storage and cache | PostgreSQL 14.5, TimescaleDB 2.8.1, Redis 6.2.7. Both `fsync` and `synchronous_commit` were on |
| Build and host load | Local experimental build of ThingsPanel Community Edition corresponding to backend commit `4abe4d71`. The host was otherwise lightly loaded, with zero swap usage at sampling times |

The test enabled `TP_TELEMETRY_PIPELINE=1`, `TP_TELEMETRY_FANOUT=1` and `TP_AUTOMATION_SUBSCRIBED_ONLY=1`. For eligible direct numeric batches, history and automation read the same durable receipts and track progress independently. Automation processes only fields referenced by subscriptions. The application retains the full history without copying unsubscribed points into the automation database. **These options are off by default. The results apply to this experimental configuration.**

### Workload and verification

1. **Connections and pacing.** The generator connected 2,500 independent MQTT clients, three at a time, and waited 20 seconds after all clients connected. Each device published one message with four numeric fields every second. Staggered sends produced a target of 2,500 messages or 10,000 points per second. The generator tracked acknowledgments asynchronously with a 30-second timeout. Send duration excludes connection setup, warm-up and the wait after publishing.
2. **Rules and actions.** Every device had its own equality rule on `hum1`. Each minute, 25 distinct devices met their condition once at staggered times. This gave 100% rule coverage and a 1% alarm rate per minute. The test covered local alarm actions only. It excluded external SMS and email delivery, device commands, cross-device workflows and simultaneous alarm bursts.
3. **Data integrity.** Devices were numbered 1 through 2,500. Each device started with its own number and added 2,500 to the sequence value each second. The audit checked device, field and sequence for each of `hum1` through `hum4`, then verified each latest value. MQTT acknowledgments, durable receipts, automation inputs and actions were counted separately.
4. **Latency and backlog.** Latency ran from scheduled publish time to successful completion of the local alarm step, including sender queueing. Each action was checked against the rule, device, triggering value and completion status. The test compared arrivals with completed work every 10 seconds and monitored both consumers after publishing stopped.

### Throughput and data integrity

| Metric | Run 1 | Run 2 |
| --- | ---: | ---: |
| Send duration | 60.001 s | 119.999 s |
| Mean send rate (points/s) | 9,999.83 | 10,000.08 |
| Messages sent / MQTT acknowledgments | 150,000 / 150,000 | 300,000 / 300,000 |
| Unique application receipts | 150,000 | 300,000 |
| Historical points expected / verified | 600,000 / 600,000 | 1,200,000 / 1,200,000 |
| Missing / duplicate or invalid points | 0 / 0 | 0 / 0 |
| Correct latest values / expected | 10,000 / 10,000 | 10,000 / 10,000 |
| Time from last publish to final history write | 0.222 s | 0.464 s |
| Time from last publish to final automation checkpoint | 0.212 s | 0.522 s |
| Mean rate from first publish to final history write (points/s) | ~9,963 | ~9,962 |

At 100 seconds in run 2, the generator had scheduled 1 million points and the history consumer had completed 979,896. At 120 seconds, history contained 1,195,896 verified points. The remaining 4,104 followed shortly afterward. Both runs showed brief queues without sustained backlog growth.

### Automation results

| Metric | Run 1 | Run 2 |
| --- | ---: | ---: |
| Unique subscribed points processed | 150,000 | 300,000 |
| Successful / expected actions | 25 / 25 | 50 / 50 |
| Missed / extra actions | 0 / 0 | 0 / 0 |
| Median latency | 0.505 s | 0.491 s |
| P95 latency | 2.660 s | 1.913 s |
| Maximum latency | 3.187 s | 2.004 s |
| Completed within 3 seconds | 24 / 25 | 50 / 50 |

All 75 expected actions succeeded, and 74 finished within three seconds. Measuring from broker receipt gives maximum latencies of 2.933 and 2.002 seconds respectively. The acceptance figures above use the stricter scheduled-send measurement.

### Limits of the results and server sizing

An earlier 30-minute test at the same target load experienced broker queue overflow, subscriber disconnections and consolidation of distinct readings from the same device and field within one millisecond. Host load, connection recovery settings and duration differed. The two short runs did not reproduce those failures. Validate sustained load and reconnection on the target system before relying on lossless delivery in production.

**A 16-core server with 32 GB of RAM and an SSD may provide more headroom for parallel work and caching. The gain has not been measured.** More cores can help ingestion, rule processing and history writes run concurrently. More memory may reduce paging. A VM still limited to 8 cores and roughly 8 GiB may leave much of the additional capacity unused. The test host already had an SSD. Compare synchronous database write latency, single-core CPU performance and VM limits before estimating capacity. Doubling core count does not guarantee twice the throughput.

Start with the same load for at least 30 minutes on the target server. Verify history, alarm latency, queue growth and recovery after disconnection. Then increase device count in stages to find the sustained capacity that meets the required integrity and latency targets.

## Comprehensive Performance Analysis Report on Raspberry Pi

### Conclusion

**ThingsPanel can run stably on a Raspberry Pi with 2GB RAM, making it suitable for small to medium-scale IoT application scenarios.** Tests indicate that the system can handle continuous writing of approximately 700 data points per second, which is sufficient to stably support 5 devices reporting every 100ms, or **20,000 temperature and humidity sensors reporting data at a 1-minute frequency**. **The main performance bottleneck is Storage I/O, not CPU or Memory**, especially when using a standard Class 10 TF card. By optimizing the storage medium (e.g., using an A2-rated SD card or external SSD), system performance has room for a 10-30x improvement. Overall, Raspberry Pi is a cost-effective choice for deploying ThingsPanel, providing a viable solution for Edge Computing IoT applications.

### Test Methodology

This test combined multi-dimensional resource monitoring with actual load testing to comprehensively evaluate ThingsPanel's performance on Raspberry Pi:

1.  **System Resource Monitoring**:
    *   Used custom script `monitor_thingspanel.sh` to monitor CPU, memory, and component usage in real-time.
    *   Used `pg_io_monitor.sh` specifically to monitor disk I/O performance, focusing on database partitions.
    *   Sampling interval of 1 second.

2.  **Load Testing**:
    *   Simulated 10 concurrent IoT device connections, sending data to the system via MQTT protocol.
    *   Target data transmission rate was approx. 989 points/sec, lasting for 200 cycles.
    *   Verified data write success rate and performance via database queries.

3.  **Performance Analysis**:
    *   Compared resource usage differences between idle and loaded states.
    *   Identified system bottleneck points and their impact.
    *   Analyzed resource consumption characteristics of components (PostgreSQL, Redis, GMQTT, etc.).

### Test Environment

*   **Hardware Platform**:
    *   Raspberry Pi 4
    *   CPU: 4-Core ARM Processor (aarch64)
    *   Memory: 1849MB (~2GB)
    *   Storage: Class 10 TF Card, Root partition usage ~94%

*   **Software Environment**:
    *   OS: Raspbian GNU/Linux 11 (bullseye)
    *   ThingsPanel Components:
        *   PostgreSQL/TimescaleDB (Docker)
        *   Redis (Docker)
        *   GMQTT (PM2 managed)
        *   Backend API (PM2 managed)
        *   Nginx (System Service)

*   **Test Tools**:
    *   Custom Resource Monitoring Scripts
    *   MQTT Performance Test Client (Go)
    *   DB Monitoring Query Scripts

### Resource Usage Summary

#### Idle State (No Data Writes)
| Metric | Usage Rate | Actual Usage |
| :--- | :--- | :--- |
| **Total CPU** | 4.2% - 7.4% | Max ~7.4% on single core |
| **Total Memory** | ~35.2% | ~651MB |
| **Disk Write** | 0 - 0.07MB/s | Almost None |
| **ThingsPanel CPU** | ~2.2% | ~2.2% single core |
| **ThingsPanel Memory** | ~21.2% | ~436MB |

#### Load State (High Volume Data Writes)
| Metric | Usage Rate | Actual Usage |
| :--- | :--- | :--- |
| **Total CPU** | 92.3% - 94.1% | Single core saturated |
| **Total Memory** | 36.4% - 36.9% | ~682MB |
| **Disk Write (mmcblk0p2)** | 2.3 - 7.1MB/s | Peak 7.1MB/s |
| **ThingsPanel CPU** | 82.3% - 113.2% | >100% of a single core |
| **ThingsPanel Memory** | 28.0% - 30.9% | 566MB - 621MB |

### Component Resource Analysis

#### PostgreSQL Database
*   **Idle** - CPU: ~0%, Memory: 13.2% (267.3MB), Disk Write: ~0
*   **Load** - CPU: 80.1% - 111.0%, Memory: 19.9% - 22.8% (396MB - 451MB), Disk Write: 2.3 - 7.1MB/s
*   **Characteristics**:
    *   Main consumer of CPU, Memory, and Disk I/O.
    *   CPU utilization can exceed single-core capacity under load.
    *   Data writing generates heavy Disk I/O, the system bottleneck.

#### Redis
*   **Idle/Load** - CPU: ~1.6%, Memory: 0.4% (18.7MB), I/O negligible.
*   **Characteristics**: Stable resource usage.

#### GMQTT (MQTT Broker)
*   **Idle/Load** - CPU: ~0%, Memory: 0.1% (2.5MB), I/O negligible.
*   **Characteristics**: Extremely low resource usage, stable even under frequent MQTT messaging.

#### Backend API
*   **Idle/Load** - CPU: ~0%, Memory: 0.1% (2.7MB).
*   **Characteristics**: Low usage, mainly coordinating data flow.

#### Nginx
*   **Idle/Load** - Stable, lightweight. Memory ~0.9%.

#### NodeJS/PM2
*   **Idle/Load** - Memory ~6.5% (127MB), CPU Low.
*   **Characteristics**: Moderate memory usage.

### Disk I/O Performance Analysis

1.  **I/O Load Correlates with CPU Load**:
    *   During CPU peaks (90%+), partition write speed is stable at 2.3-3.0 MB/s.
    *   Peak moments reach 7.1 MB/s.

2.  **Storage Performance**:
    *   Class 10 TF Card random write performance is a system bottleneck.
    *   Peak 7.1MB/s is close to the Class 10 random write limit.
    *   High partition usage (94%) may negatively affect write performance.

3.  **Database I/O Characteristics**:
    *   PostgreSQL generates almost all disk writes.
    *   Write pattern is bursty but stable during load.

### Load Test Analysis

1.  **Data Write Capability**:
    *   System handled approx. 989 points/sec write rate.
    *   Peak handling capability observed at ~710 points/sec DB write rate during stress.

2.  **System Response**:
    *   CPU usage spikes to >90% under high frequency writes.
    *   PostgreSQL is the main resource hog.
    *   Memory usage remains stable (+1.7% increase).

### Key Bottleneck Identification

1.  **Primary Bottleneck - Storage I/O**:
    *   Class 10 TF Card random write speed hits the limit.
    *   Peak 7.1MB/s.
    *   Major factor affecting stability under high throughput.

2.  **Secondary Bottleneck - CPU**:
    *   PostgreSQL exceeds 100% CPU (single core) under high load.
    *   Multi-core utilization helps.

3.  **Non-Bottleneck - Memory**:
    *   2GB RAM has plenty of headroom.

### Conclusion & Recommendations

#### Overall Assessment

ThingsPanel performs well on Raspberry Pi (2GB) for small/medium IoT needs:

1.  **Feasibility**: Stable operation on 2GB RAM.
2.  **Performance**: Sustainable ~600-700 points/sec.
3.  **Efficiency**: Low idle consumption.
4.  **Scalability**: Stable memory usage under load.

#### Optimization Recommendations

**Storage Optimization (Priority 1)**:
*   Use A2-class SD cards or external SSD via USB 3.0.
*   Clean up root partition.
*   Move PostgreSQL data directory to faster storage.

**SD Card vs. SSD Performance Comparison**

| Metric | Class 10 SD Card | SSD (USB 3.0) | Improvement |
| :--- | :--- | :--- | :--- |
| **Random Write Speed** | 2-7 MB/s | **80-300 MB/s** | **10-30x** |
| Data Processing | ~700 pts/s | 3,500-10,000 pts/s | 5-15x |
| DB Query Response | Slow | Significantly Faster | 5-15x |
| CPU Usage (High Load) | 90-110% | 30-50% | Reduced by 60-70% |
| Stability | Bottleneck | Greatly Improved | Qualitative Leap |

### Summary

ThingsPanel is viable on ARM devices like Raspberry Pi, effectively supporting edge IoT scenarios. The main bottleneck is Storage I/O. With proper storage optimization, performance can be significantly boosted. For larger deployments, Raspberry Pi 4GB+ version with High Performance Storage is recommended.

## Cloud Server Test Report

### Core Conclusion

ThingsPanel New Architecture performs excellently in a 10,000 device concurrent scenario:

*   Single Cluster supports 25,000 writes/sec, CPU peak < 82%.
*   Stable metrics under high concurrency, no delays/backlogs.
*   Estimated support for **400,000 devices** (at 4 points/min/device) with current hardware.

### 1. Test Background

Validating concurrency capability of the new architecture using a 3-node cluster.

### 2. Test Environment

#### Server Config

| Type | CPU | RAM | Disk | Role |
| :--- | :--- | :--- | :--- | :--- |
| Server 1 | Intel Xeon Platinum 8269CY @ 2.50GHz (4 Core) | 8GB | ESSD PL0 40GiB (2280 IOPS) | DB, Broker |
| Server 2 | Intel Xeon Platinum 8269CY @ 2.50GHz (4 Core) | 8GB | ESSD PL0 40GiB (2280 IOPS) | DB, Broker |
| Server 3 | Intel Xeon Platinum 8269CY @ 2.50GHz (4 Core) | 8GB | ESSD PL0 40GiB (2280 IOPS) | App Platform, DB, LB |

#### Parameters
*   Device Count: 5,000 / 10,000
*   Frequency: 16 points per 6.4 seconds per device.
*   Duration: 24 Hours.

### 3. Test Results

#### Performance Metrics

| Device Count | Write Speed | CPU Usage (%) | Memory Usage (%) | Intranet Bandwidth | Disk R/W |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 5,000 | 12,000/s | 36 / 37 / 40 | 35 / 37 / 17 | 25M | 38M |
| 10,000 | 25,000/s | 72 / 73 / 82 | 45 / 48 / 17 | 48M | 76M |

#### Stability
*   **Throughput**: 25,000 writes/sec sustained.
*   **Response Time**: Web Ops < 200ms.
*   **Queue**: No backlog.
*   **Query**: History Data < 500ms.

### 4. Analysis

1.  **Capacity**: 82% CPU at 25k/s writes indicates remaining headroom.
2.  **Efficiency**: CPU scales linearly. Memory management is efficient. Disk I/O is within limits.
3.  **Network**: Low latency, efficient cluster communication.

#### Scalability Assessment
1.  **Single Cluster**: Supports ~400k devices theoretically.
2.  **Horizontal Scale**: Can scale to millions linearly.
3.  **Bottleneck**: CPU is the primary bottleneck.

### 5. Recommendations

1.  **Hardware**: Upgrade to 8-Core CPUs; Use higher performance ESSD.
2.  **Software**: Optimize batch writing; Implement smart Load Balancing.

### Conclusion

The test confirms that ThingsPanel architecture has excellent concurrency and scalability. A mid-range configuration can stably support tens of thousands of devices, laying a foundation for large-scale IoT applications.
