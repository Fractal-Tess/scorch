# Benchmark: Scorch vs Firecrawl

How much does it cost to self-host a browser-rendering scraper, and how fast is it on a small workload?

We compared Scorch `0.7.0` with Firecrawl `2.11.0` at commit [`ef12eb36`](https://github.com/firecrawl/firecrawl/tree/ef12eb36b2f3382838dfe0a0c1a5add3d5df7fe5). Both columns were collected together on August 14, 2026, on one host. Firecrawl used its pinned, unmodified full Docker Compose configuration, which starts six long-running containers plus a completed one-shot FoundationDB initializer. Scorch ran as one process with maximum concurrency four.

| Measured result | Firecrawl | Scorch |
| --- | ---: | ---: |
| Long-running deployment units | 6 containers | **1 service** |
| Sequential scrape latency, median (12 requests) | 0.892 s | **0.638 s** |
| Parallel trial duration, median (8 requests, concurrency 4) | 2.216 s | **1.438 s** |
| Successful scrape throughput at concurrency 4 | 3.61 req/s | **5.56 req/s** |
| Successful parallel requests | 24 / 24 | 24 / 24 |
| Warm-idle measured cgroup memory | 3,128 MiB | **38 MiB** |
| Observed peak measured cgroup memory | 3,329 MiB | **75 MiB** |
| Observed OS processes, warm / peak | 49 / 55 | **1 / 1** |
| Bundled state and queue services started | PostgreSQL, Redis, RabbitMQ, FoundationDB | **None** |

This is a small end-to-end browser-rendered Markdown scrape and deployment-footprint microbenchmark, not a feature-parity, extraction-quality, crawl-speed, startup-time, maximum-throughput, or CPU-efficiency comparison. In the tested configurations Scorch scraped this workload about 1.5× faster at concurrency four while using about 82× less warm-idle memory, about 44× less observed peak memory, and one process.

## Conservative reporting

The benchmark was collected twice. Where the two runs disagreed, the table reports whichever figure is worse for Scorch and better for Firecrawl, so the margins are the conservative ones: the other collection put Scorch at 0.617 s sequential, 1.225 s per parallel trial, and 6.53 req/s. Scorch's advantage here is recent and is not a property of `0.5.0`, which measured 1.822 s sequential and 1.05 req/s against a comparable Firecrawl result; removing screenshot rendering and pooling browser connections account for the change. Scorch's default maximum concurrency is now higher than the four used here, which raises throughput further on this host but would no longer match Firecrawl's tested configuration.

## Scorch 0.8.0

The comparison above has not been repeated for `0.8.0`. On December 25, 2026, `0.8.0` was instead measured against the last build before its browser update, on the same four pages with both servers running and requests interleaved:

| Measured result | Before | `0.8.0` |
| --- | ---: | ---: |
| Sequential scrape latency, median (20 requests) | 0.528 s | 0.520 s |
| Parallel trial duration, median (5 trials of 8 requests, concurrency 4) | 1.594 s | 1.372 s |
| Resident memory after start-up | 30 MiB | 39 MiB |
| Resident memory after the workload | 102 MiB | 147 MiB |
| Peak resident memory | 119 MiB | 160 MiB |

The parallel difference is within the variation between runs; two other collections put the versions level. Memory here is process RSS after a 16-page corpus and the four-page workload, so it is not comparable with the cgroup figures above.

## Workload

Four public pages were used: Example Domain, Scrape This Site, Books to Scrape, and Quotes to Scrape's JavaScript page. Sequential latency is the pooled median of 12 balanced requests, three per URL. Parallel throughput is derived from the median of three balanced eight-request trials (two requests per URL per trial) at client concurrency four. Product and URL order were alternated. Both APIs had browser rendering forced with a 1 ms post-load wait and 30-second timeout; Firecrawl caching was disabled. Success required a successful API response, a 2xx/3xx page status, non-empty Markdown containing page-specific expected content, and, for Scorch, confirmation that Obscura rendered the page.

## Cache and stealth

A separate post-cache collection used the same four pages through the always-stealth browser path. Scorch conservatively excludes pages containing author scripts or inline event handlers, so only Example Domain was retained: its requested and background-warmed formats returned in 0.7–1.2 ms. The other three pages deliberately rerendered; twelve mixed warm requests had a 566 ms median, and the median eight-request trial was 2.237 s, or 3.58 req/s. Second requests to three script-free pages (Example Domain, httpbin HTML, and CERN's first website) completed in 1.1–1.4 ms. These warm-cache figures are not replacements for the cache-disabled comparison above. In three additional cache-disabled forced-render collections, stealth measured 662 ms sequential and 2.067 s per parallel trial, versus 676 ms and 2.200 s without stealth; disabling stealth was not faster on this workload.

## Measurement

Memory was sampled every 50 ms from cgroup v2 as `memory.current - inactive_file`, matching Docker's Linux working-set convention. Firecrawl values are simultaneous sums across its six running container cgroups; Scorch uses its own scope cgroup. Process counts come from recursive `cgroup.procs` and exclude threads. Docker/containerd daemons and shims, systemd, the benchmark client, build time, and the completed one-shot initializer are excluded. Results were collected on a 16-thread Ryzen 7 5825U host with 30.7 GiB RAM, Docker 29.6.2, and Compose 5.4.0. Public-network conditions and the small page sample make the timing figures host- and run-specific.
