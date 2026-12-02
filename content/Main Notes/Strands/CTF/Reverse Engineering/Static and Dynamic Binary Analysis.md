---
id: ctf_re_static_dynamic_binary_analysis
type: note
strand: CTF
category: Reverse Engineering
topic: "Static and Dynamic Binary Analysis"
status: completed
---

# Static and Dynamic Binary Analysis

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Reverse Engineering]] #[[Assembly]] #[[Decompilation]] #[[Software Security]]

---

## Overview

Reverse engineering reconstructs the high-level control flow, data transformations, and verification invariants of compiled programs or bytecode artifacts when source code is unavailable. Grounded in [[Instruction Set Architecture (ISA) Principles & Addressing Modes]] and [[Assembly Language and CPU Architecture Lab]], methodical analysis pairs safe **static inspection** (reading disassembled or decompiled logic without running untrusted code) with controlled **dynamic tracing** inside isolated virtual machines to observe runtime library calls, system calls, and register state.

> [!tip] 60-Second Triage Pipeline
> Before running any binary inside an isolated VM, fingerprint architecture, linking, stripping, and sections statically via `file`, `readelf -h -S`, `strings -n 6`, and `nm -D`. Check for UPX headers or high-entropy packed sections, then inspect Intel-syntax disassembly (`objdump -d -M intel`) or decompile in Ghidra.

## Safe Binary Triage and Isolation Rules

Never execute an unverified executable directly on a host workstation; always analyze unknown binaries inside an isolated, snapshotted virtual machine or non-privileged container.

```bash
# 1. Inspect ISA, bit-width, linking mode, and symbol stripping status
file sample_bin
readelf -h -S sample_bin | head -n 35

# 2. Extract printable strings and imported library symbols
strings -n 6 sample_bin | head -n 40
nm -D sample_bin 2>/dev/null

# 3. Quick Intel-syntax disassembly of executable sections
objdump -d -M intel sample_bin | head -n 60
```

| Binary Characteristic | Diagnostic Meaning | Next Analytical Tool |
| :--- | :--- | :--- |
| `dynamically linked, not stripped` | Preserves function names (`main`, helpers) | `ltrace`, Ghidra symbol tree |
| `stripped` | Function names erased; locate `main` via entry arg | Ghidra `__libc_start_main` first argument |
| `statically linked` | Embeds libc functions directly; `ltrace` misses calls | Ghidra Function ID / FLIRT signatures, `gdb` |
| `UPX!` section or abnormally high entropy | Packed executable decompressing at runtime | `upx -d sample_bin` (or memory dump post-stub) |

```mermaid
flowchart TD
    A["Executable / Bytecode Artifact"] --> B["file, strings & readelf Triage"]
    B --> C{"Managed Bytecode / APK / Script?"}
    C -->|Yes| D["Use Decompiler (jadx, ILSpy, CFR, wasm2wat)"]
    C -->|No - Native ELF / PE| E{"Packed (UPX / High Entropy)?"}
    E -->|Yes| F["Unpack (upx -d) or Inspect Runtime Memory"]
    E -->|No| G["Static Decompilation (Ghidra / radare2)"]
    F --> G
    G --> H["Dynamic Verification in Isolated VM (ltrace / strace / gdb)"]
```

## Dynamic Analysis: `ltrace`, `strace`, and `gdb`

Dynamic tools observe a program's runtime interactions at three distinct abstraction boundaries:
- **`ltrace` (Library Call Tracer):** Intercepts calls from the binary to shared libraries (such as `libc` `strcmp`, `strncmp`, `memcmp`, `strlen`, or `rand`). If a dynamically linked program compares user input against a computed plaintext string via `strcmp`, `ltrace` surfaces the exact comparison arguments immediately.
- **`strace` (System Call Tracer):** Intercepts kernel transitions (`openat`, `read`, `write`, `execve`, `socket`) across both dynamically and statically linked binaries, revealing missing config files, environment checks, or unexpected file reads.
- **Interactive Debugging (`gdb` + `pwndbg`/`GEF`):** Enables setting breakpoints on stripped memory addresses, single-stepping instructions (`ni`, `si`), and reading calling-convention argument registers (`rdi`, `rsi`, `rdx` on x86-64 System V ABI).

```bash
# Trace shared library calls and kernel syscalls inside an isolated sandbox VM
ltrace ./sample_bin
strace -e trace=file,process ./sample_bin
```

```simulator:pipeline-hazard
Instruction Pipeline & Microarchitectural Execution Workbench:
  trace:  Step through IF, ID, EX, MEM, WB stages and data dependencies
  focus:  Correlate assembly control flow, register reads, and branch stalls
  apply:  Clarify how compiled instructions execute at the hardware layer
```

## Static Decompilation and Control-Flow Inversion

When programs transform user input byte-by-byte through arithmetic, XOR loops, or lookup tables rather than simple string comparisons, open the binary in **Ghidra** (or `radare2`) to examine the recovered Control Flow Graph (CFG) and decompiled C pseudocode:

1. **Locate Entry Logic:** In stripped Linux ELFs, inspect `_start` (`entry`) and examine the first pointer argument passed to `__libc_start_main`—that address corresponds directly to `main`.
2. **Rename & Retype Variables:** Propagate meaningful names (`user_buf`, `target_bytes`, `loop_idx`) and fix array sizes in the decompiler so loop semantics read cleanly.
3. **Invert or Model Verification Logic:** Whenever a loop enforces an invertible mapping such as $y_i = (x_i \oplus k_i) + i$, reverse operations in exact inverse order ($x_i = (y_i - i) \oplus k_i$). For coupled non-invertible checks, translate the decompiled constraints directly into Z3 via [[Constraint Solving Oracle Logic and Sandbox Concepts]].

> [!warning] Classic CTF Pitfall
> Setting a debugger breakpoint at a raw Ghidra address on a Position-Independent Executable (PIE) fails because Ghidra displays a synthetic base (`0x100000`) while Linux ASLR maps the binary at a randomized runtime base. Always subtract the static image base to obtain the relative offset, then add the live runtime base inside `gdb`.

> [!example] Worked Artifact Reconstruction
> When static decompilation reveals a stripped validation routine applying a reversible per-byte transform $y_i = (x_i \oplus k) + i$ against a constant `.rodata` array, each forward step is algebraically inverted in reverse order ($x_i = (y_i - i) \oplus k$) under little-endian byte semantics. Verifying the inverted output against the program's acceptance condition recovers the synthetic token `ENGRAM{invert_rodata_transforms}` without brute-forcing the binary.

## Managed Runtime, Bytecode, and Mobile Targets

Compiled higher-level runtimes preserve rich type signatures, method names, and Intermediate Representation (IR) opcodes that decompile nearly back to original source:

| Artifact Format | Runtime / Ecosystem | Standard Analysis / Decompilation Tooling |
| :--- | :--- | :--- |
| `.exe` / `.dll` (.NET MSIL) | Common Language Runtime (CLR) | **ILSpy** or **dnSpy** (C# source reconstruction) |
| `.jar` / `.class` | Java Virtual Machine (JVM) | **CFR** or **jd-gui** |
| `.pyc` / PyInstaller binary | CPython Bytecode | `pyinstxtractor` + `dis` / `decompyle3` (match Python version) |
| `.apk` (Android package) | Android Runtime (ART / Dalvik DEX) | **jadx** (Java decompiler), `apktool d` (resources + Smali), ELF triage on `lib/*.so` |
| `.wasm` | WebAssembly linear-memory VM | `wasm2wat` (WebAssembly Text format) |
| Stripped Go binary | Go Runtime | **GoReSym** (recovers `pclntab` function symbol metadata) |

## Multiple Choice Questions

1. Why does `ltrace` fail to capture `strcmp` calls inside a statically linked ELF binary?
    - **A)** Statically linked binaries compile library functions directly into the executable text section rather than invoking external shared-library PLT/GOT entries intercepted by `ltrace`
    - **B)** `ltrace` only operates on Python `.pyc` bytecode files
    - **C)** Static linking encrypts all string constants with AES-CBC at compile time
    - **D)** Linux kernels block `ltrace` from reading x86-64 registers

2. [MSQ] Which techniques help locate `main()` inside a stripped dynamically linked Linux ELF binary? (Select all that apply)
    - **A)** Locating `_start` and examining the first function pointer passed to `__libc_start_main`
    - **B)** Tracing user-visible prompt strings backward via cross-references (`XREFs`) in Ghidra
    - **C)** Running `nm -D` to inspect the local unexported `main` symbol name directly
    - **D)** Inspecting `strace` syscalls or `gdb` entry breakpoints around runtime startup

3. How does `strace` differ fundamentally from `ltrace` during dynamic binary inspection?
    - **A)** `strace` monitors kernel system calls (`openat`, `read`, `write`), whereas `ltrace` intercepts userspace dynamic library calls (`printf`, `strcmp`)
    - **B)** `strace` decompiles Java `.jar` files, whereas `ltrace` unpacks UPX executables
    - **C)** `strace` modifies conditional jump opcodes on disk, whereas `ltrace` computes SHA-256 hashes
    - **D)** Both tools intercept identical userspace functions and cannot monitor kernel transitions

4. [INPUT] In an Android `.apk` archive unpacked with `apktool`, which file extension inside `lib/<arch>/` denotes native compiled ELF shared libraries that require native disassemblers like Ghidra?

5. [BLANK] Complete the static and managed binary decompilation reference table:

| Artifact Type | Primary Inspection / Decompilation Tool | Key Structural Target |
| :--- | :--- | :--- |
| `.apk` Android package | `jadx` / `apktool` | `AndroidManifest.xml` & {{1}} classes |
| `.wasm` WebAssembly | {{2}} | Human-readable S-expression WAT instructions |
| UPX-packed ELF | `upx -d` | Restores original uncompressed sections on disk |

6. Why must an analyst double-check the exact CPython version (`3.10`, `3.11`, `3.12`) stored in a `.pyc` header before running a bytecode decompiler?
    - **A)** Python bytecode opcodes and stack-frame layouts change across minor versions, causing version mismatches to crash or mis-decompile instructions
    - **B)** Python `.pyc` headers store the user's sudo password encrypted under the minor version number
    - **C)** `.pyc` files become Windows PE executables on odd-numbered Python releases
    - **D)** `upx -d` requires the CPython version to unpack `libc.so`

7. [INPUT] How is the 32-bit integer `0xdeadbeef` laid out in memory as four space-separated lowercase hex bytes on a little-endian x86-64 host?

8. Why can `GoReSym` recover function names from many stripped Go binaries where `nm` reports no symbols?
    - **A)** Go embeds runtime metadata tables (`pclntab`) required for stack traces and garbage collection even after ELF symbol tables are stripped
    - **B)** Go compiles directly into Java `.class` bytecode
    - **C)** Linux `strip` ignores all 64-bit ELF binaries
    - **D)** `GoReSym` brute-forces SHA-256 hashes of every function body

9. When reversing a byte-wise transform defined as $y_i = (x_i \oplus k) + i$, what is the exact algebraic inverse expression for $x_i$?
    - **A)** $x_i = (y_i - i) \oplus k$
    - **B)** $x_i = (y_i \oplus k) - i$
    - **C)** $x_i = (y_i + i) \oplus k$
    - **D)** $x_i = y_i \oplus (k + i)$

10. Why do static addresses displayed in Ghidra often differ from live addresses observed in `gdb` for modern Linux executables?
    - **A)** PIE binaries use relative offsets rebased by ASLR at runtime, whereas Ghidra maps them at a fixed default base address
    - **B)** `gdb` always reverses byte endianness before displaying instruction pointers
    - **C)** Ghidra omits the `.text` section when importing dynamically linked ELFs
    - **D)** ASLR strips all conditional jump instructions from memory

### Answer Key & Explanations

1. **A)** Statically linked binaries embed library routines directly inside `.text` without external PLT/GOT dynamic stubs, so `ltrace` has no shared-library boundaries to intercept. B, C, and D are false.
2. **A, B, D)** In stripped ELFs, `_start` passes `main` as the first argument to `__libc_start_main`, Ghidra `XREFs` trace prompt strings back to callers, and `strace`/`gdb` entry breakpoints reveal execution flow. C fails because `main` is stripped and not dynamically exported.
3. **A)** `strace` traces kernel system calls (`openat`, `read`, `write`), whereas `ltrace` traces userspace shared-library calls (`printf`, `strcmp`). B, C, and D are false.
4. **[.so; so]** Android native shared libraries inside `lib/<arch>/` use the ELF `.so` extension and require native disassemblers such as Ghidra or radare2.
5. **[1: Java/DEX/smali; 2: wasm2wat/wabt]** `jadx`/`apktool` decompile Android DEX/Java/smali classes, and `wasm2wat` (from WABT) disassembles `.wasm` modules into readable S-expression WAT text.
6. **A)** CPython changes bytecode opcodes, inline caches, and frame layouts across minor releases (3.10 vs 3.11 vs 3.12), so decompilers fail or produce invalid ASTs if the header magic version does not match. B, C, and D are false.
7. **[ef be ad de]** Little-endian x86-64 stores the least significant byte (`0xef`) at the lowest memory address, yielding `ef be ad de`.
8. **A)** Go retains `pclntab` runtime metadata for stack traces and garbage collection even when ELF symbol tables are stripped, allowing `GoReSym` to reconstruct function names. B, C, and D are false.
9. **A)** Undoing the outer addition (`- i`) first and then undoing the self-inverse XOR (`^ k`) yields $x_i = (y_i - i) \oplus k$. B, C, and D apply the inverse operations in the wrong order or with the wrong sign.
10. **A)** PIE executables encode relative virtual offsets that the OS loader rebases dynamically under ASLR at runtime, whereas Ghidra assigns a fixed default image base (e.g., `0x100000`). B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[Modern Web Exploitation GraphQL Prototype Pollution and Request Smuggling]]
- **Next Topic:** [[Memory Safety Protections and Vulnerability Classes]]
- **Related Notes:** [[Instruction Set Architecture (ISA) Principles & Addressing Modes]], [[Assembly Language and CPU Architecture Lab]], [[Memory Safety Protections and Vulnerability Classes]], [[Constraint Solving Oracle Logic and Sandbox Concepts]], [[Universal Artifact Triage and Linux CLI]]
- **External References:** [Ghidra Software Reverse Engineering Framework](https://ghidra-sre.org/), [Crackmes Practice Archive](https://crackmes.one/)
