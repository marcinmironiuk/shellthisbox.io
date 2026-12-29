---
title: "How to Read the TCP Scan Report"
weight: 2
---

**Before reading** · Read `PORT` and `STATE` together. Record the protocol and scan scope; `filtered` does not mean `closed`.

Illustrative port-state output:
```shell-session
nmap -p- --min-rate 1000 -T4 -n -Pn 10.129.4.186 -oN tcp_all.nmap
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:14 EST
Nmap scan report for 10.129.4.186
Host is up (0.0072s latency).
Not shown: 65530 filtered tcp ports (no-response)
PORT     STATE SERVICE
21/tcp   open  ftp
22/tcp   open  ssh
139/tcp  open  netbios-ssn
445/tcp  open  microsoft-ds
3632/tcp open  distccd

Nmap done: 1 IP address (1 host up) scanned in 113.48 seconds
```

Reading the output line by line:

```shell-session
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:14 EST
```

This line is the scan header showing the Nmap version used along with the exact date, time, and time zone when the scan started.

```shell-session
Nmap scan report for 10.129.4.186
```
This line identifies the target host (IP address, or hostname when -n is not used) that the following scan results belong to.

```shell-session
Host is up (0.0072s latency).
```
This line indicates that the target host is considered reachable, with an average round-trip response time of 7.2 milliseconds (0.0072 seconds).

```shell-session
Not shown: 65530 filtered tcp ports (no-response)
```
This line means that 65,530 TCP ports did not return a clear response (such as SYN-ACK or RST), so Nmap classified them as filtered and hid them from the table to keep the report readable.

```shell-session
PORT     STATE SERVICE
21/tcp   open  ftp
22/tcp   open  ssh
139/tcp  open  netbios-ssn
445/tcp  open  microsoft-ds
3632/tcp open  distccd
```
This table lists each open TCP port along with its state and the default service name Nmap guesses from its port lookup table (which should be confirmed later with -sV).

```shell-session
Nmap done: 1 IP address (1 host up) scanned in 113.48 seconds
```

| State | Meaning |
| --- | --- |
| `open` | A network application appears to be accepting traffic on that port. |
| `closed` | The port is reachable but no listening application was reported. |
| `filtered` | The available evidence cannot establish whether the port is open or closed. Filtering or other network conditions can affect the result. |
| `open\|filtered` | The available evidence cannot distinguish an open port from a filtered port. |


