---
title: "How to read ping results"
weight: 2
---

Read one reply to see which request it answers. Then check the summary to see how many requests received a reply during the whole test.

Example output · one reply and the final summary

```shell-session
64 bytes from {target}: icmp_seq=1 ttl=64 time=1.42 ms
3 packets transmitted, 3 received, 0% packet loss
```

| Output field | Meaning |
| --- | --- |
| `icmp_seq=1` | This reply matches the first echo request sent by ping. |
| `ttl=64` | The reply arrived with a time-to-live value of 64. Each router along the return path reduces this value. |
| `time=1.42 ms` | The request and its reply took 1.42 milliseconds for the round trip. |
| `0% packet loss` | All three requests received replies during this test. |

### What if I receive no replies?

Example output · final summary with no replies

```shell-session
3 packets transmitted, 0 received, 100% packet loss
```

None of the three requests received an echo reply. The host may be offline, a network connection may be unavailable, or a firewall may be filtering ICMP traffic. Some lab environments block ICMP echo requests or replies by default. Host reachability remains unconfirmed.

### What does the reply TTL tell me?

Ping shows the TTL remaining when the reply reaches you. For example, a reply that starts at 64 and crosses two routers normally arrives with `ttl=62`. Several systems share the same starting value, and configuration can change it. The operating system therefore remains uncertain from TTL alone.

<details class="dm-more">
<summary>Learn more about TTL defaults</summary>

These are documented examples of typical initial IPv4 TTL values. Defaults vary across operating systems, Unix variants, and network devices. They may also differ by protocol or configuration.

| System and source | Initial TTL | What the default covers |
| --- | --- | --- |
| [Linux 6.12](https://docs.kernel.org/6.12/networking/ip-sysctl.html#ip-variables) | 64 | Outgoing IPv4 packets (ip_default_ttl). |
| [FreeBSD](https://cgit.freebsd.org/src/tree/sys/netinet/ip.h) | 64 | IPv4 default defined by IPDEFTTL. |
| [Apple Darwin (XNU)](https://github.com/apple/darwin-xnu/blob/main/bsd/netinet/ip.h) | 64 | IPv4 default defined by IPDEFTTL. |
| [Windows Server 2025](https://learn.microsoft.com/en-us/powershell/module/nettcpip/set-netipv4protocol?view=windowsserver2025-ps) | 128 | Default hop limit for outgoing IPv4 traffic (DefaultHopLimit). |
| [Oracle Solaris 11.4](https://docs.oracle.com/en/operating-systems/solaris/oracle-solaris/11.4/tuning/ttl-parameter-ipv4.html) | 255 | Outgoing ICMPv4 replies and errors. TCP, UDP and ICMP requests have separate settings. |

</details>

**Verify** · Compare the reply address with your target and record the counts from your own run. With 100% packet loss, no echo replies arrived. The cause remains unknown.
