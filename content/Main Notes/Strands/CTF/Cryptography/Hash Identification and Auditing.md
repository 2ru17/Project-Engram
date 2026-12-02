---
id: ctf_crypto_hash_identification_auditing
type: note
strand: CTF
category: Cryptography
topic: "Hash Identification and Auditing"
status: completed
---

# Hash Identification and Auditing

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Cryptography]] #[[Password Hashing]] #[[Authentication]] #[[Web Security]]

---

## Overview

Cryptographic hash functions map arbitrary-length inputs to fixed-size digests that verify data integrity, authenticate messages, and protect stored credentials when combined with proper salts and slow Key Derivation Functions (KDFs). In forensic investigations and authorized credential audits, analysts distinguish raw fast digests from salted adaptive password hashes using structural signatures, modular crypt prefixes, and digest lengths. Understanding why raw general-purpose hashes (MD5, SHA-1, SHA-256) fail at scale against GPU-accelerated dictionary and rule-based auditing directly reinforces defensive password architecture covered in [[Password Hashing]] and [[Authentication Weakness Testing]].

> [!tip] 60-Second Triage Pipeline
> Classify any candidate digest first by checking for Modular Crypt Format (`$2y$`, `$6$`, `$argon2id$`) or three-part Base64Url JWT structure, then measuring raw hexadecimal length via `wc -c` and `hashid`. Confirm whether a salt or KDF cost factor is embedded before evaluating compliance against memory-hard storage policies.

## Cryptographic Hash Fundamentals and Construction Weaknesses

An ideal cryptographic hash function $H: \{0,1\}^* \to \{0,1\}^n$ satisfies three core properties:

1. **Preimage Resistance (One-Wayness):** Given digest $h$, finding any input $m$ such that $H(m) = h$ requires $\approx 2^n$ operations.
2. **Second-Preimage Resistance:** Given $m_1$, finding $m_2 \ne m_1$ with $H(m_2) = H(m_1)$ requires $\approx 2^n$ operations.
3. **Collision Resistance:** Finding *any* distinct pair $(m_1, m_2)$ with $H(m_1) = H(m_2)$ requires $\approx 2^{n/2}$ operations due to the Birthday Paradox (rendering 128-bit MD5 and 160-bit SHA-1 broken against collision generation).

### Length-Extension Vulnerability in Merkle-Damgard Digests

Classic Merkle-Damgard constructions (MD5, SHA-1, SHA-256) process padded message blocks iteratively through an internal compression state. If a web application naively authenticates messages using `H(secret || message)` instead of `HMAC(secret, message)`, the output digest equals the internal chaining state right after processing `secret || message || padding`. Knowing only `len(secret)` and the digest allows an attacker to append extra blocks (`suffix`) and compute `H(secret || message || padding || suffix)` without knowing `secret`. **HMAC** prevents length-extension via nested dual-key hashing ($\text{HMAC}(K, m) = H((K' \oplus \text{opad}) \parallel H((K' \oplus \text{ipad}) \parallel m))$).

```simulator:avalanche-crypto
Cryptographic Hash & Avalanche Effect Workbench:
  test:   Flip 1 input bit and measure output Hamming distance (~50%)
  focus:  Compare fast integrity digests against salted adaptive KDFs
  defend: Use HMAC for message auth and Argon2id for password storage
```

## Hash Signature Identification and `hashcat` Modes

Identify hash families before running any offline audit tool. Length in hexadecimal characters ($L_{\text{hex}} = n / 4$) differentiates unsalted digests, while Modular Crypt Format (MCF) or PHC string prefixes identify salted OS/application hashes cleanly:

```bash
# Identify candidate algorithms and corresponding hashcat/john identifiers
hashid '5f4dcc3b5aa765d61d8327deb882cf99'
hashid '$2y$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234'
```

| Signature / Prefix | Digest Size (Bits / Hex) | Algorithm / Format | `hashcat -m` Mode |
| :--- | :--- | :--- | :--- |
| 32 hex chars (`[0-9a-f]{32}`) | 128-bit / 32 hex | Raw MD5 | `0` |
| 32 hex chars (UTF-16LE MD4) | 128-bit / 32 hex | Windows NTLM | `1000` |
| 40 hex chars | 160-bit / 40 hex | Raw SHA-1 | `100` |
| 64 hex chars | 256-bit / 64 hex | Raw SHA-256 | `1400` |
| 128 hex chars | 512-bit / 128 hex | Raw SHA-512 | `1700` |
| `$1$<salt>$<hash>` | Variable MCF | md5crypt | `500` |
| `$2a$` / `$2b$` / `$2y$` | 60-char MCF | bcrypt (cost $2^c$ rounds) | `3200` |
| `$6$<salt>$<hash>` | Variable MCF | sha512crypt (Linux `/etc/shadow`) | `1800` |
| `$argon2id$v=19$...` | PHC string | Argon2id (memory-hard KDF) | `N/A` (high memory resistance) |
| `eyJ...eyJ...sig` | 3 Base64Url parts | JWT (`HS256` HMAC-SHA256) | `16500` |
| `$zip2$...` / `$RAR3$` / `$rar5$` | Archive extractor format | WinZip AES / RAR5 | `13600` / `13000` |

Notice that raw MD5 and NTLM share identical 32-character hex structure—context (Unix database vs. Windows SAM dump) or testing both modes distinguishes them.

```mermaid
flowchart TD
    A["Candidate Hash or Token"] --> B{"Has MCF Prefix (bcrypt 2y, sha512crypt 6, Argon2id) or JWT?"}
    B -->|Yes| C["Read Prefix & Parameters Directly"]
    B -->|No| D["Measure Hex Length (32/40/64/128) via hashid"]
    C --> E{"Adaptive Slow KDF (Argon2id / bcrypt)?"}
    D --> F["Fast Unsalted Digest (MD5 / SHA / NTLM)"]
    E -->|Yes| G["Verify Policy Only; Strong Passwords Resist Auditing"]
    E -->|No - Weak Config / Legacy| H["Targeted Authorized Audit (hashcat / john)"]
    F --> H
```

## Salt, Pepper, and KDF Resistance Mechanics

Fast cryptographic digests optimize throughput (billions of MD5/SHA-256 evaluations per second on modern GPUs), which is desirable for file checksums and catastrophic for password storage.

| Storage Mechanism | Precomputed Table Defense | Identical Password Defense | GPU / ASIC Resistance |
| :--- | :--- | :--- | :--- |
| **Unsalted Fast Hash** (MD5/SHA-256) | Vulnerable (Rainbow tables) | Vulnerable (Identical digests) | Poor (Billions of hashes/sec) |
| **Salted Fast Hash** (`SHA256(salt \|\| pw)`) | Protected (Unique per-user salt) | Protected (Distinct digests) | Poor (Still fast on GPUs) |
| **CPU-Hard KDF** (PBKDF2-HMAC-SHA256) | Protected | Protected | Moderate (Tunable iteration count) |
| **Blowfish KDF** (bcrypt) | Protected (128-bit embedded salt) | Protected | Good ($2^{\text{cost}}$ rounds; 72-byte input cap) |
| **Memory-Hard KDF** (Argon2id / scrypt) | Protected | Protected | Strong (Requires configurable RAM $m$ per thread) |

In Argon2id, work scales across three explicit parameters: time cost $t$ (iterations), memory cost $m$ (KiB of RAM per hash evaluation), and parallelism $p$ (lanes). Because GPUs have thousands of arithmetic cores but limited per-core fast SRAM, requiring $64\text{ MiB}$+ per evaluation severely bottlenecks parallel cracking throughput.

> [!warning] Classic CTF Pitfall
> Confusing 32-character hexadecimal digests causes wasted cycles when an artifact is UTF-16LE MD4 (NTLM) rather than raw MD5, or when trailing newlines (`\n`) accidentally get hashed during verification (`echo` instead of `printf '%s'`). Similarly, bcrypt silently truncates inputs beyond 72 bytes, creating unexpected equality collisions on long passphrases.

> [!example] Worked Artifact Reconstruction
> During an integrity audit of a legacy credential record containing a 64-character hex digest with no MCF prefix, the length immediately identifies an unsalted 256-bit digest rather than an adaptive KDF. Re-hashing candidate inputs without trailing newlines (`printf '%s' ... | sha256sum`) and comparing via `hmac.compare_digest` confirms digest validity (`ENGRAM{migrate_to_argon2id_kdf}`) while demonstrating why migration to Argon2id with unique per-user salts is necessary.

## Authorized Offline Auditing Workflows

When performing authorized password strength audits in isolated lab assessments or recovering encrypted challenge archives:

```bash
# 1. Dictionary attack (-a 0) against raw SHA-256 digests
hashcat -m 1400 -a 0 hashes.txt /usr/share/wordlists/rockyou.txt

# 2. Rule-based mutation (-r) applying common suffixes, capitalization, and substitutions
hashcat -m 0 -a 0 md5_hashes.txt custom_words.txt -r /usr/share/hashcat/rules/best64.rule

# 3. Mask attack (-a 3) for structured policy verification (e.g., 4 lowercase + 4 digits)
hashcat -m 1000 -a 3 ntlm.txt ?l?l?l?l?d?d?d?d

# 4. John the Ripper archive extraction + wordlist auditing
zip2john locked.zip > zip.hash
john --wordlist=/usr/share/wordlists/rockyou.txt zip.hash
```

For weak HMAC-SHA256 JWT secrets (`HS256`) encountered in web security labs, `hashcat -m 16500` audits signing secrets offline against a wordlist—demonstrating why short dictionary JWT secrets invalidate token integrity.

## Defensive Password Storage and Verification Mitigations

1. **Adopt Memory-Hard KDFs:** Default to **Argon2id** (minimum $19\text{ MiB}$ RAM, $t \ge 2$, $p = 1$ per OWASP guidelines) or **bcrypt** ($\text{cost} \ge 12$, checking UTF-8 byte lengths $\le 72$ bytes).
2. **Unique CSPRNG Salts:** Generate at least 128 bits of fresh randomness per user account via `os.urandom` / `crypto.randomBytes`; never reuse global static salts or derive salts deterministically from usernames.
3. **Optional Peppering:** Mix an application-wide secret **pepper** stored outside the database (HSM or environment secret manager) via HMAC prior to hashing so SQL injection database dumps alone cannot verify password guesses.
4. **Constant-Time Verification:** Compare derived digests using `hmac.compare_digest` (Python) or `crypto.timingSafeEqual` (Node.js) to eliminate byte-by-byte comparison timing side channels.

## Multiple Choice Questions

1. Why does a unique per-user cryptographic salt fail to protect weak passwords against a targeted single-account offline GPU attack on raw SHA-256?
    - **A)** Salts prevent precomputed rainbow tables across databases, but SHA-256 remains computationally cheap enough for GPUs to hash billions of guesses per second once the salt is read from the hash record
    - **B)** Raw SHA-256 automatically ignores any salt longer than 8 characters
    - **C)** Per-user salts force SHA-256 to collide on every second input byte
    - **D)** GPUs bypass salts by reversing SHA-256 algebraically

2. [MSQ] Which statements accurately describe **bcrypt** and **Argon2id** for defensive credential storage? (Select all that apply)
    - **A)** Argon2id constrains parallel GPU/ASIC auditing by enforcing configurable memory cost ($m$ KiB) alongside iteration time ($t$)
    - **B)** A bcrypt MCF string starting with `$2y$12$...` specifies a work factor of $2^{12}$ key-schedule rounds and embeds the salt
    - **C)** Bcrypt natively hashes arbitrarily long 512-byte passphrases without truncation
    - **D)** Both algorithms automatically resist SQL length-extension attacks because they are keyed symmetric block ciphers

3. Why does replacing naive `SHA256(secret || msg)` API authentication with `HMAC-SHA256(secret, msg)` eliminate length-extension vulnerabilities?
    - **A)** HMAC applies nested dual-padded hashing with `opad` and `ipad`, preventing an external party from resuming the inner Merkle-Damgard state to append arbitrary blocks
    - **B)** HMAC replaces SHA-256 with Base64 encoding so lengths are multiples of four
    - **C)** HMAC truncates every digest to 32 hexadecimal characters
    - **D)** HMAC encrypts the entire message using AES-ECB before hashing

4. [INPUT] How many hexadecimal characters represent an unsalted raw SHA-256 digest?

5. [BLANK] Complete the hash signature and `hashcat` mode mapping table:

| Hash Sample / Format | Algorithm | `hashcat -m` Mode |
| :--- | :--- | :--- |
| `$6$rounds=5000$salt$...` | sha512crypt | {{1}} |
| `eyJhbGciOiJIUzI1NiJ9...` | JWT (`HS256`) | {{2}} |
| `$2y$10$...` | bcrypt | `3200` |

6. When hashing passwords on a backend server, why is `hmac.compare_digest` (constant-time equality) preferred over standard `==` string equality during digest or token verification?
    - **A)** Standard `==` returns early on the first mismatched byte, leaking prefix agreement via response timing side channels
    - **B)** `hmac.compare_digest` automatically upgrades MD5 digests to Argon2id
    - **C)** Standard `==` cannot compare hexadecimal strings containing uppercase letters
    - **D)** Constant-time equality removes the need for a random salt

7. In `hashcat`, what does the attack mode flag `-a 3` combined with mask `?l?l?d?d` specify?
    - **A)** A mask (positional brute-force) attack testing two lowercase letters followed by two decimal digits
    - **B)** A dictionary attack reading four lines at a time from a wordlist
    - **C)** A rule-based mutation appending `?l?l` literally to every wordlist entry
    - **D)** A known-plaintext attack against legacy ZipCrypto archives

8. [INPUT] How many Blowfish key-schedule rounds correspond to a bcrypt work factor of `12` (`$2y$12$...`)?

9. Why does storing an application-wide **pepper** in an HSM or isolated secret manager strengthen password storage beyond database-stored per-user salts?
    - **A)** Read-only compromise of the database table alone does not reveal the pepper, preventing offline verification of password guesses against dumped hashes
    - **B)** Peppering eliminates the need to hash passwords altogether
    - **C)** Peppering reduces the SHA-512 digest length to 128 bits for faster indexing
    - **D)** Peppering forces client browsers to compute Argon2id inside CSS

10. Why do 32-character raw MD5 hashes and Windows NTLM hashes require contextual confirmation during triage?
    - **A)** Both produce 128-bit digests rendered as 32 hexadecimal characters, differing in underlying algorithm and UTF-16LE encoding
    - **B)** NTLM embeds a `$1$` MCF header whereas MD5 embeds `$6$`
    - **C)** Raw MD5 uses Base64Url padding while NTLM uses Base32
    - **D)** NTLM digests are always 64 hex characters long

### Answer Key & Explanations

1. **A)** Per-user salts defeat shared rainbow tables across accounts, but once an attacker reads the salt from the hash record, GPUs can evaluate billions of raw SHA-256 guesses per second against that single account. B, C, and D are false.
2. **A, B)** Argon2id enforces configurable memory hardness ($m$ KiB) alongside iteration count ($t$), and bcrypt `$2y$12$...` embeds the salt and executes $2^{12}$ key-schedule rounds. C is false because bcrypt truncates inputs at 72 bytes, and D is false because they are password KDFs rather than block ciphers.
3. **A)** HMAC computes $H((K' \oplus \text{opad}) \parallel H((K' \oplus \text{ipad}) \parallel m))$, wrapping the inner Merkle-Damgard state inside an outer keyed hash so attackers cannot extend $m$ without $K$. B, C, and D are false.
4. **[64]** SHA-256 produces a 256-bit digest, which encodes as $256 / 4 = 64$ hexadecimal characters.
5. **[1: 1800; 2: 16500]** In `hashcat`, mode `1800` audits Unix `sha512crypt` (`$6$...`) hashes and mode `16500` audits HMAC-based JWT (`HS256`/`HS384`/`HS512`) secrets.
6. **A)** Early-exit `==` string comparison leaks the index of the first differing byte via response latency; `hmac.compare_digest` compares all bytes in constant time. B, C, and D are false.
7. **A)** `hashcat -a 3` specifies a mask brute-force attack, where `?l` denotes lowercase ASCII letters (`a-z`) and `?d` denotes decimal digits (`0-9`). B, C, and D describe different attack modes.
8. **[4096]** Bcrypt work factor $c = 12$ performs $2^{12} = 4096$ Blowfish key-schedule rounds.
9. **A)** Because the pepper lives in an HSM or secret manager outside the database, a read-only database dump lacks the secret input needed to verify offline password guesses. B, C, and D are false.
10. **A)** Both MD5 and NTLM output 128-bit (32-hex-character) digests; NTLM hashes UTF-16LE passwords with MD4, so surrounding record syntax or source context is required to distinguish them. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[CTF Cryptography and Visual Crypto]]
- **Next Topic:** [[RSA Elliptic Curves and Lattice Attacks in CTF]]
- **Related Notes:** [[Password Hashing]], [[Authentication Weakness Testing]], [[Security & Authentication]], [[OS Basics and Cryptography]]
- **External References:** [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [Hashcat Wiki & Example Hashes](https://hashcat.net/wiki/doku.php?id=example_hashes)
