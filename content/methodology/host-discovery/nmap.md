---
title: "Understanding Nmap"
weight: 2
---

Nmap reports what a computer can observe about a network. Host discovery asks whether a host appears reachable. A port scan asks about individual ports.

{{< guide-host-nmap-version >}}

This shows your local version. For a saved report, look at its first line instead.

{{< guide-host-nmap >}}

<details><summary>Why can two reports differ?</summary><p>Privileges and network paths affect what is visible. A local Ethernet report may include ARP replies. A SOCKS proxy alone doesn’t carry raw discovery probes.</p></details>
