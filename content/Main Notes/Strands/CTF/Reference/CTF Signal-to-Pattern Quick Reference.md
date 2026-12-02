---
id: ctf_ref_signal_to_pattern_quick_reference
type: note
strand: CTF
category: Reference
topic: "CTF Signal-to-Pattern Quick Reference"
status: completed
---

# CTF Signal-to-Pattern Quick Reference

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Reference]] #[[Cheatsheet]] #[[Triage and CLI]] #[[Methodology]]

---

## Overview

This cross-category reference index condenses the entire `CTF` strand into a rapid signal-to-pattern lookup guide for offline competitions and laboratory diagnostics. Rather than guessing specialized tools blindly, analysts match observable artifact signals—magic bytes, character alphabets, protocol hierarchies, HTTP headers, or binary symbols—directly to the corresponding diagnostic pipeline and monograph note. Every section links directly into the dedicated category notes covering **OSINT**, **Web Security**, **Forensics**, **Steganography**, **Cryptography**, **Misc**, **Reverse Engineering**, and **Memory Safety**.

## Master Signal-to-Category Decision Flow

```mermaid
flowchart TD
    A["New Artifact or Target Endpoint"] --> B{"Local File, Network URL, or Prompt?"}
    B -->|Prompt / Photo / Domain / Handle| C["OSINT (Metadata, Dorks, Certs, GEOINT)"]
    B -->|HTTP URL / Token / Source Code| D["Web Security (Headers, JWT, Sanitization)"]
    B -->|Raw Unknown File| E["3-Step Triage: file, strings, cat"]
    E --> F{"True Container / Signal?"}
    F -->|Image / Audio| G["Steganography & Carving"]
    F -->|PCAP / Disk / Archive / RAM| H["Forensics"]
    F -->|Text Encoding / Cipher / Hash| I["Cryptography & Misc"]
    F -->|ELF / PE / APK / Bytecode| J["Reverse Engineering & Binary Protections"]
```

## Cross-Category Signal Trigger Matrix

| Observed Signal / Trigger | Category | Primary Diagnostic Action | Deep Reference Note |
| :--- | :--- | :--- | :--- |
| Unknown binary / extension mismatch | Triage & CLI | `file`, `strings -n 6`, `exiftool`, `binwalk`, `xxd` | [[Universal Artifact Triage and Linux CLI]] |
| Handle, email, photo, domain, PDF | OSINT | `exiftool`, `whois`/`dig`, `crt.sh`, `&udm=14` dorks, Wayback | [[OSINT Methodology and Selector Pivoting]] |
| Street landmark, Plus Code, shadows | OSINT | Pre-map clue list, DD/DMS conversion, SunCalc | [[Geolocation Chronolocation and Document OSINT]] |
| `Server` header, `robots.txt`, `eyJ` JWT | Web Security | `curl -sI`, DevTools inspection, JWT decode & ownership check | [[Web Reconnaissance and Client-Side Analysis]] |
| SQL query, template, XML, path, URL fetch | Web Security | Check parameterization, canonical path containment, `shell=False` | [[Server-Side Vulnerabilities and Input Sanitization]] |
| PNG / BMP / GIF / JPEG visual anomaly | Steganography | `pngcheck -v`, `zsteg -a`, `steghide`/`stegseek`, alpha & `IHDR` | [[Image Steganography and Bit Planes]] |
| Appended EOF payload, WAV/MP3 tones | Steganography | `binwalk -e`, `foremost`, `dd bs=1`, `sox` spectrogram, `multimon-ng` | [[File Carving and Audio Forensics]] |
| `.pcap` / `.pcapng` traffic capture | Forensics | `capinfos`, `tshark -z io,phs`, `--export-objects`, `follow,tcp` | [[PCAP Network Forensics]] |
| `.zip`/`.dd`/`.raw`/`.git`/logs | Forensics | `bkcrack` (ZipCrypto), `mmls`/`fls`/`icat`, Volatility 3, `git log -p` | [[Archive Disk Memory and Log Forensics]] |
| Base alphabets, XOR, AES, `(n, e, c)`, shares | Cryptography | CyberChef Magic, `chepy`, `xortool`, `ImageChops`, RSA audit | [[CTF Cryptography and Visual Crypto]] |
| 32/40/64/128 hex or `$2y$`/`$6$`/`$argon2id$` | Cryptography | `hashid`, verify KDF/salt policy, `hashcat -m <mode>` | [[Hash Identification and Auditing]] |
| Floats, UTF-16 mojibake, invisible chars, QR | Misc | `struct.pack`, `[hex(ord(c))]`, `stegsnow`, `zbarimg` | [[Encoding Esoteric Formats and Barcode Recovery]] |
| Coupled bit equations, `rbash`/sandbox | Misc | Z3 `BitVec`, binary search oracle, `seccomp`/namespace model | [[Constraint Solving Oracle Logic and Sandbox Concepts]] |
| Native ELF, `.apk`, `.pyc`, `.wasm` | Reverse | `strings`, `ltrace`/`strace`, Ghidra, `jadx`, `wasm2wat` | [[Static and Dynamic Binary Analysis]] |
| Compiled ELF hardening audit | Binary Safety | `checksec` (`NX`, `Canary`, `PIE`, `RELRO`), ASan sanitizers | [[Memory Safety Protections and Vulnerability Classes]] |

## Essential One-Line CLI Lookup

```bash
# Universal first-pass inspection
file target && exiftool target && strings -n 6 target | head -n 30 && binwalk target

# Multi-encoding grep for active competition prefix (e.g., FLAG)
grep -rniE "FLAG\{" .
printf "FLAG{" | xxd -p
printf "FLAG{" | tr 'A-Za-z' 'N-ZA-Mn-za-m'

# Rapid decoding one-liners
echo "SGVsbG8=" | base64 -d
echo "48656c6c6f" | xxd -r -p
python3 -c 'import urllib.parse,sys; print(urllib.parse.unquote(sys.argv[1]))' "%48%69"

# PCAP & Archive quick sweeps
tshark -r cap.pcap -q -z io,phs
tshark -r cap.pcap --export-objects http,./http_out/
zipinfo -v archive.zip
```

> [!tip] 60-Second Triage Pipeline
> Execute a deterministic 4-command triage sweep on every unknown competition artifact before choosing any category-specific tool:
>
> ```bash
> # 1. Magic bytes + first 64 raw bytes (ignore filename extension completely)
> file artifact && xxd -l 64 artifact
>
> # 2. Metadata, embedded archive signatures, and printable string sweep
> exiftool artifact && binwalk artifact && strings -n 6 artifact | grep -iE "ENGRAM|flag|http|eyJ" | head -n 20
>
> # 3. Check multi-encoding flag prefixes (plain, hex, Base64, ROT13) across directory
> grep -rnE "ENGRAM\{|454e4752414d7b|RU5HUkFNe|RATENZ\{" .
> ```

> [!warning] Classic CTF Pitfall
> **Trusting Filename Extensions and Misclassifying Encodings as Hashes:**
> - Challenges routinely rename `.gz`, `.zip`, or `.pcapng` payloads to `.png` or `.bin`. Launching `zsteg` or `Ghidra` without checking `file` and the leading magic bytes (`1F 8B`, `50 4B 03 04`, `0A 0D 0D 0A`, `7F 45 4C 46`) wastes entire timeboxes on the wrong category.
> - A 32-character alphanumeric string is NOT automatically an MD5 digest—check whether every byte falls in printable ASCII hex (`0x20–0x7E`), Base32 (`A–Z2–7`), or URL-safe Base64 before invoking `hashcat`.

> [!example] Worked Artifact Reconstruction
> **Scenario:** A competition bundle drops a single file named `evidence.png` that fails to render in an image viewer.
> 1. **Magic Byte Triage:** Running `file evidence.png && xxd -l 16 evidence.png` reveals header `1f 8b 08 00` (**gzip compressed data**), not PNG (`89 50 4E 47`).
> 2. **Decompression & Signal Classification:** Decompressing via `gzip -dc evidence.png` outputs a single three-part dot-separated token starting with `eyJ`:
>    `eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJmbGFnIjoiRU5HUkFNe21hZ2ljX3RyaWFnZX0ifQ.`
> 3. **JWT Payload Decode:** Recognizing the `eyJ` JWT trigger from the Quick Reference matrix, decoding the middle Base64Url segment yields the flag immediately:
>
> ```bash
> echo "eyJmbGFnIjoiRU5HUkFNe21hZ2ljX3RyaWFnZX0ifQ==" | base64 -d
> # Output: {"flag":"ENGRAM{magic_triage}"}
> ```

## Multiple Choice Questions

1. When an unknown file fails to open as an image even though it carries a `.png` extension, which command should run first to verify its actual structure?
    - **A)** `file unknown.png` (followed by `xxd unknown.png | head` if truncated)
    - **B)** `steghide extract -sf unknown.png`
    - **C)** `hashcat -m 0 unknown.png`
    - **D)** `tshark -r unknown.png`

2. [MSQ] Which quick-reference pairings correctly match an observed CTF artifact signal to its primary analytical command? (Select all that apply)
    - **A)** PNG or BMP suspected of spatial LSB hiding -> `zsteg -a image.png`
    - **B)** Exposed `.git` snapshot missing working-tree files -> `git log --all -p` and `git fsck --lost-found`
    - **C)** Corrupted or incomplete QR finder square -> `zbarimg` after reconstructing corner alignment and quiet zone
    - **D)** `.pcapng` HTTP download trace -> `bkcrack -C cap.pcapng`

3. If a web challenge reveals a cookie starting with `eyJ...` containing three dot-separated Base64Url segments, which category workflow applies?
    - **A)** Decode header/payload claims and audit JWT signature verification (`alg: none`, weak `HS256` secret, or key confusion)
    - **B)** Mount the cookie via `mount -o ro,loop`
    - **C)** Generate a spectrogram via `sox`
    - **D)** Unpack the token using `upx -d`

4. [INPUT] Which CLI utility in the `tshark` / Wireshark suite summarizes packet count, capture duration, and link-layer encapsulation for a `.pcap` file in one command?

5. [BLANK] Complete the cross-category tool mapping table:

| Domain | Primary CLI Utility | Typical Artifact / Input |
| :--- | :--- | :--- |
| Disk Image Partitions | `mmls` | `.dd` / `.img` raw disk |
| Hash Family Detection | {{1}} | Unknown hex or `$6$` digest |
| Audio Spectrogram | {{2}} | `.wav` PCM audio track |

6. Why is consulting a signal-to-pattern matrix before invoking heavy tools (such as Ghidra or full-wordlist `hashcat`) critical during timeboxed evaluations?
    - **A)** Matching observed signals (headers, charsets, protocol hierarchies) prevents wasting time applying wrong-category solvers to simple encodings or metadata leaks
    - **B)** Ghidra automatically deletes original files if `strings` was not executed first
    - **C)** `hashcat` refuses to launch unless `tshark` is running in the background
    - **D)** Signal matrices decrypt AES-256 ciphertexts instantaneously

7. Inspecting an unlabeled binary file with `xxd -l 8 sample.dat` outputs `0a 0d 0d 0a ...`. Which container format and primary diagnostic suite match this magic header?
    - **A)** PCAPng network capture -> `capinfos` and `tshark`
    - **B)** PNG raster image -> `pngcheck` and `zsteg`
    - **C)** ZIP / OOXML archive -> `zipinfo` and `bkcrack`
    - **D)** 64-bit Linux ELF executable -> `checksec` and `ltrace`

8. [INPUT] A triage `strings` sweep surfaces the hexadecimal artifact `454e4752414d7b7472696167657d`. Decode the hex bytes into ASCII and enter the exact case-sensitive flag.

9. [MSQ] Which cross-category tool assignments from the Signal Trigger Matrix are accurate? (Select all that apply)
    - **A)** Compiled WebAssembly module (`.wasm`) -> `wasm2wat` disassembly
    - **B)** Android package (`.apk`) -> `jadx` Java decompilation
    - **C)** Network capture containing Windows file transfers (`.pcap`) -> `tshark -r cap.pcap --export-objects smb,./smb_out/`
    - **D)** Compiled ELF mitigation audit (`NX`, `Canary`, `PIE`, `RELRO`) -> `stegsnow -C`

10. [BLANK] Complete the file magic-byte triage lookup table:

| Leading Magic Bytes (Hex) | True Container Format | First-Pass Triage Utility |
| :--- | :--- | :--- |
| `89 50 4E 47` | {{1}} image | `pngcheck -v` / `zsteg -a` |
| `7F 45 4C 46` | {{2}} executable | `checksec` / `strings` / `ltrace` |
| `50 4B 03 04` | ZIP / OOXML / APK archive | `zipinfo -v` / `unzip` |

### Answer Key & Explanations

1. **A)** `file` checks magic bytes via `libmagic` regardless of extension, and `xxd` reveals truncated or altered headers. B, C, and D run wrong-category tools blindly.
2. **A, B, C)** `zsteg` sweeps PNG/BMP LSB planes, Git history tools recover deleted blobs/commits, and repairing QR finders enables `zbarimg` decoding. D is wrong because `bkcrack` targets ZipCrypto archives, not PCAP files.
3. **A)** `eyJ` (`{"` in Base64) signals a JSON Web Token requiring header/claim inspection and signature configuration auditing. B, C, and D apply to disk images, audio, and packed ELFs.
4. **[capinfos]** `capinfos` prints capture metadata, packet counts, timestamps, and link encapsulation type.
5. **[1: hashid/hash-identifier/nth; 2: sox/audacity/sonic-visualiser]** `hashid` (or `hash-identifier`) classifies digest signatures, and `sox` generates spectrograms cleanly from WAV streams.
6. **A)** Triaging signals first avoids burning a 20-minute timebox reversing a binary or cracking a hash when the clue sits in metadata, `strings`, or a reversible encoding. B, C, and D are false.
7. **A)** `0A 0D 0D 0A` is the Section Header Block magic for `.pcapng` captures, analyzed with `capinfos` and `tshark`. PNG starts with `89 50 4E 47`, ZIP with `50 4B 03 04`, and ELF with `7F 45 4C 46`.
8. **[=ENGRAM{triage}]** Converting each two-character hex pair (`45 4e 47 52 41 4d 7b 74 72 69 61 67 65 7d`) via `xxd -r -p` produces the exact case-sensitive string `ENGRAM{triage}`.
9. **A, B, C)** `wasm2wat` converts `.wasm` to WAT text, `jadx` decompiles `.apk` DEX bytecode, and `tshark --export-objects smb` extracts SMB files from captures. D is wrong because `checksec` (not `stegsnow`) audits ELF mitigations.
10. **[1: PNG; 2: ELF]** `89 50 4E 47` (`\x89PNG`) identifies PNG images, and `7F 45 4C 46` (`\x7fELF`) identifies Linux/Unix ELF binaries.

## References & Navigation

- **Previous Topic:** [[Python Jails AST Sandboxes and Bitwise Scripting]]
- **Next Topic:** [[Cybersecurity Standards Protocols and History]]
- **Related Notes:** [[Universal Artifact Triage and Linux CLI]], [[Offline Competition Workflow and Strategy]], [[OSINT Methodology and Selector Pivoting]], [[Web Reconnaissance and Client-Side Analysis]], [[PCAP Network Forensics]], [[CTF Cryptography and Visual Crypto]]
- **External References:** [CyberChef Project](https://gchq.github.io/CyberChef/), [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
