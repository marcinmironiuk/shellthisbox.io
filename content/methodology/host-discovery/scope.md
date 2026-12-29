---
title: "Understanding the scope"
weight: 1
---

Enter an IPv4 address from a report. A prefix describes the size of the network. A single address defaults to /32.

{{< guide-host-scope >}}

<details><summary>What does /24 mean?</summary><p>The first 24 of 32 bits identify the network. The remaining eight give 256 addresses. A prefix describes a block of addresses, not permission to test them.</p></details>

<details><summary>Why are only 254 usable?</summary><p>A conventional /24 reserves the network and broadcast addresses. A /31 point-to-point link uses both endpoints. A /32 identifies one address.</p></details>
