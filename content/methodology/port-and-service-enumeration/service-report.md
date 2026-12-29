---
title: "How to Read the Service & Version Report"
weight: 4
---

**Before reading** · Treat the port, identified service and reported version as separate observations. Confirm the version before drawing conclusions.

Illustrative service inventory

```shell-session
nmap -p 21,22,139,445,3632 -sC -sV -n -Pn 10.129.4.186 -oN tcp_services.nmap
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:28 EST
Nmap scan report for 10.129.4.186
Host is up (0.12s latency).

PORT     STATE SERVICE     VERSION
21/tcp   open  ftp         vsftpd 2.3.4
|_ftp-anon: Anonymous FTP login allowed (FTP code 230)
| ftp-syst: 
|   STAT: 
| FTP server status:
|      Connected to 10.10.15.106
|      Logged in as ftp
|      TYPE: ASCII
|      No session bandwidth limit
|      Session timeout in seconds is 300
|      Control connection is plain text
|      Data connections will be plain text
|      vsFTPd 2.3.4 - secure, fast, stable
|_End of status
22/tcp   open  ssh         OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)
| ssh-hostkey: 
|   1024 60:0f:cf:e1:c0:5f:6a:74:d6:90:24:fa:c4:d5:6c:cd (DSA)
|_  2048 56:56:24:0f:21:1d:de:a7:2b:ae:61:b1:24:3d:e8:f3 (RSA)
139/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)
445/tcp  open  netbios-ssn Samba smbd 3.0.20-Debian (workgroup: WORKGROUP)
3632/tcp open  distccd     distccd v1 ((GNU) 4.2.4 (Ubuntu 4.2.4-1ubuntu4))
Service Info: OSs: Unix, Linux; CPE: cpe:/o:linux:linux_kernel

Host script results:
|_smb2-time: Protocol negotiation failed (SMB2)
|_clock-skew: mean: 2h31m07s, deviation: 3h32m10s, median: 1m05s
| smb-os-discovery: 
|   OS: Unix (Samba 3.0.20-Debian)
|   Computer name: lame
|   NetBIOS computer name: 
|   Domain name: hackthebox.gr
|   FQDN: lame.hackthebox.gr
|_  System time: 2026-12-26T06:29:23-05:00
| smb-security-mode: 
|   account_used: guest
|   authentication_level: user
|   challenge_response: supported
|_  message_signing: disabled (dangerous, but default)

Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 52.49 seconds
```

Reading the output line by line:

```shell-session
nmap -p 21,22,139,445,3632 -sC -sV -n -Pn 10.129.4.186 -oN tcp_services.nmap
```
The command tests only the five TCP ports listed after `-p`. It runs Nmap's default scripts (`-sC`), requests service and version detection (`-sV`), skips DNS resolution (`-n`) and host discovery (`-Pn`), then saves the normal report to `tcp_services.nmap` (`-oN`).

```shell-session
Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-26 06:28 EST
Nmap scan report for 10.129.4.186
Host is up (0.12s latency).
```
The first line records the Nmap version and scan start time. The second names the target of the report. The third says Nmap received enough responses to report the host as up and shows the measured latency for this scan. It does not mean every service is available.

```shell-session
PORT     STATE SERVICE     VERSION
```
Read each following row from left to right: TCP port, observed state, identified service and reported software/version. A version string is a lead to verify, not proof of a vulnerability.

```shell-session
21/tcp   open  ftp         vsftpd 2.3.4
|_ftp-anon: Anonymous FTP login allowed (FTP code 230)
```
The first line reports an open FTP service on TCP port 21 and identifies it as `vsftpd 2.3.4`. 

> The indented script line reports that an anonymous login succeeded; FTP reply code `230` means the server accepted the login. It does not establish access to any particular file.

```shell-session
| ftp-syst:
|   STAT:
| FTP server status:
|      Connected to 10.10.15.106
|      Logged in as ftp
|      TYPE: ASCII
|      No session bandwidth limit
|      Session timeout in seconds is 300
|      Control connection is plain text
|      Data connections will be plain text
|      vsFTPd 2.3.4 - secure, fast, stable
|_End of status
```
`ftp-syst` is the script name; `STAT` is the FTP command whose response follows. `FTP server status` begins that response. `Connected to` identifies the client address as seen by the FTP server, while `Logged in as ftp` identifies the session account. `TYPE: ASCII` is the transfer mode. The next two lines report no bandwidth cap and a 300-second session timeout. The control and data lines say those connections are unencrypted. The `vsFTPd` line is the server's own banner. `_End of status` closes this script output; the `|` prefixes are Nmap's formatting, not separate services.

```shell-session
22/tcp   open  ssh         OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)
| ssh-hostkey:
|   1024 60:0f:cf:e1:c0:5f:6a:74:d6:90:24:fa:c4:d5:6c:cd (DSA)
|_  2048 56:56:24:0f:21:1d:de:a7:2b:ae:61:b1:24:3d:e8:f3 (RSA)
```
TCP port 22 is open and identified as SSH. The version field contains an OpenSSH release, a Debian package string and SSH protocol version 2.0. `ssh-hostkey` then lists two public host keys: their bit lengths (`1024` and `2048`), fingerprints and algorithms (`DSA` and `RSA`). These fingerprints identify keys presented by the server; they are not passwords or evidence that a specific account can log in.

```shell-session
139/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)
445/tcp  open  netbios-ssn Samba smbd 3.0.20-Debian (workgroup: WORKGROUP)
```
Both TCP ports are open and associated with Samba/SMB. The result on 139 gives a broad version range; the result on 445 gives a more specific reported package string. `WORKGROUP` is the reported workgroup name. Two open ports do not imply two separate Samba installations, and the reported version still needs confirmation.

```shell-session
3632/tcp open  distccd     distccd v1 ((GNU) 4.2.4 (Ubuntu 4.2.4-1ubuntu4))
Service Info: OSs: Unix, Linux; CPE: cpe:/o:linux:linux_kernel
```
The first line identifies an open service on TCP port 3632 and reports a `distccd` banner, including version and build information. `Service Info` summarizes Nmap's OS clues and a CPE identifier. These are service-derived hints, not an independently confirmed operating system.

```shell-session
Host script results:
|_smb2-time: Protocol negotiation failed (SMB2)
|_clock-skew: mean: 2h31m07s, deviation: 3h32m10s, median: 1m05s
```
`Host script results` starts findings attached to the host rather than one port row. `smb2-time` reports that its SMB2 negotiation failed; it does not explain why. `clock-skew` shows the script's calculated difference between remote and local time, including its spread. The large deviation means the mean should not be treated as a precise clock offset.

```shell-session
| smb-os-discovery:
|   OS: Unix (Samba 3.0.20-Debian)
|   Computer name: lame
|   NetBIOS computer name:
|   Domain name: hackthebox.gr
|   FQDN: lame.hackthebox.gr
|_  System time: 2026-12-26T06:29:23-05:00
```
`smb-os-discovery` names the script. Its following fields report the OS and Samba banner, computer name, an empty NetBIOS computer-name field, domain name, fully qualified domain name and remote system time. These are values returned or inferred through SMB, so an empty field means no value was shown in this report, not that the host has no name.

```shell-session
| smb-security-mode:
|   account_used: guest
|   authentication_level: user
|   challenge_response: supported
|_  message_signing: disabled (dangerous, but default)
```
`smb-security-mode` names another script. It reports the account context as `guest`, user-level authentication, support for challenge-response authentication and disabled message signing. The parenthetical warning is Nmap's wording; this line alone does not establish a working attack or access to a share.

```shell-session
Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 52.49 seconds
```
The first line confirms that service detection ran and gives Nmap's feedback link. The last line summarizes one scanned IP, one host reported up and the total scan duration. It does not add another service finding.

| Field | Meaning |
| --- | --- |
| `PORT` | The port number and transport protocol. |
| `STATE` | The reported port state at the time of observation. |
| `SERVICE` | The reported or inferred application protocol. |
| `VERSION` | The reported software name and version, when available. Verify against authorized inventory or documentation. |

| Concept | Meaning |
| --- | --- |
| Reported ports | Which ports are included in the service report. |
| Version detection | Reported software identification based on available response information. |
| Script results | Additional observations may appear in a report. Default scripts are not universally safe and their results need verification. |
| Saved report | Keep the detailed evidence for comparison with the service inventory. |

