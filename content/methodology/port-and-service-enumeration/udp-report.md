---
title: "How to Read the UDP Scan Report"
weight: 6
---

**Before reading** · Keep each UDP port together with its state. `open|filtered` is unresolved; a service name in this table does not confirm that an application answered.

Illustrative top-20 UDP scan output:

```shell-session
sudo nmap -sU --top-ports 20 -sV -n -Pn 10.129.4.186 -oN udp_top20.nmap
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:56 EST
Nmap scan report for 10.129.4.186
Host is up (0.0090s latency).

PORT      STATE         SERVICE      VERSION
53/udp    open|filtered domain
67/udp    open|filtered dhcps
68/udp    open|filtered dhcpc
69/udp    open|filtered tftp
123/udp   open|filtered ntp
135/udp   open|filtered msrpc
137/udp   open|filtered netbios-ns
138/udp   open|filtered netbios-dgm
139/udp   closed        netbios-ssn
161/udp   open|filtered snmp
162/udp   open|filtered snmptrap
445/udp   closed        microsoft-ds
500/udp   open|filtered isakmp
514/udp   open|filtered syslog
520/udp   open|filtered route
631/udp   open|filtered ipp
1434/udp  open|filtered ms-sql-m
1900/udp  open|filtered upnp
4500/udp  open|filtered nat-t-ike
49152/udp open|filtered unknown

Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 122.34 seconds
```

Reading the output line by line:

```shell-session
sudo nmap -sU --top-ports 20 -sV -n -Pn 10.129.4.186 -oN udp_top20.nmap
```
`sudo` supplies the privileges needed for this scan. `-sU` selects UDP, and `--top-ports 20` limits the scan to Nmap's 20 most common UDP ports. `-sV` requests service/version detection, `-n` skips DNS lookups, and `-Pn` skips host discovery and treats the target as up for scanning. `-oN` saves the normal report to `udp_top20.nmap`. Ports outside this selection were not tested by this command.

```shell-session
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:56 EST
Nmap scan report for 10.129.4.186
Host is up (0.0090s latency).
```
The first line records the Nmap version and scan start time. The second identifies the target. The third is Nmap's host status and reported latency. Because this command used `-Pn`, the status line by itself is not a separate host-discovery result.

```shell-session
PORT      STATE         SERVICE      VERSION
```
Each row gives a UDP port, its reported state, a service label, and any detected version. In this example, the `VERSION` column is empty for every port. For `open|filtered` rows, the service name is a port-based label, not a confirmed application or version. `closed` means Nmap received evidence that the UDP port was not accepting traffic during this scan.

| Report line | How to read it |
| --- | --- |
| `53/udp open\|filtered domain` | DNS-related port label; whether a service answered is unresolved. |
| `67/udp open\|filtered dhcps` | DHCP server port label; no DHCP server is confirmed. |
| `68/udp open\|filtered dhcpc` | DHCP client port label; no DHCP client response is confirmed. |
| `69/udp open\|filtered tftp` | TFTP port label; TFTP access is not confirmed. |
| `123/udp open\|filtered ntp` | NTP port label; no NTP response is confirmed. |
| `135/udp open\|filtered msrpc` | `msrpc` label; the application remains unidentified. |
| `137/udp open\|filtered netbios-ns` | NetBIOS name-service label; no name-service response is confirmed. |
| `138/udp open\|filtered netbios-dgm` | NetBIOS datagram label; no datagram service is confirmed. |
| `139/udp closed netbios-ssn` | UDP port 139 was reported closed; `netbios-ssn` is only the port label here. |
| `161/udp open\|filtered snmp` | SNMP port label; SNMP access is not confirmed. |
| `162/udp open\|filtered snmptrap` | SNMP trap port label; no trap receiver is confirmed. |
| `445/udp closed microsoft-ds` | UDP port 445 was reported closed. This says nothing about TCP port 445. |
| `500/udp open\|filtered isakmp` | `isakmp` label; protocol negotiation is not confirmed. |
| `514/udp open\|filtered syslog` | Syslog port label; no syslog listener is confirmed. |
| `520/udp open\|filtered route` | Routing-protocol label; no routing service is confirmed. |
| `631/udp open\|filtered ipp` | IPP port label; no print service is confirmed. |
| `1434/udp open\|filtered ms-sql-m` | `ms-sql-m` label; no application response or version is confirmed. |
| `1900/udp open\|filtered upnp` | UPnP port label; no UPnP response is confirmed. |
| `4500/udp open\|filtered nat-t-ike` | `nat-t-ike` label; no IKE exchange is confirmed. |
| `49152/udp open\|filtered unknown` | No service name was assigned; the port state is still unresolved. |

```shell-session
Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 122.34 seconds
```
The first line confirms that service detection ran, even though no version appears in the table. The last line summarizes one scanned IP, one host treated as up and 122.34 seconds of scan time. Overall, this report confirms no open UDP port: 18 are `open|filtered`, and two are `closed`.

| Concept | Meaning |
| --- | --- |
| UDP ports | UDP port numbers have their own namespace, separate from TCP. |
| Top ports | A report limited to popular ports provides partial coverage. Ports outside the selection remain unassessed. |
| `open\|filtered` | The report cannot distinguish an open port from a filtered port using the available evidence. |
| Service identification | A reported service name or version is an observation to verify. |
| Saved report | Record the tested protocol, coverage and exact results. |

