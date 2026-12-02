---
id: ctf_forensics_pcap_network
type: note
strand: CTF
category: Forensics
topic: "PCAP Network Forensics"
status: completed
---

# PCAP Network Forensics

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Forensics]] #[[Network Forensics]] #[[Packet Analysis]] #[[Web Security]]

---

## Overview

Packet capture (`.pcap` / `.pcapng`) forensics reconstructs host-to-host and process-to-process communications from recorded link-layer frames, applying the protocol encapsulation mechanics of the [[Network Layer]] and [[Transport Layer]]. In authorized security labs and Capture The Flag investigations, analysts move systematically from macro-level protocol statistics to TCP stream reassembly, HTTP/SMB object carving, credential or token inspection, and covert channel decoding. Distinguishing cleartext application flows from anomalous DNS, ICMP, USB, or key-logged TLS captures isolates transferred payloads quickly without manually reading thousands of packets.

## First-Pass Capture Summary and Repair

Before filtering individual flows, validate container integrity and inspect the protocol distribution:

```bash
# Repair truncated headers or corrupted packet lengths on a working copy
pcapfix -d broken.pcap -o repaired.pcap

# Summarize packet count, capture duration, and data link encapsulation
capinfos capture.pcap

# Print Protocol Hierarchy Statistics (PHS) and TCP conversation byte totals
tshark -r capture.pcap -q -z io,phs
tshark -r capture.pcap -q -z conv,tcp
```

In Wireshark, the equivalent steps live under **Statistics > Protocol Hierarchy** and **Statistics > Conversations**. Protocol Hierarchy immediately reveals whether the investigation centers on HTTP file transfers, DNS queries, USB HID interrupts, or wireless 802.11 frames.

> [!tip] 60-Second Triage Pipeline
> Fingerprint capture health, protocol hierarchy, TCP conversations, exported HTTP objects, and cleartext auth/DNS indicators in one pass:
>
> ```bash
> capinfos cap.pcapng && tshark -r cap.pcapng -q -z io,phs && tshark -r cap.pcapng -q -z conv,tcp
> mkdir -p ./http_out && tshark -r cap.pcapng --export-objects http,./http_out/ && file ./http_out/* 2>/dev/null
> tshark -r cap.pcapng -Y "http.authorization || dns.flags.response == 0" \
>   -T fields -e frame.number -e http.authorization -e dns.qry.name | head -n 30
> ```

```mermaid
flowchart TD
    A["PCAP / PCAPNG File"] --> B["capinfos & Protocol Hierarchy"]
    B --> C{"Corrupted Header?"}
    C -->|Yes| D["pcapfix Repair Copy"]
    C -->|No| E["Triage Dominant Protocols"]
    D --> E
    E --> F["HTTP / FTP / SMB: Export Objects & Follow Stream"]
    E --> G["DNS / ICMP: Extract Query Labels or Payload Fields"]
    E --> H["TLS: Load Provided SSLKEYLOGFILE"]
    E --> I["USB / 802.11: Decode HID Reports or EAPOL"]
```

## Wireshark and `tshark` Display Filters

Do not confuse **capture filters** (BPF syntax such as `tcp port 80` used during live recording with `tcpdump`) with **display filters** (Wireshark/`tshark -Y` expressions evaluated against decoded protocol dissectors).

| Investigation Goal | Wireshark / `tshark -Y` Filter | Extracted / Visible Signal |
| :--- | :--- | :--- |
| HTTP state-changing requests | `http.request.method == "POST"` | Form logins, JSON APIs, multipart file uploads |
| Specific TCP conversation | `tcp.stream eq 0` | Isolates one 4-tuple socket stream end-to-end |
| Cleartext credential protocols | `ftp \|\| telnet \|\| smtp \|\| pop \|\| imap` | `USER`/`PASS` commands, mail attachments |
| DNS requests only | `dns.flags.response == 0` | Outbound domain lookups and subdomain exfiltration |
| TLS handshake inspection | `tls.handshake.type == 1` | SNI hostname, cipher suites, JA3 client fingerprint |
| Byte-level keyword search | `frame contains "FLAG"` | Matches raw ASCII substrings across any layer |
| USB HID interrupt transfers | `usb.transfer_type == 1` | Raw keyboard/mouse HID polling reports |

> [!warning] Classic CTF Pitfall
> Three recurring traps derail PCAP solves: (1) passing a Wireshark display filter (`http.request.method == "POST"`) to `tshark -f` (BPF capture filter) instead of `tshark -Y`, which fails immediately; (2) extracting DNS exfiltration queries without deduplicating retransmissions (`!seen[$1]++`) or filtering `dns.flags.response == 0`, which duplicates hex chunks and scrambles decoding; and (3) attempting to decrypt modern `ECDHE` TLS sessions with a static server RSA private key rather than locating a leaked `SSLKEYLOGFILE`.

## Stream Reassembly, Object Export, and Web Credential Triage

Because the [[Transport Layer]] segments application payloads across multiple TCP packets (uniquely demultiplexed by the 4-tuple $\langle \text{src IP}, \text{src port}, \text{dst IP}, \text{dst port} \rangle$), inspecting individual frames misses multi-packet transfers and HTTP responses.

```simulator:tcp-flow
TCP 3-Way Handshake & Stream Reassembly (4-tuple socket):
  Client -> Server : SYN (seq = x)
  Server -> Client : SYN-ACK (seq = y, ack = x + 1)
  Client -> Server : ACK (seq = x + 1, ack = y + 1)
  Data segments    : Ordered by seq; reassembled via follow,tcp,ascii,<id>
```

```bash
# Reassemble TCP stream 0 as ASCII (equivalent to Follow > TCP Stream in Wireshark)
tshark -r capture.pcap -q -z follow,tcp,ascii,0

# Export every HTTP-transferred file (GET responses and multipart POST bodies)
tshark -r capture.pcap --export-objects http,./exported_http/
file ./exported_http/*

# Extract HTTP hosts, URIs, cookies, and Authorization headers for web session triage
tshark -r capture.pcap -Y "http.request" -T fields \
  -e frame.number -e ip.src -e http.host -e http.request.uri \
  -e http.cookie -e http.authorization
```

When inspecting captured web authentication traffic:
- **HTTP Basic Authentication:** Appears as `Authorization: Basic <base64>` encoding `username:password` (reversible encoding, not encryption).
- **Session Cookies and JWTs:** Exposed cookies or Bearer tokens (`eyJ...`) in cleartext HTTP captures reveal client claims (`header.payload.signature`) and session identifiers.
- **Multipart File Uploads:** HTTP `POST` streams often transfer archives, scripts, or images inside `multipart/form-data` boundaries; export objects and immediately run `file` and `binwalk` on every recovered artifact.

## TLS Decryption in Authorized Lab Captures

Modern HTTPS sessions typically negotiate Ephemeral Elliptic-Curve Diffie-Hellman (`ECDHE`) cipher suites providing **Forward Secrecy**. Consequently, a server's static RSA private key **cannot** decrypt captured `ECDHE` traffic offline. Decryption in authorized labs requires the client's exported session secrets (`SSLKEYLOGFILE`, containing `CLIENT_RANDOM` / traffic secrets):

```mermaid
sequenceDiagram
    participant C as Client Process
    participant K as SSLKEYLOGFILE
    participant S as TLS Server
    participant W as Wireshark / tshark
    C->>S: ClientHello & KeyShare (ECDHE)
    S-->>C: ServerHello, Certificate, KeyShare
    Note over C,S: Shared session keys derived ephemerally
    C->>K: Write CLIENT_RANDOM + Session Secret
    C->>S: Encrypted HTTP Application Data
    K-->>W: Load keylog via tls.keylog_file
    W->>W: Decrypt TLS records in place
```

```bash
# Decrypt TLS flows inline via tshark using a captured SSLKEYLOGFILE
tshark -r tls_capture.pcapng -o tls.keylog_file:sslkeys.log -Y "http" -V
```

## Protocol Anomalies and Covert Channels

When protocol hierarchy reveals abnormal volume in non-file protocols (DNS, ICMP, USB), data may be smuggled inside protocol fields or inter-packet timings.

### DNS Exfiltration Reconstruction

Data encoded in hex or Base32 is frequently prepended as sequential subdomain labels (`<chunk>.exfil.example.org`). Extract outbound queries, deduplicate retransmissions while preserving order, strip the base domain, and decode:

```bash
tshark -r dns_exfil.pcap -Y "dns.flags.response == 0 && dns.qry.name contains \"exfil.example\"" \
  -T fields -e dns.qry.name | awk -F. '!seen[$1]++ {printf "%s", $1}' | xxd -r -p
```

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** Protocol Hierarchy (`tshark -r lab.pcap -q -z io,phs`) shows 92% UDP/DNS packets targeting `exfil.engram.lab`, with outbound query labels:
>
> ```bash
> 454e4752414d7b.exfil.engram.lab
> 454e4752414d7b.exfil.engram.lab
> 646e735f.exfil.engram.lab
> 706361707d.exfil.engram.lab
> ```
>
> **Hypothesis:** Even-length `[0-9a-f]` left-most labels carry a hex-encoded payload, and the second line is a DNS retry retransmission that must be deduplicated in arrival order before binary decoding.
>
> **Exact Reconstruction Pipeline:**
>
> ```bash
> tshark -r lab.pcap -Y 'dns.flags.response == 0 && dns.qry.name contains "exfil.engram.lab"' \
>   -T fields -e dns.qry.name | awk -F. '!seen[$1]++ {printf "%s", $1}' | xxd -r -p
> # Concatenated unique hex: 454e4752414d7b646e735f706361707d
> # Recovered flag: ENGRAM{dns_pcap}
> ```

### ICMP, Timing Channels, and USB HID Keyboards

- **ICMP / Header Covert Channels:** Inspect payload sizes (`data.len`), TTL distributions (`ip.ttl`), or inter-packet deltas (`frame.time_delta`) when ping traffic shows bimodal spacing (for example, short vs. long delays representing `0` and `1` bits).
- **USB HID Keyboard Captures:** Standard USB HID keyboard interrupt reports span 8 bytes, where byte `0` is the modifier bitmask (Shift `0x02` / `0x20`) and byte `2` is the USB HID Usage ID (`0x04`–`0x1D` map to `a`–`z`, `0x1E`–`0x27` map to `1`–`0`, `0x28` Enter, `0x2C` Space). Extract via `tshark -Y "usbhid.data" -T fields -e usbhid.data` and map each report deterministically.

## Multiple Choice Questions

1. Why does supplying a server's static RSA private key fail to decrypt modern captured TLS traffic in Wireshark when `ECDHE` cipher suites were negotiated?
    - **A)** `ECDHE` achieves forward secrecy by generating ephemeral session keys that are never encrypted under the server's static RSA key
    - **B)** Wireshark supports TLS decryption only for UDP-based QUIC connections
    - **C)** Static RSA keys encrypt only DNS queries, never HTTP payloads
    - **D)** `tshark` strips all TLS handshake packets during capture export

2. [MSQ] Which `tshark` flags accurately extract or reassemble application payloads from a `.pcapng` capture? (Select all that apply)
    - **A)** `tshark -r cap.pcap -q -z follow,tcp,ascii,3`
    - **B)** `tshark -r cap.pcap --export-objects http,./out`
    - **C)** `tshark -r cap.pcap -Y "http.request.method == POST"`
    - **D)** `tshark -r cap.pcap -f "http.request.method == POST"`

3. What is the key diagnostic difference between `tshark -q -z io,phs` and `tshark -q -z conv,tcp`?
    - **A)** `io,phs` displays a hierarchical breakdown of observed protocols, while `conv,tcp` lists per-4-tuple TCP endpoints and byte/packet counts
    - **B)** `io,phs` repairs corrupted PCAP headers, while `conv,tcp` decrypts WPA2 handshakes
    - **C)** `io,phs` exports HTTP files to disk, while `conv,tcp` converts timestamps to UTC
    - **D)** Both commands print identical output sorted by IP TTL

4. [INPUT] In an 8-byte standard USB HID keyboard interrupt report (`02 00 04 00 00 00 00 00`), byte index 0 holds the modifier bitmask `0x02` (Left Shift) and byte index 2 holds HID usage ID `0x04` (`a`). What single character does this report represent?

5. [BLANK] Complete the Wireshark/tshark network triage reference table:

| Protocol / Indicator | Display Filter | Primary Triage Action |
| :--- | :--- | :--- |
| Cleartext HTTP Basic Auth | `http.authorization` | Base64-decode credentials after `Basic ` |
| Outbound DNS lookups | {{1}} | Reassemble ordered subdomain labels |
| Raw TCP byte search | {{2}} | Locate cleartext markers across packet layers |

6. Why must `follow,tcp` stream reassembly be preferred over filtering individual TCP packets when reconstructing a multi-kilobyte HTTP file download?
    - **A)** Single packets contain fragmented TCP segments and omit sequence-ordered stream assembly across the 4-tuple connection
    - **B)** Individual packets strip IP source and destination addresses
    - **C)** `follow,tcp` automatically brute-forces ZIP passwords inside HTTP bodies
    - **D)** Wireshark hides HTTP headers unless TCP streams are reassembled

7. [INPUT] A cleartext HTTP request captured in a lab PCAP includes the header `Authorization: Basic YWRtaW46cGFzcw==`. What exact case-sensitive `username:password` credential string decodes from this header?

8. [MSQ] Which packet capture anomalies strongly suggest covert channel exfiltration or HID capture rather than standard bulk file transfers? (Select all that apply)
    - **A)** Sequential high-entropy hex or Base32 subdomains queried repeatedly toward one external domain (`dns.flags.response == 0`)
    - **B)** Bimodal inter-packet timing gaps (`frame.time_delta`) across uniform ICMP Echo Requests
    - **C)** A single TCP 3-way handshake (`SYN`, `SYN-ACK`, `ACK`) preceding a normal HTTP `200 OK` page fetch
    - **D)** Repeated 8-byte `usb.transfer_type == 1` interrupt transfers containing HID modifier and usage bytes

9. [BLANK] Complete the TLS keylog decryption and USB HID keyboard capture reference table:

| Forensic Task / Byte Position | Parameter / Value | Role |
| :--- | :--- | :--- |
| Offline `ECDHE` TLS decryption in `tshark` | `-o tls.keylog_file:` {{1}} | Supplies `CLIENT_RANDOM` session secrets |
| USB HID keyboard report byte index 0 | Modifier bitmask `0x02` / `0x20` | Signals Left or Right {{2}} key held |
| USB HID keyboard report byte index 2 | Usage ID `0x04` – `0x1D` | Maps pressed key to `a` – `z` |

10. When reconstructing hex-encoded DNS subdomain exfiltration with `tshark ... | awk -F. '!seen[$1]++ {printf "%s", $1}' | xxd -r -p`, why is the `!seen[$1]++` predicate essential?
    - **A)** It preserves first-seen arrival order while removing duplicate DNS retransmissions that would corrupt hex byte alignment
    - **B)** It sorts all subdomain hex chunks alphabetically before decoding
    - **C)** It decrypts DNS-over-HTTPS (DoH) payloads without a keylog file
    - **D)** It repairs corrupted `.pcapng` section headers automatically

### Answer Key & Explanations

1. **A**. With `ECDHE`, the RSA private key only authenticates the server signature; actual session keys derive from ephemeral Diffie-Hellman exchanges, requiring an `SSLKEYLOGFILE` for offline decryption. B, C, and D are false.
2. **A, B, C**. `follow,tcp,ascii`, `--export-objects http`, and `-Y` display filters operate on capture files cleanly. D fails because `-f` expects BPF capture filter syntax, not Wireshark display filter syntax.
3. **A**. `io,phs` outputs Protocol Hierarchy Statistics across encapsulation layers, whereas `conv,tcp` aggregates bidirectional TCP conversation statistics. B, C, and D misstate these statistics modules.
4. **[=A]** HID usage ID `0x04` maps to `a`, and modifier `0x02` (Left Shift) capitalizes it to `A` (case-sensitive).
5. **[1: dns.flags.response == 0; 2: frame contains "FLAG"/frame contains]** Filtering `dns.flags.response == 0` isolates outbound query names without duplicate responses, and `frame contains` scans packet bytes across protocol layers.
6. **A**. Application payloads exceeding the MSS span multiple TCP segments; TCP stream reassembly orders sequence numbers, handles retransmissions, and stitches contiguous payload bytes. B, C, and D are incorrect.
7. **[=admin:pass]** Base64-decoding `YWRtaW46cGFzcw==` yields `admin:pass` (case-sensitive), illustrating that HTTP Basic Authentication uses reversible encoding rather than encryption.
8. **A, B, D**. Sequential encoded DNS queries, bimodal ICMP inter-packet timing deltas, and 8-byte USB HID interrupt payloads are classic covert/capture signals; a normal TCP handshake + HTTP `200 OK` is routine traffic.
9. **[1: sslkeys.log/keylog.log/SSLKEYLOGFILE; 2: Shift]** `tshark -o tls.keylog_file:sslkeys.log` loads `SSLKEYLOGFILE` session keys for `ECDHE` decryption, and USB HID modifier bits `0x02`/`0x20` represent Left/Right `Shift`.
10. **A**. DNS clients frequently retransmit queries or duplicate labels across resolvers; `!seen[$1]++` drops repeated chunks without altering sequence order. B, C, and D misstate `awk` behavior.

## References & Navigation

- **Previous Topic:** [[File Carving and Audio Forensics]]
- **Next Topic:** [[Archive Disk Memory and Log Forensics]]
- **Related Notes:** [[Transport Layer]], [[Network Layer]], [[Applications]], [[Software and Network Security]], [[Universal Artifact Triage and Linux CLI]]
- **External References:** [Wireshark Documentation](https://www.wireshark.org/docs/), [Wireshark Display Filter Reference](https://www.wireshark.org/docs/dfref/)
