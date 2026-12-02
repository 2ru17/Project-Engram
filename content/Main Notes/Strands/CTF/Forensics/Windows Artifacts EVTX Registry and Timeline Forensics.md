---
id: ctf_forensics_windows_evtx_registry_timeline
type: note
strand: CTF
category: Forensics
topic: "Windows Artifacts EVTX Registry and Timeline Forensics"
status: completed
---

# Windows Artifacts EVTX Registry and Timeline Forensics

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Forensics]] #[[Windows Forensics]] #[[EVTX]] #[[DFIR]]

---

## Overview

Host-based Windows forensics reconstructs user and system activity by correlating independent persistence, logging, and filesystem subsystems. Because single artifacts can be cleared or altered, reliable investigations cross-validate evidence across three high-level artifact categories:

1. **Execution & Authentication Telemetry**: Structured event logs capturing authentication boundaries, process launches, and script execution.
2. **Persistence & Configuration State**: Hierarchical registry hives separating machine-wide startup definitions from per-user interaction history.
3. **Filesystem Metadata & Super-Timeline Correlation**: Execution caches, NTFS metadata records, and unified chronological timelines that expose tampering.

```mermaid
flowchart TD
    A["Windows Forensic Image"] --> B["Event Logs (Binary XML EVTX)"]
    A --> C["Registry Hives (System & User State)"]
    A --> D["NTFS & Execution Artifacts"]
    B --> E["Sigma / Rule-Based Triage"]
    C --> F["Persistence & Execution History"]
    D --> G["Metadata & Timestamp Verification"]
    E --> H["Unified Super-Timeline Correlation"]
    F --> H
    G --> H
```

---

## 1. Windows Event Logs (EVTX) and Automated Triage

Modern Windows event logs store records in a chunked **Binary XML (BinXML)** format designed for compact storage and fast indexing. Manual inspection does not scale across large log sets; analysts rely on Sigma-driven parsers such as `chainsaw` and `hayabusa`, or programmatic parsing with `python-evtx`, to surface high-signal behavioral anomalies.

At an architectural level, event-log triage focuses on three operational boundaries:
- **Authentication & Access Control**: Distinguishing interactive local sessions from network or remote desktop logons, and spotting brute-force or account-provisioning spikes.
- **Process & Service Lifecycle**: Reviewing process creation auditing (when command-line logging is enabled), service installations, and scheduled task registrations.
- **Script & Telemetry Instrumentation**: Inspecting operational script-block logs that capture deobfuscated interpreter content at runtime alongside endpoint telemetry streams.

> [!tip] 60-Second Triage Pipeline
> Run automated Sigma triage over the full event log directory first to establish high-confidence anchor timestamps, then pivot into registry hives and filesystem records within a narrow window around those anchor events.

---

## 2. Registry Hive Architecture

The Windows Registry acts as a structured, transactional key-value database split across machine-level hives (`SYSTEM`, `SAM`, `SECURITY`, `SOFTWARE`) and per-user hives (`NTUSER.DAT`, `UsrClass.dat`). Every registry key maintains a `LastWrite` timestamp, enabling analysts to anchor configuration modifications in time.

Rather than relying on any single key, defenders examine two broad forensic dimensions:
- **Persistence & Auto-Start Configuration**: Machine and user startup locations, installed services, and scheduled execution definitions that survive reboots.
- **Evidence of Execution & User Activity**: Application compatibility caches, execution-history metadata, binary hash inventories, and shell-navigation artifacts that record program execution even after the underlying executable is deleted.

---

## 3. Execution Artifacts, NTFS Timestamps, and Super-Timelines

Filesystem and operating-system optimization caches provide corroborating evidence that is difficult to erase uniformly:

| Artifact Source | Primary Purpose | Forensic Value |
| :--- | :--- | :--- |
| **Execution Caches (Prefetch / Link Files)** | Accelerates application startup and user navigation | Preserves run counts, recent execution windows, and target paths |
| **NTFS Master File Table (`$MFT`)** | Tracks file metadata via paired timestamp attributes | Exposes timestamp manipulation through attribute divergence |
| **Alternate Data Streams (ADS)** | Stores secondary metadata streams on NTFS files | Preserves download origin context (`Zone.Identifier`) |

On NTFS volumes, each file record maintains timestamps in both `$STANDARD_INFORMATION` (modifiable via standard userland APIs) and `$FILE_NAME` (updated primarily by the NTFS kernel driver during creation or rename operations). When `$STANDARD_INFORMATION` creation timestamps predate `$FILE_NAME` creation timestamps—or show zeroed sub-second precision—investigators recognize likely **timestomping**. Tools such as Plaso (`log2timeline`) ingest logs, hives, and `$MFT` records into a unified super-timeline to expose these chronological contradictions.

```bash
# High-level read-only EVTX triage and super-timeline generation
chainsaw hunt ./evtx_logs/ -s ./sigma_rules/ --mapping ./mappings/sigma-event-logs-all.yml
log2timeline.py --storage-file case.plaso disk_image.raw
psort.py -o l2tcsv -w timeline.csv case.plaso
```

```python
from datetime import datetime


def detect_timestamp_skew(std_info_created: str, file_name_created: str) -> bool:
    """Flag potential NTFS timestomping when $STANDARD_INFORMATION predates $FILE_NAME."""
    si_dt = datetime.fromisoformat(std_info_created)
    fn_dt = datetime.fromisoformat(file_name_created)
    return si_dt < fn_dt


flagged = detect_timestamp_skew("2024-01-01T00:00:00", "2026-03-14T09:12:44.512")
print(f"Timestamp anomaly detected: {flagged}")
```

> [!warning] Classic CTF Pitfall
> Never interpret timestamps across different Windows artifacts without normalizing time zones. NTFS `$MFT` records and EVTX logs store UTC timestamps, whereas several legacy registry or application artifacts reflect local system time configured in the `SYSTEM` hive.

> [!example] Worked Artifact Reconstruction
> Correlating an anomalous script-execution event with an earlier `$STANDARD_INFORMATION` creation timestamp than `$FILE_NAME` confirms post-creation timestamp tampering. Fusing both sources in a UTC-normalized timeline establishes the true execution sequence even when primary binaries have been removed.

---

## Multiple Choice Questions

1. How does comparing NTFS `$STANDARD_INFORMATION` (`$SI`) timestamps against `$FILE_NAME` (`$FN`) timestamps inside the `$MFT` expose timestomping?
    - **A)** User-space tools easily modify `$SI` timestamps, whereas `$FN` timestamps are updated only by the Windows kernel during file creation, rename, or volume moves—making `$SI < $FN` a strong tampering indicator
    - **B)** `$FN` stores timestamps in ROT13 while `$SI` uses Base64
    - **C)** `$STANDARD_INFORMATION` is deleted automatically whenever a file is copied
    - **D)** `$FILE_NAME` records only network logon events from `Security.evtx`

2. [MSQ] Which Windows Event IDs directly track process creation, PowerShell script execution, and service persistence across Security, System, PowerShell, and Sysmon logs? (Select all that apply)
    - **A)** Security Event ID `4688` (and Sysmon Event ID `1`) for Process Creation with command-line telemetry
    - **B)** PowerShell Operational Event ID `4104` for Script Block Logging (capturing deobfuscated scripts)
    - **C)** System Event ID `7045` for new Windows Service installation
    - **D)** HTTP Status Code `200` inside `NTUSER.DAT`

3. [INPUT] In Windows `Security.evtx` Event ID `4624` (Account Logon), which numeric Logon Type value represents a **RemoteInteractive (RDP)** logon?

4. [BLANK] Complete the Windows DFIR artifact-to-evidence reference table:

| Windows Artifact | Primary Forensic Evidence | Key Parsing Detail |
| :--- | :--- | :--- |
| `UserAssist` (`NTUSER.DAT`) | GUI program execution count & last run time | Subkey names are obfuscated with {{1}} |
| `Amcache.hve` | Executed binary paths & program metadata | Records cryptographic {{2}} hash of executables |
| Prefetch (`.pf`) | Execution count, run timestamps & referenced DLLs/files | Stored in `C:\Windows\Prefetch\` |

5. Why is PowerShell Event ID `4104` (Script Block Logging) often more informative than Event ID `4688` alone when triaging obfuscated PowerShell commands?
    - **A)** Event ID `4104` logs the actual script block content at the moment the PowerShell engine executes it, capturing decoded payloads after Base64 or string-concatenation layers unwrap
    - **B)** Event ID `4104` captures raw Ethernet frames from the NIC
    - **C)** Event ID `4688` cannot log processes launched from `cmd.exe`
    - **D)** Event ID `4104` automatically decrypts ransomware files on disk

6. Which Windows Registry hive stores per-user persistence entries (`Software\Microsoft\Windows\CurrentVersion\Run`), `UserAssist` execution history, and recently typed Explorer paths?
    - **A)** `NTUSER.DAT`
    - **B)** `SAM`
    - **C)** `BCD`
    - **D)** `PAGEFILE.SYS`

7. What evidence can an analyst recover from an NTFS Alternate Data Stream named `invoice.pdf:Zone.Identifier`?
    - **A)** Mark-of-the-Web metadata (`ZoneId=3`, `ReferrerUrl`, `HostUrl`) proving the file was downloaded from the Internet and often identifying the source URL
    - **B)** The user's plaintext Active Directory Kerberos TGT
    - **C)** A full memory dump of `lsass.exe`
    - **D)** The BIOS hardware serial number

8. [INPUT] Which Sysmon Event ID records **Registry Value Set** modifications (such as adding a malicious `Run` key persistence entry)?

9. Why do DFIR analysts normalize all EVTX, Registry, Prefetch, and `$MFT` timestamps into **UTC** when building a Plaso (`log2timeline` / `psort`) super-timeline?
    - **A)** Mixing local-timezone log entries with UTC NTFS `FILETIME` values shifts events by hours and breaks causal ordering across host and network artifacts
    - **B)** `psort` refuses to parse files created outside London
    - **C)** Windows `$MFT` stores timestamps in 16-bit UNIX seconds
    - **D)** UTC conversion automatically removes duplicate Event ID `4624` records

10. [MSQ] Which Windows artifacts can confirm that a specific executable was previously run on a host even after the attacker deleted the binary from disk? (Select all that apply)
    - **A)** Prefetch (`.pf`) files containing the filename, run count, and last 8 execution timestamps
    - **B)** `Amcache.hve` and `SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatCache` (ShimCache) entries
    - **C)** `NTUSER.DAT` `UserAssist` keys and `.lnk` / Jump List metadata
    - **D)** An empty `/etc/hosts` comment line on an unrelated Linux router

### Answer Key & Explanations

1. **A)** Standard Win32 APIs (`SetFileTime`) modify `$STANDARD_INFORMATION`, while `$FILE_NAME` is maintained solely by the kernel; when `$SI` timestamps predate `$FN` or have zeroed sub-second nanoseconds, timestomping is strongly indicated. B, C, and D are false.
2. **A, B, C)** Event ID `4688` / Sysmon `1` track process creation, `4104` logs executed PowerShell script blocks, and `7045` records newly installed Windows services. D is invalid.
3. **[10]** In Windows Event ID `4624`, Logon Type `2` is Interactive (console), `3` is Network (SMB/WinRM), and `10` is RemoteInteractive (RDP / Terminal Services).
4. **[1: ROT13; 2: SHA-1/SHA1]** Windows `UserAssist` subkeys encode executable paths using simple `ROT13`, and `Amcache.hve` stores `SHA-1` hashes and compilation metadata of observed binaries.
5. **A)** Script Block Logging (`4104`) records code right before execution inside the PowerShell runtime, exposing deobfuscated payloads even when `-EncodedCommand` or `IEX` wrappers were used on the command line. B, C, and D are false.
6. **A)** `NTUSER.DAT` backs `HKEY_CURRENT_USER` (`HKCU`) and stores per-user `Run` keys, `UserAssist`, `TypedPaths`, and `RecentDocs`. B (`SAM`), C (`BCD`), and D (`PAGEFILE.SYS`) serve different roles.
7. **A)** Browsers attach the `:Zone.Identifier` ADS (`ZoneId=3` for Internet) recording the `HostUrl` and `ReferrerUrl` from which a downloaded artifact originated. B, C, and D are false.
8. **[13]** Sysmon Event ID `13` (`RegistryEvent (Value Set)`) logs modifications to registry values such as Run keys and Image File Execution Options.
9. **A)** Normalizing every artifact source to UTC prevents timezone-offset illusions when correlating local application logs against UTC NTFS `FILETIME` and remote server logs. B, C, and D are false.
10. **A, B, C)** Prefetch, Amcache/ShimCache, and UserAssist/LNK artifacts persist independently after the binary itself is deleted, providing strong proof of prior execution. D is unrelated.

## References & Navigation

- **Previous Topic:** [[Memory Forensics and Volatility 3 Analysis]]
- **Next Topic:** [[CTF Cryptography and Visual Crypto]]
- **Related Notes:** [[Archive Disk Memory and Log Forensics]], [[Memory Forensics and Volatility 3 Analysis]], [[PCAP Network Forensics]], [[Cybersecurity Standards Protocols and History]]
- **External References:** [Plaso / log2timeline Documentation](https://plaso.readthedocs.io/), [SANS Windows Forensic Analysis Poster](https://www.sans.org/posters/windows-forensic-analysis/)
