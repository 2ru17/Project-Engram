---
id: ctf_ref_cybersecurity_standards_history
type: note
strand: CTF
category: Reference
topic: "Cybersecurity Standards Protocols and History"
status: completed
---

# Cybersecurity Standards Protocols and History

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Reference]] #[[Cybersecurity]] #[[Trivia]] #[[Standards]]

---

## Overview

Regional and academic Capture The Flag competitions regularly pair hands-on technical challenges with Cybersecurity History, Governance, Legal Compliance, and Network Protocol trivia. Grounded in [[Introduction to Cybersecurity]] and [[CSNETWK]], this reference consolidates landmark security incidents, Philippine statutory cybercrime frameworks, foundational risk-management models, well-known service ports, and cryptographic primitive baselines into an exam-ready study sheet.

## Landmark Security Incidents and Vulnerabilities

| Year | Incident / Vulnerability | Core Technical / Historical Significance |
| :--- | :--- | :--- |
| **1971** | **Creeper & Reaper** | Earliest experimental ARPANET self-replicating program ("I'm the creeper...") and its counter-program Reaper |
| **1986** | **Brain** | First widespread IBM PC (MS-DOS) boot-sector virus |
| **1988** | **Morris Worm** | First major internet worm (buffer overflow / `fingerd` / `sendmail`); catalyzed creation of CERT/CC |
| **2000** | **ILOVEYOU Worm** | VBScript mass-mailer originating in Manila; exposed legal gaps and accelerated passage of RA 8792 |
| **2003** | **SQL Slammer** | 376-byte UDP/1434 worm saturating global links in minutes via MS SQL Server buffer overflow |
| **2010** | **Stuxnet** | Sophisticated ICS/SCADA worm targeting Siemens Step7 PLCs in industrial control networks |
| **2014** | **Heartbleed (`CVE-2014-0160`)** | OpenSSL TLS heartbeat bounds-check omission leaking heap memory to remote peers |
| **2014** | **Shellshock (`CVE-2014-6271`)** | GNU Bash environment-variable function-definition parsing bug enabling remote command execution |
| **2017** | **WannaCry** | Global ransomware worm propagating via SMB `MS17-010`, halted initially via an unregistered kill-switch domain |
| **2020** | **SolarWinds (SUNBURST)** | Compromised build pipeline injecting backdoors into digitally signed enterprise Orion updates |
| **2021** | **Log4Shell (`CVE-2021-44228`)** | Apache Log4j2 unvalidated JNDI lookup expression evaluation leading to pre-auth RCE |
| **2024** | **XZ Utils (`CVE-2024-3094`)** | Multi-year open-source supply-chain backdoor in `liblzma` affecting OpenSSH (`sshd`), spotted via SSH login latency |

## Philippine Cybersecurity Statutory and Institutional Baseline

| Statute / Agency | Enactment | Primary Scope & Enforcement Mandate |
| :--- | :--- | :--- |
| **RA 8792** | 2000 | Electronic Commerce Act of 2000; legally recognized electronic documents/signatures post-ILOVEYOU |
| **RA 10173** | 2012 | Data Privacy Act of 2012; protects personal information, enforced by the **National Privacy Commission (NPC)** |
| **RA 10175** | 2012 | Cybercrime Prevention Act of 2012; defines offenses against CIA, computer-related fraud/forgery, and established **CICC** |
| **RA 10844** | 2016 | Department of Information and Communications Technology Act; established **DICT** and national cybersecurity coordination (**CERT-PH**) |

Law-enforcement cyber investigation units frequently referenced alongside **CICC** and **CERT-PH** include the **PNP-ACG** (Anti-Cybercrime Group) and **NBI-CCD** (Cybercrime Division).

## Core Security Models and Frameworks (High-Level)

- **CIA Triad:** **Confidentiality** (preventing unauthorized disclosure), **Integrity** (preventing unauthorized modification), and **Availability** (ensuring reliable authorized access), often extended with **Authenticity** and **Non-Repudiation**.
- **NIST Cybersecurity Framework (CSF 2.0):** Organizes organizational risk management across six core functions: **Govern**, **Identify**, **Protect**, **Detect**, **Respond**, and **Recover**.
- **Lifecycle & Threat Frameworks:** Adversary modeling frameworks (such as the **Cyber Kill Chain** and **MITRE ATT&CK**) group intrusion behaviors into high-level stages spanning **Initial Access & Reconnaissance**, **Execution & Persistence**, and **Exfiltration / Impact**, guiding defensive detection priorities.
- **Compliance & Risk Standards:** **ISO/IEC 27001** (Information Security Management System), **PCI DSS** (payment cardholder security), **GDPR** (EU data protection), and **HIPAA** (US healthcare data safeguards).

## Well-Known Network Ports and Cryptographic Baselines

| Port(s) | Protocol | Primary Service / Forensic Relevance |
| :--- | :--- | :--- |
| `20 / 21` | FTP | File Transfer Protocol (cleartext control/credentials unless FTPS) |
| `22` | SSH / SFTP / SCP | Encrypted remote administration & tunneling |
| `23` | Telnet | Unencrypted legacy terminal (cleartext captures in PCAPs) |
| `25 / 587` | SMTP | Mail transport (`587` authenticated submission) |
| `53` | DNS | Domain Name resolution (UDP standard; TCP zone transfers / large payloads) |
| `80 / 443` | HTTP / HTTPS | Web traffic (`443` wraps HTTP inside TLS) |
| `139 / 445` | SMB | Windows/Samba file sharing (object export target in PCAPs) |
| `389 / 636` | LDAP / LDAPS | Directory services authentication & enumeration |
| `3306 / 5432` | MySQL / PostgreSQL | Relational database protocol ports |
| `3389` | RDP | Remote Desktop Protocol |
| `6379` | Redis | In-memory key-value data store |

### Cryptographic Key and Digest Baselines

| Primitive Category | Legacy / Broken Parameters | Modern Recommended Baseline |
| :--- | :--- | :--- |
| **Hash Functions** | MD5 (128-bit), SHA-1 (160-bit) | SHA-256 (256-bit), SHA-512 (512-bit), SHA-3 |
| **Symmetric Ciphers** | DES (56-bit key, 64-bit block), RC4 | AES-128 / AES-256 (128-bit block) in AEAD (`GCM`), ChaCha20-Poly1305 |
| **Asymmetric RSA** | 512-bit or 1024-bit RSA without OAEP | 2048-bit+ (or 3072-bit) RSA with OAEP, or Ed25519 / X25519 ECC |

### TLS 1.3 (RFC 8446) 1-RTT Handshake and X.509 Inspection

Unlike TLS 1.2 (which required 2 round trips and permitted non-forward-secret static RSA key transport alongside CBC/RC4 ciphers), **TLS 1.3** completes key agreement in **1-RTT**, mandates ephemeral Perfect Forward Secrecy (ECDHE / X25519), restricts cipher suites exclusively to AEAD (`TLS_AES_128_GCM_SHA256`, `TLS_AES_256_GCM_SHA384`, `TLS_CHACHA20_POLY1305_SHA256`), and encrypts the server's X.509 certificate in transit:

```mermaid
sequenceDiagram
    participant Client
    participant Server
    Client->>Server: ClientHello + SNI + Ephemeral X25519 KeyShare
    Server-->>Client: ServerHello + Ephemeral X25519 KeyShare
    Note over Client,Server: Both derive Handshake Traffic Keys (PFS)
    Server-->>Client: EncryptedExtensions + X.509 Certificate + CertificateVerify + Finished
    Client->>Server: Finished + Encrypted Application Data (1-RTT)
    Server-->>Client: Encrypted Application Data (AEAD)
```

During CTF protocol audits and certificate forensics, inspect X.509 extensions, negotiated TLS 1.3 cipher suites, and raw ASN.1 DER structures directly via OpenSSL:

```bash
# Inspect full X.509 certificate fields, Subject Alternative Names (SAN), and signature algorithm
openssl x509 -in cert.pem -noout -text

# Probe a TLS 1.3 endpoint with SNI and inspect negotiated protocol/cipher suite
openssl s_client -connect host:443 -servername host -tls1_3 </dev/null

# Parse raw ASN.1 DER/PEM TLV structure (exposes custom OIDs and embedded UTF8String payloads)
openssl asn1parse -in cert.pem
```

> [!tip] 60-Second Triage Pipeline
> Audit live TLS parameters, extract Subject Alternative Names, inspect raw ASN.1 structures, and cross-check well-known port mappings locally in seconds:
>
> ```bash
> # 1. Fetch peer certificate with SNI and print subject, issuer, dates, and SANs
> openssl s_client -connect target.test:443 -servername target.test -tls1_3 </dev/null 2>/dev/null \
>   | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
>
> # 2. Dump ASN.1 printable/UTF8 strings from a PEM or DER certificate
> openssl asn1parse -in cert.pem | grep -iE "UTF8STRING|PRINTABLESTRING|IA5STRING"
>
> # 3. Offline well-known TCP/UDP port lookup directly from Linux /etc/services
> grep -E "\b(22|53|389|445|636|3389|6379)/(tcp|udp)\b" /etc/services
> ```

> [!warning] Classic CTF Pitfall
> **Missing `-servername` (SNI), TLS 1.2 vs. 1.3 Confusion, and RA 10173 vs. RA 10175 Mix-ups:**
> - Running `openssl s_client -connect host:443 -tls1_3` without `-servername host` omits the TLS Server Name Indication (SNI) extension; reverse proxies and multi-tenant servers then return a fallback default certificate instead of the challenge vhost's SAN certificate.
> - Do not conflate **RA 10173** (Data Privacy Act of 2012 -> enforced by **NPC**) with **RA 10175** (Cybercrime Prevention Act of 2012 -> established **CICC**), or **RA 10844** (DICT Act of 2016 -> **CERT-PH**).
> - Never assume TLS 1.3 supports static RSA key exchange decryption via a server's private key in Wireshark: TLS 1.3 mandates ephemeral PFS, requiring `SSLKEYLOGFILE` session secrets rather than the server RSA key.

> [!example] Worked Artifact Reconstruction
> **Scenario:** An offline protocol-audit challenge provides a PEM certificate `vault_cert.pem` captured from a TLS 1.3 handshake and asks for the concealed service verification flag embedded in its X.509 extension tree.
> 1. **Standard X.509 Triage:** Running `openssl x509 -in vault_cert.pem -noout -text` confirms a valid `TLS_AES_256_GCM_SHA384`-capable ECDSA P-256 certificate with `DNS:vault.engram.test` plus an unfamiliar custom OID `1.3.6.1.4.1.99999.1` rendered as raw hex bytes.
> 2. **ASN.1 DER Parsing:** Passing the certificate through `openssl asn1parse` decodes the TLV offset of the custom extension's inner `OCTET STRING` / `UTF8STRING` directly:
>
> ```bash
> openssl asn1parse -in vault_cert.pem -strparse 412
> # 0:d=0  hl=2 l= 22 prim: UTF8STRING        :ENGRAM{tls13_x509_san}
> ```

## Multiple Choice Questions

1. Which 2014 OpenSSL vulnerability (`CVE-2014-0160`) allowed remote clients to read up to 64 KiB of uninitialized server heap memory per malformed TLS heartbeat request?
    - **A)** Heartbleed
    - **B)** Shellshock
    - **C)** Log4Shell
    - **D)** WannaCry

2. [MSQ] Which statements accurately describe Philippine cybersecurity statutes and enforcement agencies? (Select all that apply)
    - **A)** **RA 10173** is the Data Privacy Act of 2012, enforced by the National Privacy Commission (NPC)
    - **B)** **RA 10175** is the Cybercrime Prevention Act of 2012, establishing the Cybercrime Investigation and Coordinating Center (CICC)
    - **C)** **RA 8792** is the Electronic Commerce Act of 2000 enacted following the ILOVEYOU incident
    - **D)** **RA 10844** banned all open-source cryptography libraries inside Linux distributions

3. Which sixth core function was formally added in **NIST CSF 2.0** alongside Identify, Protect, Detect, Respond, and Recover?
    - **A)** Govern
    - **B)** Exploit
    - **C)** Monetize
    - **D)** Decompile

4. [INPUT] What well-known TCP port number is reserved by default for encrypted HTTPS traffic?

5. [BLANK] Complete the cryptographic standard and historical vulnerability table:

| Subject / Vulnerability | Key Property / Detail | Classification |
| :--- | :--- | :--- |
| `CVE-2021-44228` (Log4Shell) | Unvalidated {{1}} lookup evaluation in Log4j2 | Pre-auth RCE |
| Legacy DES Block Cipher | 56-bit effective key / {{2}}-bit block size | Broken symmetric cipher |
| `CVE-2024-3094` (XZ Utils) | Supply-chain backdoor in `liblzma` affecting `sshd` | Supply-chain compromise |

6. Why are MD5 (128-bit) and SHA-1 (160-bit) prohibited for modern digital signatures and certificate issuance?
    - **A)** Practical collision generation attacks exist against both algorithms, breaking the integrity guarantee that two distinct documents cannot share the same digest
    - **B)** Neither MD5 nor SHA-1 accepts inputs containing lowercase letters
    - **C)** Both algorithms encrypt data reversibly using a 56-bit DES key
    - **D)** Modern browsers forbid any digest smaller than 2048 hexadecimal characters

7. When inspecting a multi-tenant HTTPS server with `openssl s_client -connect host:443 -tls1_3`, why can omitting `-servername host` return the wrong X.509 certificate?
    - **A)** Without the TLS SNI (`servername`) extension, a virtual-hosted server or reverse proxy cannot select the target hostname's certificate and serves its default fallback certificate
    - **B)** Omitting `-servername` forces OpenSSL to downgrade automatically to SSLv2
    - **C)** `-servername` is required to decrypt the server's private RSA key locally
    - **D)** OpenSSL strips all Subject Alternative Names unless `-servername` is passed

8. [MSQ] Which architectural improvements were mandated in **TLS 1.3 (RFC 8446)** compared to TLS 1.2? (Select all that apply)
    - **A)** 1-RTT standard handshake with encrypted server certificates in transit
    - **B)** Mandatory ephemeral Perfect Forward Secrecy (ECDHE / X25519) key exchange
    - **C)** Removal of static RSA key transport, RC4, SHA-1, and non-AEAD CBC cipher suites
    - **D)** Mandatory downgrade to 56-bit DES whenever port `443` is busy

9. [INPUT] Enter the exact case-sensitive CVE identifier assigned to the 2024 XZ Utils (`liblzma`) supply-chain backdoor affecting OpenSSH (`sshd`).

10. [BLANK] Complete the network port and OpenSSL CLI diagnostic mapping table:

| Protocol / Artifact | Default Port or Command | Diagnostic Purpose |
| :--- | :--- | :--- |
| LDAP / LDAPS | `389` / `636` | Directory authentication & enumeration |
| Redis in-memory store | TCP port {{1}} | Key-value cache service identification |
| X.509 raw TLV inspection | `openssl {{2}} -in cert.pem` | Decode ASN.1 DER structures and custom OIDs |

### Answer Key & Explanations

1. **A)** Heartbleed (`CVE-2014-0160`) omitted payload-length validation in OpenSSL's TLS Heartbeat extension, returning adjacent server heap memory. B, C, and D correspond to Bash, Log4j2, and SMB ransomware respectively.
2. **A, B, C)** RA 10173 (Data Privacy / NPC), RA 10175 (Cybercrime / CICC), and RA 8792 (E-Commerce Act) are core Philippine ICT/cyber statutes. D is false because RA 10844 created the DICT.
3. **A)** NIST CSF 2.0 elevated **Govern** to a top-level cross-cutting function overarching the original five functions. B, C, and D are fabricated.
4. **[443]** Standard HTTPS operates over TCP port `443` (and QUIC/HTTP3 over UDP `443`).
5. **[1: JNDI; 2: 64]** Log4Shell exploited unvalidated `JNDI` lookups, and DES operates on `64`-bit blocks with a 56-bit key.
6. **A)** Practical chosen-prefix collision attacks against MD5 and SHA-1 allow attackers to forge colliding certificates or payloads. B, C, and D are false.
7. **A)** Virtual-hosted TLS endpoints rely on the ClientHello SNI extension (`-servername`) to route to the matching certificate before HTTP headers are exchanged. B, C, and D are false.
8. **A, B, C)** RFC 8446 defines a 1-RTT handshake encrypting post-ServerHello messages, mandates ephemeral PFS, and restricts suites strictly to modern AEAD ciphers. D is false.
9. **[=CVE-2024-3094]** The 2024 XZ Utils `liblzma` supply-chain compromise is tracked under the exact identifier `CVE-2024-3094`.
10. **[1: 6379; 2: asn1parse]** Redis defaults to TCP port `6379`, and `openssl asn1parse` decodes raw ASN.1 DER/PEM tag-length-value structures.

## References & Navigation

- **Previous Topic:** [[CTF Signal-to-Pattern Quick Reference]]
- **Next Topic:** [[Universal Artifact Triage and Linux CLI]]
- **Related Notes:** [[Introduction to Cybersecurity]], [[Capture the Flag and Applied Security]], [[CSNETWK]], [[Hash Identification and Auditing]], [[CTF Cryptography and Visual Crypto]]
- **External References:** [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework), [OWASP Top 10 Project](https://owasp.org/www-project-top-ten/)
