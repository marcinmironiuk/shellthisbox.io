---
title: "Full TCP Port Scan"
weight: 1
---

Copy this command into your Linux lab terminal to discover open TCP ports before examining individual services.

{{< guide-ports >}}

| Command part | Meaning |
| --- | --- |
| `nmap` | Runs the network scanner. This command requests a TCP port scan. |
| `-p-` | Scans all 65,535 TCP ports instead of the default selection. |
| `--min-rate 1000` | Asks Nmap to send at least 1,000 probes per second. A high rate can reduce reliability on a slow or filtered network. |
| `-T4` | Uses the faster timing template named *aggressive*. |
| `-n` | Disables reverse DNS lookups for the target address. |
| `-Pn` | Skips host discovery and attempts the port scan even without an earlier response from the host. |
| `{target}` | The IPv4 address entered in the Target IP field above. |
| `-oN tcp_all.nmap` | Saves the normal, human-readable scan report to `tcp_all.nmap`. |
