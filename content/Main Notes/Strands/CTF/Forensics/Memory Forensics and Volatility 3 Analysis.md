---
id: ctf_forensics_memory_volatility3
type: note
strand: CTF
category: Forensics
topic: "Memory Forensics and Volatility 3 Analysis"
status: completed
---

# Memory Forensics and Volatility 3 Analysis

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Forensics]] #[[Memory Forensics]] #[[Volatility 3]] #[[Operating Systems]]

---

## Overview

Volatile memory analysis reconstructs live system state from a raw RAM capture before power-off wipes transient execution artifacts. Unlike disk forensics, memory inspection exposes active process hierarchies, unbacked executable allocations, open sockets, and decoded runtime buffers that never touch non-volatile storage.

Modern triage groups volatile evidence into three primary analytical domains:

1. **Symbol Resolution & Address Translation**: Identifying the kernel build, virtual-to-physical translation base, and symbol tables required to interpret raw physical pages.
2. **Process & Memory Integrity**: Comparing active OS structures against physical pool allocations and page protections to detect hidden or injected execution.
3. **Runtime Execution & Network State**: Correlating command-line context, file objects, open sockets, and OS-specific userland state across Windows and Linux images.

---

## 1. Volatility 3 Architecture and Symbol Resolution

Volatility 3 replaces legacy manual profile selection with the **Intermediate Symbol Format (ISF)**, a JSON schema describing kernel data structures and offsets. Rather than requiring an analyst to guess an operating system profile, the framework scans physical memory for kernel metadata (such as the Directory Table Base and debug PDB identifiers on Windows, or kernel version banners on Linux) and binds matching symbol tables automatically.

```mermaid
flowchart LR
    A["Raw RAM Image (Physical Pages)"] --> B["Translation Layer (DTB / Page Tables)"]
    B --> C["ISF Symbol Resolution (Kernel Metadata)"]
    C --> D["Process & Memory Integrity"]
    C --> E["Runtime State & Network Triage"]
    D --> F["Cross-View Anomaly Report"]
    E --> F
```

Because virtual memory relies on multi-level page tables to map process virtual addresses into physical frames, any valid forensic reconstruction depends on accurately locating the kernel page directory and handling swapped-out or paged-zero regions.

```simulator:virtual-memory-page
Simulator: Virtual Memory & Page Translation Workbench
Mode: Multi-level page table and TLB lookup visualization
Observe: Virtual page number resolution to physical frame offsets
Focus: Understanding how DTB roots enable kernel memory reconstruction
```

---

## 2. Process Integrity and Memory-Resident Anomaly Detection

Operating systems maintain active processes in kernel doubly-linked lists (such as Windows `EPROCESS` chains). Because a tampered kernel or rootkit can unlink an entry from the active list without terminating its scheduled threads, analysts apply **cross-view detection**: comparing active list traversal against physical pool-tag scanning.

| Analytical Layer | Primary Mechanism | Forensic Signal |
| :--- | :--- | :--- |
| **Active List Traversal** | Walks kernel process lists and parent-child pointers | Baseline running state and anomalous process lineage |
| **Physical Pool Scanning** | Scans raw physical frames for allocation tags | Unlinked or recently terminated process structures |
| **Virtual Address Descriptors** | Inspects memory region protections and backing files | Unbacked executable pages and hollowed images |

Memory-resident injection typically violates normal memory-management invariants. Legitimate code executes from read-execute pages backed by a verified image file on disk. When a region carries simultaneous read, write, and execute permissions without a backing file—or when a loaded module is absent from one of the three process loader lists—analysts flag that allocation for deeper inspection.

> [!tip] 60-Second Triage Pipeline
> Start by validating OS metadata and symbol resolution, inspect the process tree for unexpected parent-child relationships, and run a cross-view comparison between list-based and scan-based process views before extracting specific memory regions.

---

## 3. Runtime Context and Cross-Platform Triage

Once suspicious processes are isolated, analysts correlate surrounding runtime context:

- **Execution & Environment Context**: Inspecting process command-line arguments, environment blocks, and referenced kernel file handles clarifies how a binary was launched and what local resources it accessed.
- **Network & Configuration Artifacts**: Reviewing active and recently closed socket structures links suspicious PIDs to remote endpoints, while in-memory registry hives expose volatile configuration changes without relying solely on disk images.
- **Linux Volatile Triage**: On Linux captures, Volatility 3 mirrors the same conceptual workflow using kernel symbol tables matched to the distribution build—enumerating task structures, userland shell command buffers, mapped ELF binaries, and per-process memory mappings.

```bash
# High-level read-only Volatility 3 baseline triage workflow
vol -f memory.raw windows.info
vol -f memory.raw windows.pstree
vol -f memory.raw windows.psscan
vol -f memory.raw windows.cmdline
vol -f memory.raw windows.netscan
```

```python
def find_unlinked_pids(pslist_pids: set[int], psscan_pids: set[int]) -> set[int]:
    """Identify PIDs present in physical pool scans but absent from active lists."""
    return psscan_pids - pslist_pids


active_view = {4, 412, 628, 1024}
pool_scan_view = {4, 412, 628, 1024, 31337}
anomalies = find_unlinked_pids(active_view, pool_scan_view)
print(f"Cross-view anomalies requiring inspection: {sorted(anomalies)}")
```

> [!warning] Classic CTF Pitfall
> Paged-out memory regions frequently return zeroed or incomplete data when dumping files or process memory. Always verify whether a target structure resides in resident physical memory before assuming an empty output indicates absence of evidence.

> [!example] Worked Artifact Reconstruction
> Cross-view analysis resolves hidden execution by pairing structural discrepancies with runtime context: a PID absent from the active process list yet present in physical pool scans—combined with an unbacked executable memory region—isolates the injected payload for read-only static inspection without executing untrusted code.

---

## Multiple Choice Questions

1. Why can `windows.psscan` detect a hidden rootkit process that does not appear in `windows.pslist`?
    - **A)** `windows.pslist` walks the doubly-linked `ActiveProcessLinks` list (which DKOM can unlink), whereas `windows.psscan` carves physical memory for `_EPROCESS` pool tags directly
    - **B)** `windows.psscan` executes the malware inside a local virtual machine
    - **C)** `windows.pslist` only displays processes written in Python
    - **D)** `windows.psscan` reads deleted browser cookies instead of RAM

2. [MSQ] Which indicators inside `windows.malfind` output strongly suggest in-memory shellcode injection or process hollowing? (Select all that apply)
    - **A)** A Virtual Address Descriptor (VAD) marked `PAGE_EXECUTE_READWRITE` (`RWX`) with no mapped file on disk
    - **B)** A valid `MZ` (`4D 5A`) PE header inside an unbacked private commit region
    - **C)** Disassembled x86/x64 prologue or syscall stub instructions in an anonymous executable memory page
    - **D)** A standard read-only `.rsrc` resource section backed by `\Windows\System32\kernel32.dll`

3. How does Volatility 3 replace Volatility 2's manual `--profile=Win7SP1x64` workflow?
    - **A)** Volatility 3 automatically locates kernel debug metadata (PDB GUID / kernel banner) and loads matching JSON Intermediate Symbol Format (ISF) symbol tables
    - **B)** Volatility 3 forces every memory image to convert into a `.pcapng` capture
    - **C)** Volatility 3 ignores OS kernel symbols and relies purely on `strings`
    - **D)** Volatility 3 only supports 32-bit Windows XP dumps

4. [INPUT] What 2-byte ASCII magic header (`4D 5A` in hex) does `windows.malfind` frequently flag at the start of an injected Windows PE executable in memory?

5. [BLANK] Complete the Volatility 3 plugin-to-artifact reference table:

| Forensic Objective | Volatility 3 Plugin | Primary Extracted Evidence |
| :--- | :--- | :--- |
| Parent-child process hierarchy | `windows.pstree` | Detects anomalous spawns (e.g., `winword.exe` -> `powershell.exe`) |
| Command-line arguments | {{1}} | Recovers process invocation flags and encoded scripts |
| In-memory Linux shell history | {{2}} | Extracts executed bash commands and timestamps from RAM |

6. Why do `windows.filescan` and `windows.dumpfiles` sometimes recover deleted or memory-only documents that are absent from a disk image?
    - **A)** Windows caches recently accessed file objects in physical RAM (`FILE_OBJECT` / cache manager pages) even after unlink operations on disk
    - **B)** `windows.dumpfiles` connects to the original sender's mail server over TLS
    - **C)** NTFS stores all file contents exclusively inside the CPU L1 cache
    - **D)** `windows.filescan` brute-forces BitLocker recovery keys automatically

7. What is the forensic significance of a DLL appearing in the `windows.ldrmodules` `InMem` column as `True` while `InLoad` and `InInit` are `False`?
    - **A)** The module was likely unlinked from the PEB loader lists to evade standard `dlllist` enumeration while remaining mapped in memory
    - **B)** The DLL is signed by Microsoft's kernel root CA
    - **C)** The process has already terminated cleanly
    - **D)** The memory image was truncated during acquisition

8. [INPUT] In Volatility 3, what hardware register / kernel value (3-letter acronym) defines the physical base address of a process's top-level page directory used to translate virtual addresses to physical offsets?

9. Why must an analyst extract both the `SYSTEM` and `SAM` registry hives (or run `windows.hashdump`) when auditing local Windows account hashes from RAM?
    - **A)** The `SAM` hive stores encrypted NTLM password hashes whose decryption boot key (SysKey) is derived from the `SYSTEM` hive
    - **B)** `SAM` contains only IPv4 routing tables while `SYSTEM` stores plaintext passwords
    - **C)** Volatility 3 refuses to run unless all six registry hives are identical in size
    - **D)** `SYSTEM` stores browser cookies whereas `SAM` stores bash history

10. [MSQ] Which Volatility 3 plugins help correlate active network connections, loaded environment variables, and injected payloads for a suspicious PID? (Select all that apply)
    - **A)** `windows.netscan` for active and recently closed TCP/UDP sockets with owning PIDs
    - **B)** `windows.envars` for process environment variables (`PATH`, secrets, custom flags)
    - **C)** `windows.malfind` for suspicious executable unbacked VAD regions
    - **D)** `windows.bios_flash` for rewriting motherboard firmware directly from RAM

### Answer Key & Explanations

1. **A)** Rootkits using Direct Kernel Object Manipulation (DKOM) unlink `_EPROCESS` from `ActiveProcessLinks` to hide from `pslist`, while `psscan` scans raw physical pages for `_EPROCESS` pool tags and still surfaces the process. B, C, and D are false.
2. **A, B, C)** Unbacked `PAGE_EXECUTE_READWRITE` regions, injected `MZ` PE headers without a backing file on disk, and anonymous executable shellcode are classic `malfind` indicators. D is a normal signed OS DLL resource section.
3. **A)** Volatility 3 uses kernel banners and PDB GUIDs to resolve JSON Intermediate Symbol Format (ISF) tables automatically without brittle manual `--profile` flags. B, C, and D are false.
4. **[=MZ]** Windows PE executables begin with the two-byte DOS header signature `MZ` (`0x4D 0x5A`, uppercase).
5. **[1: windows.cmdline; 2: linux.bash]** `windows.cmdline` extracts process command-line arguments from each process's PEB, and `linux.bash` recovers command history structures from Linux memory dumps.
6. **A)** File objects and cached pages remain resident in kernel memory pools and the Windows Cache Manager after deletion until overwritten, enabling `filescan` + `dumpfiles` recovery. B, C, and D are false.
7. **A)** Unlinking a DLL from `InLoadOrderModuleList` or `InInitializationOrderModuleList` hides it from naive listings, whereas `ldrmodules` cross-references the VAD tree against all three PEB lists to expose the discrepancy. B, C, and D are false.
8. **[DTB; CR3]** The Directory Table Base (`DTB`, loaded into CPU register `CR3` on x86/x64) points to the physical base of the page translation hierarchy.
9. **A)** Local account NTLM hashes in `SAM` are encrypted using the SysKey boot key stored across keys inside the `SYSTEM` hive, so both hives are needed for offline decryption. B, C, and D are false.
10. **A, B, C)** `windows.netscan`, `windows.envars`, and `windows.malfind` correlate network endpoints, runtime secrets, and injected code regions for a target PID. D is a fictitious plugin.

## References & Navigation

- **Previous Topic:** [[Archive Disk Memory and Log Forensics]]
- **Next Topic:** [[Windows Artifacts EVTX Registry and Timeline Forensics]]
- **Related Notes:** [[Archive Disk Memory and Log Forensics]], [[PCAP Network Forensics]], [[CSOPESY 08 - Main Memory]], [[Virtual Memory & Address Translation (Paging & TLB)]], [[Memory Safety Protections and Vulnerability Classes]]
- **External References:** [Volatility 3 Documentation](https://volatility3.readthedocs.io/), [Microsoft Windows Internals](https://learn.microsoft.com/en-us/sysinternals/resources/windows-internals)
