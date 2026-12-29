---
title: "Ping test"
weight: 1
---

Copy the command below into your Linux lab terminal and run it. The page prepares the command but does not execute it. Note the responding address and the number of replies.

{{< guide-ping >}}

| Command part | Meaning |
| --- | --- |
| `ping` | Sends ICMP Echo Requests and reports any replies. |
| `-c 3` | Sends three requests, then prints a summary showing how many replies arrived. |
| `-W 2` | In Linux iputils, this sets a two-second reply timeout when no replies have arrived. If replies have arrived, ping uses a wait based on twice the round-trip time (RTT). |
| `{target}` | The destination IPv4 address from the Target IP field above. |

**Verify** · An echo reply from the assigned address confirms it responded at that moment. If all requests time out, record 'No ICMP reply'. Host reachability remains unconfirmed.
