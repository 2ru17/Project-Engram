---
id: ctf_triage_universal_artifact_cli
type: note
strand: CTF
category: Triage and CLI
topic: "Universal Artifact Triage and Linux CLI"
status: completed
---

# Universal Artifact Triage and Linux CLI

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Triage and CLI]] #[[Linux CLI]] #[[Digital Forensics]] #[[Artifact Triage]]

---

## Overview

Universal artifact triage establishes a deterministic first-pass inspection sequence for unknown files, logs, captures, and service endpoints in Jeopardy-style Capture The Flag (CTF) competitions and authorized security laboratories. Running low-risk read-only identification commands before invoking specialized tools prevents misdiagnosis caused by spoofed file extensions, terminal corruption from raw binary bytes, and wasted time on wrong solver categories. Mastery of POSIX shell pipelines, binary inspection utilities, compression unwinding, and raw socket/TLS probing bridges operating system fundamentals with applied forensics, OSINT metadata discovery, and web endpoint diagnostics.

## The Mandatory 3-Command Artifact Triage Workflow

Whenever an unknown artifact arrives, execute `file`, `strings`, and `cat` (in gated order) before running category-specific analyzers.

1. **`file <artifact>` (Magic-Byte & Structure Identification):** Reads header signatures (magic bytes), offset descriptors, and encoding markers via `libmagic` rather than trusting the filename extension. A file named `capture.png` may actually be a ZIP archive (`50 4B 03 04`), a gzip stream (`1F 8B 08`), or UTF-16 text.
2. **`strings <artifact>` (Safe Printable Extraction):** Scans raw binary streams for contiguous printable character sequences (default minimum 4 characters; `-n 6` reduces noise, `-el` extracts UTF-16LE Windows strings). Running `strings` first isolates embedded ASCII flags, URLs, compiler paths, or hints without passing raw terminal control sequences (`ESC`, `\x07`, `\x0f`) to the TTY.
3. **`cat <artifact>` (Gated Plain-Text Inspection):** Displays full contents only **after** `file` confirms an ASCII/UTF-8 text format (or on a small filtered slice). Running `cat` blindly on an unverified binary dumps non-printable bytes that can scramble terminal character sets, trigger ANSI escape spoofing, or flood scrollback buffers.

```mermaid
flowchart TD
    A["Unknown Artifact"] --> B["Step 1: file artifact"]
    B --> C{"Plain ASCII / UTF-8 Text?"}
    C -->|Yes| D["Step 3: cat / head / grep"]
    C -->|No| E["Step 2: strings -n 6 & strings -el"]
    E --> F["Extended Triage: exiftool, binwalk, xxd"]
    D --> G["Identify Encodings or Web/OSINT Clues"]
    F --> H{"Signature Match?"}
    H -->|Image / Audio| I["Route to Steganography"]
    H -->|PCAP / Disk / Archive| J["Route to Forensics"]
    H -->|Ciphertext / Hash| K["Route to Cryptography"]
```

### Extended 5-Command First-Pass Pipeline

Once the baseline 3-command check confirms the artifact is non-destructive, expand into the full 5-tool first pass:

```bash
# Non-destructive 5-command artifact sweep (work on a verified copy)
file artifact.bin
exiftool artifact.bin                  # Metadata, author tags, comments, GPS (OSINT/Stego)
strings -n 6 artifact.bin | head -n 40 # ASCII printable runs
strings -el artifact.bin | head -n 20  # UTF-16LE wide-character runs
binwalk artifact.bin                   # Embedded magic signatures & compressed streams
xxd artifact.bin | head -n 16          # First 256 bytes (header magic inspection)
xxd artifact.bin | tail -n 16          # Trailing bytes (appended payloads after EOF)
```

> [!tip] 60-Second Triage Pipeline
> Copy the challenge artifact to a scratch workspace and execute a unified single-pass fingerprint before branching into specialized solvers:
>
> ```bash
> cp -- "$TARGET" work.bin && sha256sum work.bin
> file -k work.bin && exiftool -a -u work.bin | head -n 25
> { strings -a -n 6 work.bin; strings -a -el -n 6 work.bin; } | grep -iE "ENGRAM|FLAG|http|pass|key" | head -n 25
> xxd work.bin | head -n 4 && echo "---" && xxd work.bin | tail -n 4 && binwalk work.bin
> ```

## Linux CLI Inspection Fundamentals

Authorized lab environments and forensic workspaces routinely store artifacts with adversarial or inconvenient naming conventions designed to break naive unquoted shell invocations.

### Handling Edge-Case Filenames

| Filename Class | Failure Mode in Naive Shell | Safe Diagnostic Pattern |
| :--- | :--- | :--- |
| Leading hyphen (`-secret`) | Parsed as a CLI option flag | `file ./-secret` or `cat -- -secret` |
| Embedded spaces (`my log.txt`) | Word-split into multiple paths | `cat "my log.txt"` or `cat my\ log.txt` |
| Hidden dotfiles (`.env`, `.git`) | Omitted by default `ls` and `*` globs | `ls -lah` and `find . -maxdepth 2 -name ".*"` |
| Control chars / non-ASCII | Invisible or un-typable in shell | `ls -qb` (C-escapes) or select via inode: `find . -inum <N> -exec file {} +` |

### Targeted Filesystem Discovery with `find`

Use `find` predicates to locate artifacts by metadata attributes while suppressing permission-denied noise (`2>/dev/null`):

```bash
# Locate regular files matching exact byte size, human-readable text, or special permissions
find . -type f -size 1033c 2>/dev/null
find . -type f -user labuser -group analysts -size +1k ! -executable 2>/dev/null
find / -perm -4000 -type f 2>/dev/null          # Audit SUID binaries on a host
find . -type f -exec file {} + | grep -i "ascii" # Classify all files by magic bytes
```

### Text Filtering, Aggregation, and Binary Hex Inspection

Combining `grep` (or ripgrep `rg`), `sort`, `uniq`, and binary offset tools compresses large logs or dumps into actionable leads:

```bash
# Case-insensitive recursive ERE search across hidden directories and files
grep -rniE "flag\{|secret|token|authorization" .

# Frequency distribution of unique lines (e.g., anomalous log entries or repeated tokens)
sort access.log | uniq -c | sort -rn | head -n 20

# Locate raw byte offsets of a hex or ASCII signature inside a binary container
grep -obUaP "\x50\x4b\x03\x04" container.bin
xxd -s 0x1A0 -l 64 container.bin        # Inspect 64 bytes starting at offset 0x1A0
hexdump -C container.bin | head -n 16   # Canonical hex + ASCII side-by-side dump
```

> [!warning] Classic CTF Pitfall
> Running bare `strings artifact.bin` silently misses two common flag storage patterns: (1) Windows/PowerShell/memory artifacts encoded in **UTF-16LE** (zero-padded 16-bit code units like `45 00 4E 00`), which require `strings -el`, and (2) non-loaded binary sections or trailing overlays on older/POSIX `strings` implementations unless `-a` (`--all`) is explicitly passed. Additionally, running raw `cat` on an untrusted file can print ANSI control sequences (`\x1b[2J`, `\r`) that visually overwrite or erase a real flag line—always inspect suspicious text files with `cat -v` or `xxd` when output looks unusually short or blank.

## Magic Bytes and Compression Unwinding

When extensions are stripped or forged, file headers and footers determine the true container format.

| Format | Leading Magic Bytes (Hex) | Trailer / Structural Marker | Primary Inspection Tool |
| :--- | :--- | :--- | :--- |
| PNG | `89 50 4E 47 0D 0A 1A 0A` | `49 45 4E 44 AE 42 60 82` (`IEND`) | `pngcheck -v`, `zsteg` |
| JPEG | `FF D8 FF` | `FF D9` (`EOI`) | `exiftool`, `steghide` |
| GIF | `47 49 46 38 37 61` or `39 61` | `3B` | `identify`, `convert` |
| ZIP / DOCX / APK | `50 4B 03 04` | `50 4B 05 06` (`EOCD`) | `unzip -l`, `7z l` |
| gzip | `1F 8B 08` | 4-byte CRC32 + ISIZE | `gzip -dc`, `zcat` |
| bzip2 | `42 5A 68` (`BZh`) | `17 72 45 38 50 90` | `bzip2 -dc` |
| xz | `FD 37 7A 58 5A 00` | `59 5A` (`YZ`) | `xz -dc` |
| POSIX tar | `75 73 74 61 72` at offset 257 | Two 512-byte zero blocks | `tar -tvf` |
| PDF | `25 50 44 46` (`%PDF`) | `%%EOF` | `pdfinfo`, `pdftotext` |
| ELF | `7F 45 4C 46` | Section headers (`e_shoff`) | `readelf -a`, `objdump` |
| PCAP / PCAPNG | `D4 C3 B2 A1` / `0A 0D 0D 0A` | End of packet records | `capinfos`, `tshark` |

### Unwinding Nested Compression Chains

Nested compression challenges wrap a single payload across alternating `gzip`, `bzip2`, `xz`, and `tar` layers. Always inspect `file` output on each decompressed stage rather than assuming extension order:

```bash
# Iterative safe decompression loop using file magic detection
cp payload.bin work.bin
while true; do
  ftype=$(file -b work.bin)
  case "$ftype" in
    *gzip*)  mv work.bin work.gz  && gzip -dc work.gz > work.bin && rm work.gz ;;
    *bzip2*) mv work.bin work.bz2 && bzip2 -dc work.bz2 > work.bin && rm work.bz2 ;;
    *XZ*)    mv work.bin work.xz  && xz -dc work.xz > work.bin && rm work.xz ;;
    *"tar archive"*) tar -xf work.bin && break ;;
    *) echo "Stopped at: $ftype" && break ;;
  esac
done
```

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** A challenge supplies `badge.png` (58 bytes), which fails to open in an image viewer and yields zero lines from plain `strings badge.png`.
>
> **Hex Inspection (`xxd badge.png | head -n 2`):**
>
> ```bash
> 00000000: 1f8b 0800 0000 0000 02ff 7365 f063 7067  ..........se.cpg
> ```
>
> **Hypothesis:** Bytes `1f 8b 08` identify a `gzip` stream rather than a PNG (`89 50 4E 47`). After decompressing, inspect the unwrapped magic bytes and check wide-character encodings if ASCII `strings` remains empty.
>
> **Exact Reconstruction Pipeline:**
>
> ```bash
> gzip -dc badge.png > stage1.bin
> xxd stage1.bin | head -n 1
> # 00000000: 4500 4e00 4700 5200 4100 4d00 7b00 6d00  E.N.G.R.A.M.{.m.
> strings -el stage1.bin
> # Recovered flag: ENGRAM{m4g1c_b34ts_3xt3ns10n}
> ```

## Socket, HTTP, and TLS Diagnostics

Diagnostic inspection extends beyond local files to network services, web endpoints, and TLS certificates encountered in lab environments and OSINT pivots:

```bash
# Raw TCP socket banner probe and scripted stdin interaction
nc -vz 127.0.0.1 9000
printf "PING\n" | nc -w 3 127.0.0.1 9000

# HTTP header & response diagnostics (subtle web/OSINT reconnaissance)
curl -sI https://example.org                   # Inspect Server, Set-Cookie, CSP headers
curl -sS -D - -o /dev/null https://example.org # Full response headers without body noise

# TLS handshake, certificate chain, and Subject Alternative Name (SAN) inspection
openssl s_client -connect example.org:443 -servername example.org </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

Notice how `openssl s_client` with `-servername` supplies the Server Name Indication (SNI) extension required by multi-tenant HTTPS virtual hosts, surfacing embedded hostnames and certificate metadata useful for both web troubleshooting and passive OSINT domain correlation.

## Multiple Choice Questions

1. Why should `file` and `strings` be executed before running `cat` on an unfamiliar challenge artifact?
    - **A)** `cat` automatically decompresses gzip streams and strips metadata headers
    - **B)** `file` verifies magic bytes regardless of extension, while `strings` prevents raw binary control bytes from corrupting the terminal
    - **C)** `strings` decrypts AES-encrypted payloads before `cat` prints them
    - **D)** `file` modifies incorrect filename extensions in place so `cat` can decode images

2. [MSQ] Which of the following shell invocations safely read a file named `-hidden.txt` without treating the leading hyphen as a flag? (Select all that apply)
    - **A)** `cat -hidden.txt`
    - **B)** `cat ./-hidden.txt`
    - **C)** `cat -- -hidden.txt`
    - **D)** `cat "-hidden.txt"`

3. Which command locates regular files inside the current directory tree whose exact size is 1,033 bytes while suppressing permission error messages?
    - **A)** `find . -type f -size 1033c 2>/dev/null`
    - **B)** `find . -type f -size 1033k 2>&1`
    - **C)** `grep -rl --size=1033 .`
    - **D)** `ls -la | awk '$5 == 1033'`

4. [INPUT] What are the first four hexadecimal magic bytes (uppercase, space-separated) that identify a standard ZIP archive, DOCX package, or APK container?

5. [BLANK] Complete the compression and binary inspection reference table:

| Signature (Hex) | Underlying Format | Diagnostic / Decompression Flag |
| :--- | :--- | :--- |
| `1F 8B 08` | {{1}} | `gzip -dc` |
| `42 5A 68` | bzip2 | {{2}} |
| `FD 37 7A 58 5A 00` | xz | `xz -dc` |

6. Why must `-servername <host>` typically be passed when inspecting an HTTPS endpoint using `openssl s_client -connect <host>:443`?
    - **A)** To bypass certificate signature verification in local lab environments
    - **B)** To transmit the TLS SNI extension so virtual-hosted servers present the matching domain certificate
    - **C)** To force TLS 1.0 downgrade for plaintext HTTP header dumping
    - **D)** To extract embedded PNG thumbnails from the server response

7. Which `strings` option extracts UTF-16 little-endian text commonly found inside Windows executables and memory artifacts?
    - **A)** `strings -n 16`
    - **B)** `strings -a`
    - **C)** `strings -el`
    - **D)** `strings -tx`

8. [INPUT] Running `grep -obUaP "\x50\x4b\x03\x04" bundle.bin` prints `4096:PK..`. What hexadecimal offset (prefixed with `0x`) should be passed to `xxd -s <offset> -l 32 bundle.bin` to inspect the embedded ZIP local file header?

9. [BLANK] Complete the binary identification and edge-case filename triage table:

| Artifact Observation | Root Format / Failure Mode | Safe CLI Inspection Command |
| :--- | :--- | :--- |
| Header begins with `7F 45 4C 46` | {{1}} | `readelf -a artifact.bin` |
| Plaintext file named `-dump.log` | Leading hyphen parsed as option flag | {{2}} |
| POSIX `tar` archive | Magic `75 73 74 61 72` at byte offset 257 | `tar -tvf archive.tar` |

10. Why is `strings -a` preferred over bare `strings` in portable cross-platform triage scripts when inspecting ELF or PE binaries?
    - **A)** Some `strings` implementations default to scanning only initialized/loaded data sections (`-d`), whereas `-a` forces a full-file byte scan across all sections and trailing overlays
    - **B)** Bare `strings` skips all uppercase ASCII characters unless `-a` is enabled
    - **C)** `-a` automatically decompresses embedded `gzip` and `bzip2` streams in memory
    - **D)** Bare `strings` truncates output at 512 bytes unless `-a` is passed

### Answer Key & Explanations

1. **B**. `file` inspects magic bytes independently of filename extensions, and `strings` outputs only printable sequences without emitting raw escape/control codes to the TTY. A, C, and D misrepresent `cat`, `strings`, and `file` behavior.
2. **B, C**. Prefixing `./` removes the leading `-` from argv[1], and `--` signals end-of-options parsing. Both A and D pass `-hidden.txt` as an option flag because quotes do not prevent getopt parsing.
3. **A**. In GNU `find`, the `c` suffix denotes exact bytes and `2>/dev/null` discards stderr. B searches 1,033 KiB, C uses a nonexistent `grep` flag, and D is non-recursive and parses `ls` formatting unreliably.
4. **[50 4B 03 04; 504B0304]** Standard ZIP local file headers start with `PK\x03\x04`, which translates in hexadecimal to `50 4B 03 04`.
5. **[1: gzip; 2: bzip2 -dc/bunzip2 -c]** `1F 8B 08` is the standard gzip deflate header, and `bzip2 -dc` (or `bunzip2 -c`) decompresses `BZh` streams to stdout.
6. **B**. Server Name Indication (SNI) tells a shared-IP TLS server which virtual host certificate to return during ClientHello. A, C, and D describe unrelated or incorrect TLS behaviors.
7. **C**. The `-el` flag selects 16-bit little-endian encoding in GNU `strings`. `-n 16` sets minimum length, `-a` scans the entire file, and `-tx` prints offsets in hexadecimal.
8. **[0x1000; 0x00001000]** Decimal `4096` equals $16^3 = 4096$, which is `0x1000` in hexadecimal.
9. **[1: ELF/ELF binary/ELF executable; 2: cat ./-dump.log/cat -- -dump.log]** `7F 45 4C 46` (`\x7fELF`) identifies an Executable and Linkable Format (ELF) binary, and prefixing `./` or passing `--` prevents `cat` from treating `-dump.log` as CLI option flags.
10. **A**. Older and POSIX-strict `strings` builds default to `-d` (initialized data sections only), potentially missing flags placed in custom sections or appended overlays; `-a` guarantees a complete raw-file scan. B, C, and D describe nonexistent `strings` behaviors.

## References & Navigation

- **Previous Topic:** [[Cybersecurity Standards Protocols and History]]
- **Next Topic:** [[Offline Competition Workflow and Strategy]]
- **Related Notes:** [[Capture the Flag and Applied Security]], [[Introduction to Offensive Security and Kali Linux]], [[PCAP Network Forensics]], [[Archive Disk Memory and Log Forensics]]
- **External References:** [OverTheWire Bandit Fundamentals](https://overthewire.org/wargames/bandit/), [GNU Coreutils & Linux Man Pages](https://man7.org/linux/man-pages/)
