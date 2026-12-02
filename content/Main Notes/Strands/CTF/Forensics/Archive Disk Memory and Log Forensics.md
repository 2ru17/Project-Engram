---
id: ctf_forensics_archive_disk_memory_log
type: note
strand: CTF
category: Forensics
topic: "Archive Disk Memory and Log Forensics"
status: completed
---

# Archive Disk Memory and Log Forensics

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Forensics]] #[[Disk Forensics]] #[[Memory Forensics]] #[[Log Analysis]]

---

## Overview

Host and artifact forensics span four persistent and volatile evidence layers: compressed archives, raw disk/filesystem images, RAM captures, and system/application logs. Because deleted files, version-control commits, and process command lines often outlive visible user interfaces, methodical extraction recovers evidence without relying on guesswork. Integrating concepts from [[CSOPESY 08 - Main Memory]] and [[CSOPESY 09 - Virtual Memory]] with Sleuth Kit filesystem traversal, Volatility 3 memory inspection, Git object-graph recovery, and structured log correlation equips analysts to reconstruct host timelines cleanly.

## Archive Inspection, Nesting, and Known-Plaintext Concepts

Archive challenges often conceal hints inside header comments, nest dozens of alternating archive formats, or rely on legacy encryption algorithms.

```bash
# Inspect archive file listings and embedded comments without full extraction
zipinfo -v archive.zip | grep -i -E "comment|method|enc"
unrar l archive.rar
7z l archive.7z

# Automated multi-layer archive unwinding (using extracted filename discovery)
mkdir -p work_unpack && cp layer1.zip work_unpack/ && cd work_unpack
cur="layer1.zip"
while [ -f "$cur" ]; do
  7z x -y "$cur" -o./stage >/dev/null 2>&1 || break
  next=$(ls -1 ./stage | head -n 1)
  [ -n "$next" ] && mv "./stage/$next" . && rmdir ./stage && rm -f "$cur" && cur="$next" || break
done
```

### Legacy ZipCrypto Known-Plaintext Weakness (`bkcrack`)

Legacy **ZipCrypto** (PKZIP stream cipher) derives an internal 96-bit state (`key0`, `key1`, `key2`) that is vulnerable to Biham-Kocher known-plaintext cryptanalysis whenever an analyst knows at least **12 contiguous plaintext bytes** (with 8+ contiguous bytes) of an encrypted entry—such as a standard PNG `IHDR` prefix (`89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52`) or XML header stored inside the same archive:

```bash
# Recover ZipCrypto internal keys given >=12 known plaintext bytes of an encrypted entry
bkcrack -C encrypted.zip -c target.png -p known_png_header.bin
```

Unlike ZipCrypto, **WinZip AES-256** uses PBKDF2-HMAC-SHA1 and AES-CTR, preventing known-plaintext key recovery and requiring strong passphrases for confidentiality.

> [!tip] 60-Second Triage Pipeline
> Sweep archive encryption headers, disk partition tables, memory process trees, Git object graphs, and rotated logs without modifying source evidence:
>
> ```bash
> zipinfo -v arch.zip 2>/dev/null | grep -iE "comment|method|enc"
> mmls disk.img 2>/dev/null
> vol -f memory.raw windows.pstree 2>/dev/null | head -n 30
> git log --all --oneline -n 20 2>/dev/null && git fsck --lost-found 2>/dev/null
> zgrep -iE "ENGRAM|FLAG|Failed password|\.\./" *.log* 2>/dev/null | head -n 25
> ```

## Filesystem and Disk Image Forensics (Sleuth Kit)

Raw disk images (`.dd`, `.img`, `.raw`, `.E01`) contain partition tables (MBR or GPT) followed by filesystem volumes (`ext4`, `NTFS`, `FAT32`). Before reading files or recovering deleted entries, determine the volume's starting sector offset via `mmls` (or `fdisk -l`).

$$\text{Byte Offset} = \text{Start Sector} \times \text{Sector Size (typically } 512\text{ bytes)}$$

```mermaid
flowchart TD
    A["Disk Image (.dd / .img)"] --> B["mmls disk.img (Find Partition Offset)"]
    B --> C["fls -r -o OFFSET disk.img (Enumerate Active & Deleted *)"]
    B --> D["mount -o ro,loop,offset=OFFSET*512 (Live Browse)"]
    C --> E["icat -o OFFSET disk.img INODE (Recover File)"]
    C --> F["blkls -o OFFSET disk.img (Inspect Unallocated Slack)"]
    D --> G["Check .bash_history, SQLite DBs, NTFS ADS"]
```

```bash
# 1. Identify partition table layout and starting sector (e.g., sector 2048)
mmls disk.img

# 2. Recursively list files including deleted entries (marked with *)
fls -r -o 2048 disk.img

# 3. Extract a specific file (active or deleted) by inode number, or recover all deleted files
icat -o 2048 disk.img 1234 > recovered_artifact.bin
tsk_recover -o 2048 disk.img ./recovered_tree/

# 4. Read-only kernel loop mount (never mount rw on original evidence)
sudo mount -o ro,loop,offset=$((2048 * 512)) disk.img /mnt/forensic_ro
```

High-value host artifacts inside mounted filesystems include shell histories (`.bash_history`, `.zsh_history`), browser SQLite stores (`places.sqlite` queried via `sqlite3`), NTFS Alternate Data Streams (`file.txt:hidden_stream` shown in `fls`), and unallocated block slack (`blkls`).

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** A raw 64 MiB disk image (`evidence.dd`) shows an empty user home directory when mounted normally, so Sleuth Kit metadata inspection is run directly on the partition offset.
>
> **Sleuth Kit Triage Output:**
>
> ```bash
> mmls evidence.dd
> # 002:  000:000   0000002048   0000131071   0000129024   Linux (0x83)
> fls -r -o 2048 evidence.dd | grep "\*"
> # r/r * 13: .secret.txt
> ```
>
> **Hypothesis:** The `*` marker flags inode `13` (`.secret.txt`) as unallocated/deleted, meaning its directory entry and data blocks remain intact for direct extraction via `icat`.
>
> **Exact Reconstruction Pipeline:**
>
> ```bash
> icat -o 2048 evidence.dd 13 | tee recovered.b64
> # RU5HUkFNe2ljYXRfcmVjb3ZlcmVkX2lub2RlXzEzfQ==
> base64 -d recovered.b64
> # Recovered flag: ENGRAM{icat_recovered_inode_13}
> ```

## Memory Forensics Basics (Volatility 3)

Volatile RAM captures expose running processes, decrypted clipboard strings, network sockets, and injected memory regions absent from disk. Volatility 3 replaces legacy static OS profiles with **Intermediate Symbol Tables (ISF)** JSON files: Windows dumps resolve kernel structures dynamically from embedded PDB GUIDs, whereas Linux memory images require an explicit kernel-matched ISF symbol table.

| Volatility 3 Plugin | Forensic Purpose |
| :--- | :--- |
| `windows.info` / `banners` | Identify OS build, kernel base, architecture, and symbol status |
| `windows.pslist` / `windows.pstree` | Enumerate active process linked lists and parent-child hierarchies |
| `windows.cmdline` | Recover process launch arguments (frequently reveals scripts or tokens) |
| `windows.netscan` | List active and recently closed TCP/UDP network endpoints |
| `windows.filescan` + `dumpfiles` | Locate in-memory file objects and dump cached artifacts by virtual address |
| `windows.malfind` | Highlight memory pages with anomalous executable/writable (`RWX`) permissions |
| `linux.bash` | Recover Bash command history directly from shell process heap structures |

```bash
# Baseline Windows RAM triage sequence in Volatility 3
vol -f memory.raw windows.info
vol -f memory.raw windows.pstree
vol -f memory.raw windows.cmdline
vol -f memory.raw windows.filescan | grep -iE "secret|flag|pass"
vol -f memory.raw windows.dumpfiles --virtaddr 0xfa8001234560
```

## Git Repository History and Object Forensics

Exposed `.git/` directories (common in misconfigured web deployments) and local repository clones preserve historical commits, stashes, and unreferenced ("dangling") blobs even after files are deleted from the working tree.

```bash
# Inspect full commit patches across all branches and tags
git log --all -p

# View a specific historical commit, stashed change, or local branch pointer history
git show <commit_hash>
git stash list && git stash show -p stash@{0}
git reflog

# Recover unreachable/dangling commits and blobs left after git reset or branch deletion
git fsck --lost-found
find .git/lost-found -type f -exec file {} +
```

In web and OSINT investigations, deleted API keys or configuration files often persist intact inside earlier commits or `.git/lost-found/other/` blob objects.

> [!warning] Classic CTF Pitfall
> Three subtle mistakes break host forensics workflows: (1) mounting a disk image without `-o ro,loop` mutates `atime`, replays filesystem journals, and invalidates baseline `sha256sum` verification; (2) stopping at `git log` misses orphaned commits left by `git reset --hard`, unmerged stashes (`git stash list`), and dangling blobs recoverable only via `git reflog` or `git fsck --lost-found`; and (3) attempting `bkcrack` against **WinZip AES-256** archives instead of legacy **ZipCrypto** wastes time—always verify encryption method via `zipinfo -v` first.

## Linux and Web Log Correlation

Structured parsing of authentication logs (`/var/log/auth.log`) and web access logs (`/var/log/nginx/access.log` or rotated `.gz` archives) surfaces anomalous behavior across large event volumes.

```bash
# Rank source IPs generating failed SSH authentication attempts
grep "Failed password" auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head -n 15

# Summarize top requesting IPs and non-200 status probes in web access logs
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 15
zgrep -iE "union|select|\.\./|%2e%2e|<script|169\.254\.169\.254" access.log*.gz
```

When correlating events across hosts, normalize all timestamps to **UTC** (`date -u -d @<epoch>`) and group telemetry under high-level behavioral categories: **Authentication Events** (logon success/failure), **Execution Events** (process creation/command lines), and **Persistence/Configuration Changes** (new user accounts or background services).

## Multiple Choice Questions

1. Why does `bkcrack` recover the internal cipher state of a ZipCrypto-encrypted file without knowing the user password when a PNG file is stored inside?
    - **A)** PNG files begin with a fixed, predictable 16-byte header + `IHDR` sequence providing the $\ge 12$ known plaintext bytes required for Biham-Kocher key recovery
    - **B)** ZipCrypto stores the plaintext password inside the archive's `EOCD` comment block
    - **C)** PNG deflate streams disable ZipCrypto encryption automatically
    - **D)** `bkcrack` converts ZipCrypto ciphertext into WinZip AES-256 keys

2. [INPUT] If `mmls disk.img` reports an `ext4` partition starting at sector `2048` on a disk with `512`-byte sectors, what exact byte offset must be supplied to `mount -o ro,loop,offset=<N>`?

3. [MSQ] Which Sleuth Kit commands inspect partition layouts, list deleted file entries, or extract an artifact directly by inode without mounting the disk image? (Select all that apply)
    - **A)** `mmls disk.img`
    - **B)** `fls -r -o 2048 disk.img`
    - **C)** `icat -o 2048 disk.img 42`
    - **D)** `zsteg -a disk.img`

4. What does an asterisk (`*`) beside a filename in Sleuth Kit `fls` output indicate?
    - **A)** The file is encrypted with WinZip AES-256
    - **B)** The file is marked as unallocated/deleted in filesystem metadata while its inode/directory entry still exists
    - **C)** The file contains an NTFS Alternate Data Stream only
    - **D)** The file exceeds 100 MB in size

5. [BLANK] Complete the Volatility 3 and Git forensics diagnostic table:

| Forensic Domain | Command / Plugin | Artifact Recovered |
| :--- | :--- | :--- |
| Memory (Windows) | `windows.cmdline` | Process execution arguments |
| Memory (Linux) | {{1}} | Shell command history from process memory |
| Git History | {{2}} | Unreachable dangling commits and orphaned blobs |

6. Why should a forensic disk image always be mounted with `-o ro,loop` (read-only) rather than read-write?
    - **A)** Read-write mounting updates access timestamps (`atime`), replays journals, and modifies metadata, altering evidence integrity and checksums
    - **B)** Linux `mount` fails completely if `ro` is omitted on `.img` files
    - **C)** Read-only mounting automatically decrypts BitLocker volumes
    - **D)** Read-write mounting strips all deleted inodes from `fls` output

7. When inspecting an Apache/Nginx `access.log` alongside rotated `.gz` logs for web probing traces, which command searches compressed logs without manually extracting them to disk first?
    - **A)** `zgrep -iE "union|select|\.\./" access.log*.gz`
    - **B)** `cat access.log*.gz | sort -u`
    - **C)** `git fsck --lost-found`
    - **D)** `vol -f access.log.gz windows.netscan`

8. [INPUT] A disk image uses `512`-byte sectors, and `mmls evidence.dd` lists a FAT32 data partition starting at sector `4096`. What exact byte offset must be passed to `mount -o ro,loop,offset=<N>`?

9. [BLANK] Complete the archive cryptanalysis and Volatility 3 triage table:

| Forensic Scenario | Required Threshold / Volatility 3 Plugin | Recovered Signal |
| :--- | :--- | :--- |
| Legacy ZipCrypto known-plaintext recovery (`bkcrack`) | At least {{1}} known plaintext bytes | Recovers 96-bit internal keys (`key0`, `key1`, `key2`) |
| Windows RAM scan for injected `RWX` pages | {{2}} | Highlights anomalous executable+writable memory regions |
| Windows RAM scan for active/closed TCP sockets | `windows.netscan` | Lists network endpoints and owning PIDs |

10. After a developer accidentally commits a secret API token to a Git repository and removes it using `git reset --hard HEAD~1`, why can an analyst inspecting `.git/` still recover the deleted token?
    - **A)** Git stores content-addressed objects immutably until garbage collection, leaving the orphaned commit and blob reachable via `git reflog` or `git fsck --lost-found`
    - **B)** `git reset --hard` copies deleted tokens into `/var/log/auth.log` automatically
    - **C)** Git compresses every deleted commit into a ZipCrypto archive inside `.git/HEAD.zip`
    - **D)** `git reset` only hides filenames beginning with a leading hyphen

### Answer Key & Explanations

1. **A**. ZipCrypto is vulnerable to known-plaintext attacks given $\ge 12$ known plaintext bytes (like PNG signature + `IHDR` length/type). B, C, and D describe nonexistent archive behaviors.
2. **[1048576; 1048576 bytes]** Multiplying sector offset by sector size gives $2048 \times 512 = 1{,}048{,}576$ bytes.
3. **A, B, C**. `mmls` lists partitions, `fls` traverses directory entries (active and deleted), and `icat` dumps an inode's data blocks. D is an image LSB stego tool, not a disk forensics utility.
4. **B**. Sleuth Kit prefixes unallocated/deleted directory entries with `*`, indicating the metadata pointer remains recoverable via `icat`. A, C, and D misinterpret `fls` notation.
5. **[1: linux.bash; 2: git fsck --lost-found]** `linux.bash` recovers shell history from Linux memory dumps, and `git fsck --lost-found` surfaces dangling objects outside active branch refs.
6. **A**. Mounting read-write mutates filesystem superblocks, journal replay state, and `atime` metadata, invalidating SHA-256 baseline verification. B, C, and D are incorrect.
7. **A**. `zgrep` decompresses `.gz` files on the fly in memory and applies ERE regex matching cleanly. B prints raw binary gzip data, while C and D are Git and Volatility tools.
8. **[2097152; 2097152 bytes; 2,097,152]** Multiplying the starting sector by sector size gives $4096 \times 512 = 2{,}097{,}152$ bytes.
9. **[1: 12/12 bytes; 2: windows.malfind]** Biham-Kocher ZipCrypto cryptanalysis requires at least 12 known plaintext bytes, and `windows.malfind` surfaces memory regions with suspicious `RWX` protections.
10. **A**. Because Git commits and blobs are immutable content-addressed objects under `.git/objects/`, `git reset --hard` only moves branch refs and leaves prior objects recoverable via `git reflog` or `git fsck --lost-found` until pruned. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[PCAP Network Forensics]]
- **Next Topic:** [[Memory Forensics and Volatility 3 Analysis]]
- **Related Notes:** [[CSOPESY 08 - Main Memory]], [[CSOPESY 09 - Virtual Memory]], [[Defensive Security and SOC Operations]], [[File Carving and Audio Forensics]]
- **External References:** [The Sleuth Kit Documentation](https://sleuthkit.org/sleuthkit/docs.php), [Volatility 3 Documentation](https://volatility3.readthedocs.io/)
