---
id: ctf_triage_offline_competition_workflow
type: note
strand: CTF
category: Triage and CLI
topic: "Offline Competition Workflow and Strategy"
status: completed
---

# Offline Competition Workflow and Strategy

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Triage and CLI]] #[[Methodology]] #[[OSINT]] #[[Web Security]]

---

## Overview

Effective performance in offline or air-gapped Jeopardy-style Capture The Flag competitions depends on deterministic preparation, disciplined artifact hygiene, and structured timeboxing rather than ad-hoc guesswork. When external cloud tools or network lookups are unavailable, every workstation must carry verified local binaries, offline encoding suites, wordlists, and reproducible workspace conventions. This guide outlines a genericized operational workflow spanning pre-contest verification, opening board triage across OSINT, Web, Forensics, and Crypto/Misc tracks, encoding-aware flag hunting, and clean handoff protocols.

## Pre-Event Offline Readiness Checklist

Verify local tool availability prior to entering an offline or restricted lab environment. Keep local copies of reference manuals (`man`, `tldr`, RFCs), standalone browser-based utilities (such as an offline `CyberChef` archive), and standard wordlists (`rockyou.txt`, `SecLists` discovery lists) on disk.

```bash
# Verify core diagnostic and analysis binaries before starting an offline lab
for tool in file strings xxd exiftool binwalk foremost tshark capinfos \
            zsteg steghide stegseek hashid hashcat john fcrackzip \
            7z curl nc openssl python3 sqlite3; do
  command -v "$tool" >/dev/null && printf "[OK]      %s\n" "$tool" || printf "[MISSING] %s\n" "$tool"
done
```

### Fedora (`dnf`) and Python Lab Environment Baseline

```bash
# Core system packages on Fedora Linux
sudo dnf install -y binwalk foremost perl-Image-ExifTool ffmpeg sox \
  wireshark-cli tcpdump john hashcat fcrackzip p7zip p7zip-plugins \
  nmap sqlite ImageMagick qpdf poppler-utils zbar vim-common pngcheck

# Python analysis libraries inside an isolated virtual environment
python3 -m venv ~/ctf-venv && source ~/ctf-venv/bin/activate
pip install pycryptodome sympy gmpy2 z3-solver pillow numpy xortool chepy beautifulsoup4
```

## Workspace Isolation and Evidence Integrity

Never modify original downloaded challenge artifacts directly. Carving, header repair, or careless decompression can overwrite evidence or introduce irreversible corruption.

```bash
# Structured per-category workspace layout
mkdir -p ~/ctf/{osint,web,forensics,crypto,stego,misc}/_downloads
cd ~/ctf/forensics && mkdir -p sample_case && cd sample_case

# Preserve baseline cryptographic digest before touching any artifact
cp ../../_downloads/artifact.bin ./working_copy.bin
sha256sum ../../_downloads/artifact.bin > SHA256SUMS
```

Maintain a lightweight `notes.md` inside every active directory recording:
1. **Artifact Baseline:** `file` output, SHA-256 checksum, observed dimensions/packet counts/headers.
2. **Eliminated Hypotheses:** Commands already run and their negative results (prevents redundant re-testing on handoff).
3. **Active Lead:** The next testable transformation, filter, or pivot.

> [!tip] 60-Second Triage Pipeline
> Bootstrap a clean per-challenge working directory, lock in evidence integrity, and run an encoding-aware flag sweep in one copy-pasteable sequence:
>
> ```bash
> mkdir -p case_01 && cp ../_downloads/artifact.bin case_01/work.bin && cd case_01
> sha256sum work.bin > SHA256SUMS && file work.bin | tee notes.md
> { strings -a -n 4 work.bin; strings -a -el -n 4 work.bin; } \
>   | grep -iE "ENGRAM\{|FLAG\{|454e4752414d7b|RU5HUkFNe|VOR1JBTX|FTkdSQU17" | head -n 20
> ```

## Challenge Lifecycle, Timeboxing, and Handoff

Jeopardy boards reward breadth and momentum first. Clear low-point warmups across all in-scope categories before committing deep focus to high-point puzzles.

```mermaid
stateDiagram-v2
    [*] --> OpeningSweep : "Catalog titles & point tiers"
    OpeningSweep --> ActiveTriage : "Claim Easy tier first"
    ActiveTriage --> SignalMatch : "Run first-pass commands"
    SignalMatch --> SolveAttempt : "Apply category playbook"
    SolveAttempt --> VerifiedFlag : "Output matches flag regex"
    SolveAttempt --> TimeboxExpired : "Budget hit without new lead"
    TimeboxExpired --> HandoffLogged : "Write 3-line status summary"
    HandoffLogged --> ActiveTriage : "Rotate to fresh eyes or new task"
    VerifiedFlag --> [*] : "Copy raw output & submit"
```

### Recommended Timeboxing & Point-Tier Allocation

| Difficulty Tier | Typical Point Band | Recommended Timebox | Escalation Action on Timeout |
| :--- | :--- | :--- | :--- |
| Easy / Warmup | 10% – 30% max points | 10 minutes | Log failed commands, switch tasks immediately |
| Moderate | 31% – 70% max points | 20 minutes | Pair-review hypotheses or swap categories |
| Hard / Multi-Stage | 71% – 100% max points | 30 minutes | Checkpoint state in `notes.md`; tackle after easy/moderate sweep |

### Category Signal Triage Matrix (OSINT, Web, Forensics, Crypto/Misc)

| Category | Initial Observation / Trigger | Immediate Diagnostic Action |
| :--- | :--- | :--- |
| **OSINT** | Handle, photo, domain, document, or timeline prompt | Extract EXIF/PDF metadata (`exiftool`, `pdfinfo`), isolate unique visual selectors, normalize timestamps to UTC, verify matches via two independent signals |
| **Web** | HTTP endpoint, cookie, JWT (`eyJ...`), template/query input | Inspect HTML source/JS bundles, check `robots.txt` and response headers (`curl -sI`), decode client tokens, verify parameter boundaries in proxy logs |
| **Forensics** | Unknown binary, archive, `.pcap`, disk `.img`, memory dump | Run `file` + `strings` + `binwalk` + `xxd`; check Wireshark Protocol Hierarchy or `tshark` HTTP/DNS exports; inspect `.git` history if exposed |
| **Crypto / Misc** | Base alphabet blob, hex stream, XOR output, `(n, e, c)`, audio/QR | Profile character set and entropy, grep encoded flag prefixes, test CyberChef Magic / `chepy`, check spectrogram or `zbarimg` |

> [!warning] Classic CTF Pitfall
> Two operational mistakes routinely sink offline scores: (1) **Single-alignment Base64 grepping**—searching only the 0-byte-aligned Base64 prefix (`ENGRAM{` -> `RU5HUkFNe`) misses flags that begin at byte offset $1 \pmod 3$ or $2 \pmod 3$ inside a larger encoded log or binary payload; and (2) **sunk-cost tunnel vision**—spending 60+ minutes stuck on one high-point challenge without logging dead ends while three 100-point warmups remain unsolved on the board. Never patch or carve the sole downloaded copy without first copying it and saving `SHA256SUMS`.

## Encoding-Aware Flag Hunting

Flags frequently sit in plaintext or single-layer encodings inside binaries, HTTP responses, PCAP payloads, or metadata comments. Because Base64 maps 3 input bytes to 4 ASCII characters, a known prefix such as `FLAG{` produces three distinct Base64 substrings depending on byte alignment ($0$, $1$, or $2$ bytes offset before the prefix).

| Offset ($k \bmod 3$) | Example Input Alignment (`FLAG{`) | Base64 Prefix Substring |
| :--- | :--- | :--- |
| $0$ | `FLAG{...` | `RkxBR3s` |
| $1$ | `xFLAG{...` | `RkxBR3` (shifted after 1st char) / `xRkxBR` (`BGx...` depending on prefix) |
| $2$ | `xxFLAG{...` | `RkxBR3` shifted by 2 bytes |

Generate exact multi-encoding search patterns dynamically from the active competition prefix (e.g., `FLAG`):

```bash
# Search raw ASCII, UTF-16LE, Hex, ROT13, and 3-alignment Base64 shifts of PREFIX{
PREFIX="FLAG"
HEX_P=$(printf "%s{" "$PREFIX" | xxd -p)
ROT_P=$(printf "%s{" "$PREFIX" | tr 'A-Za-z' 'N-ZA-Mn-za-m')

strings -n 4 working_copy.bin | grep -iE "${PREFIX}\{|$HEX_P|$ROT_P"
# Inspect all 3 Base64 byte-alignment prefixes for the target flag header
for pad in "" "A" "AA"; do
  printf "%s%s{" "$pad" "$PREFIX" | base64
done
```

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** An offline telemetry dump (`beacon.log`) contains a 40-character Base64 string:
>
> ```bash
> WEVOR1JBTXswZmZsMW4zX3QxbTNiMHhfdzFufQ==
> ```
>
> **Hypothesis:** Searching only the offset-0 Base64 prefix of `ENGRAM{` (`RU5HUkFNe`) returns zero matches because a 1-byte header prefix (`X`) precedes the flag, shifting `ENGRAM{` to byte alignment $1 \pmod 3$. Computing the three invariant Base64 alignment cores (`RU5HUkFNe` for offset 0, `VOR1JBTX` for offset 1, `FTkdSQU17` for offset 2) catches the shifted match immediately.
>
> **Exact Reconstruction Pipeline:**
>
> ```bash
> grep -oE "[A-Za-z0-9+/=]{20,}" beacon.log | grep -E "RU5HUkFNe|VOR1JBTX|FTkdSQU17" | base64 -d
> # Output: XENGRAM{0ffl1n3_t1m3b0x_w1n}
> # Recovered flag: ENGRAM{0ffl1n3_t1m3b0x_w1n}
> ```

### Submission Hygiene

Before submitting any candidate flag on a rate-limited scoreboard:
1. Copy directly from terminal or tool output rather than retyping characters (`0` vs `O`, `1` vs `l`).
2. Verify exact prefix casing, opening/closing braces (`{...}`), and absence of trailing newlines or quotes.
3. Confirm the decoded string is printable ASCII without leftover padding bytes.

## Multiple Choice Questions

1. Why must Base64 flag-prefix searches account for three different byte alignments ($0$, $1$, and $2$)?
    - **A)** Base64 randomly rotates its alphabet every three characters
    - **B)** Base64 encodes 3-byte (24-bit) blocks into 4 characters, so shifting the starting byte offset changes the resulting Base64 characters
    - **C)** Base64 appends three checksum bytes before every opening curly brace
    - **D)** UTF-8 encoding expands ASCII letters to three bytes each

2. [MSQ] Which practices preserve forensic integrity and collaboration efficiency during an offline CTF? (Select all that apply)
    - **A)** Recording a baseline `sha256sum` and working strictly on copied artifacts
    - **B)** Overwriting the single original file during header repair to save disk space
    - **C)** Logging tested commands and negative results in `notes.md` before a timebox handoff
    - **D)** Verifying required offline CLI tools and wordlists prior to disconnecting from external networks

3. What is the primary purpose of verifying a match via two independent signals in an OSINT investigation?
    - **A)** To bypass rate limits on public WHOIS servers
    - **B)** To eliminate false positives caused by handle collisions, spoofed EXIF timestamps, or generic landmarks
    - **C)** To automatically decrypt password-protected ZIP files found during reconnaissance
    - **D)** To convert geographic coordinates from Decimal Degrees to MGRS format

4. [INPUT] If a team enforces a 20-minute timebox on Moderate challenges and a 10-minute timebox on Easy challenges, how many total minutes elapse across 3 Easy timeouts and 1 Moderate timeout before handoff?

5. [BLANK] Complete the workspace and category triage mapping table:

| Signal Observed | Primary Category | Baseline Verification Command |
| :--- | :--- | :--- |
| HTTP response headers & `eyJ` token | {{1}} | `curl -sI <url>` |
| `.pcapng` packet capture | Forensics | {{2}} |
| `0-9a-f` even-length hex blob | Crypto / Misc | `xxd -r -p` |

6. When copying a discovered flag from terminal output into a competition platform with limited submission attempts, which pitfall most frequently causes valid flags to be rejected?
    - **A)** Submitting uppercase letters inside a lowercase prefix or including an extra trailing whitespace/newline
    - **B)** Running `sha256sum` on the downloaded artifact beforehand
    - **C)** Using `strings -n 6` instead of `strings -n 4`
    - **D)** Storing challenge files inside separate category subdirectories

7. [INPUT] What exact 4-character case-sensitive Base64 string encodes the 3-byte ASCII prefix `CTF` at byte alignment $0$?

8. [MSQ] Which artifact observations during an opening board sweep route the challenge immediately to the **Crypto / Misc** category rather than pure disk/network Forensics? (Select all that apply)
    - **A)** A text file providing large integers `n`, `e = 65537`, and `c`
    - **B)** An even-length string restricted strictly to `[0-9a-f]` hexadecimal characters
    - **C)** A raw `.pcapng` capture containing HTTP file uploads and DNS queries
    - **D)** A repeating-key XOR ciphertext paired with its Python encryption routine

9. [BLANK] Complete the encoding-aware flag hunting pattern table for the prefix `FLAG{`:

| Transformation | Shell Generator | Resulting Search Token |
| :--- | :--- | :--- |
| Lowercase Hexadecimal | `printf "FLAG{" \| xxd -p` | {{1}} |
| ROT13 Substitution | `printf "FLAG{" \| tr 'A-Za-z' 'N-ZA-Mn-za-m'` | {{2}} |
| Offset-0 Base64 | `printf "FLAG{" \| base64` | `RkxBR3s=` |

10. When handing off a timed-out Moderate challenge to a teammate, what must the 3-line `notes.md` summary include to prevent duplicated effort?
    - **A)** Artifact baseline (`file` output and SHA-256), eliminated hypotheses with exact commands already run, and the next testable lead
    - **B)** Only the challenge title and remaining competition clock
    - **C)** The entire binary payload pasted raw into Markdown
    - **D)** Confirmation that the original downloaded file was deleted after modification

### Answer Key & Explanations

1. **B**. Because Base64 packs 24-bit (3-byte) groups into four 6-bit Base64 digits, shifting a substring by 1 or 2 bytes changes bit boundaries. A, C, and D are false claims about Base64 and UTF-8.
2. **A, C, D**. Checksums + working copies protect original evidence, handoff logs prevent duplicate effort, and pre-checks ensure offline readiness. B destroys the clean baseline artifact.
3. **B**. Multi-signal corroboration prevents misattribution when usernames repeat across platforms or image metadata has been altered. A, C, and D describe unrelated operations.
4. **[50; 50 min; 50 minutes]** Three Easy timeouts consume $3 \times 10 = 30$ minutes, and one Moderate timeout consumes $20$ minutes, totaling $50$ minutes.
5. **[1: Web/Web Security; 2: capinfos/tshark]** Web endpoints and JWTs fall under Web Security triage, while `capinfos` (or `tshark`) provides baseline packet capture summaries.
6. **A**. Platform validators match flag strings strictly, so case mismatches or trailing whitespace/newlines cause rejections. B, C, and D do not affect submitted string formatting.
7. **[=Q1RG]** ASCII `C` (`0x43`), `T` (`0x54`), `F` (`0x46`) form the 24-bit sequence `01000011 01010100 01000110`, splitting into 6-bit indices `16` (`Q`), `53` (`1`), `17` (`R`), `6` (`G`) -> `Q1RG` (case-sensitive).
8. **A, B, D**. RSA tuples `(n, e, c)`, even-length hex streams, and XOR scripts are classic Crypto/Misc signatures, whereas `.pcapng` network captures belong to Forensics.
9. **[1: 464c41477b; 2: SYNT{]** ASCII `F`=`0x46`, `L`=`0x4c`, `A`=`0x41`, `G`=`0x47`, `{`=`0x7b` gives `464c41477b`, and shifting each letter of `FLAG` by 13 places yields `SYNT{`.
10. **A**. Documenting the verified baseline, failed commands/hypotheses, and active lead enables a teammate to resume cleanly without re-running dead ends. B, C, and D either omit actionable context or break evidence hygiene.

## References & Navigation

- **Previous Topic:** [[Universal Artifact Triage and Linux CLI]]
- **Next Topic:** [[Image Steganography and Bit Planes]]
- **Related Notes:** [[Capture the Flag and Applied Security]], [[Information Gathering and Reconnaissance]], [[Web Application Pentesting]]
- **External References:** [CyberChef Offline Releases](https://github.com/gchq/CyberChef/releases), [OverTheWire Wargames](https://overthewire.org/wargames/)
