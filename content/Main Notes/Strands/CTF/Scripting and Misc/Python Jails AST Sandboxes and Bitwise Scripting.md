---
id: ctf_misc_python_jails_ast_bitwise_scripting
type: note
strand: CTF
category: Scripting and Misc
topic: "Python Jails AST Sandboxes and Bitwise Scripting"
status: completed
---

# Python Jails AST Sandboxes and Bitwise Scripting

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Scripting and Misc]] #[[Python Sandbox]] #[[AST]] #[[Bitwise Operations]]

---

## Overview

Evaluating untrusted expressions, parsing binary network protocols, and reasoning about state machines all hinge on understanding language runtimes and bit-level representations. This monograph organizes these concepts into three core engineering domains:

1. **Runtime Introspection & Sandbox Architecture**: Why in-process Python restrictions fail and how OS-level isolation enforces real security boundaries.
2. **Binary Serialization & Deterministic I/O**: Endianness, fixed-width framing, and structured protocol parsing.
3. **PRNG Boundaries & Constraint Modeling**: Separating linear pseudorandom generators from cryptographic entropy, and modeling bit-width semantics accurately.

```mermaid
flowchart LR
    A["Source Input (Unicode NFKC)"] --> B["Python Parser & AST"]
    B --> C["CPython Bytecode VM"]
    C --> D["Runtime Audit Hooks (PEP 578)"]
    D --> E["OS Isolation (seccomp / Namespaces / MicroVM)"]
```

```simulator:automata-tape
Simulator: Automata & Execution State Tape Workbench
Mode: Deterministic parser and state-transition inspection
Observe: Input normalization, AST validation, and transition guards
Focus: Understanding boundary enforcement across execution layers
```

---

## 1. Python Execution Model and Why In-Process Sandboxes Fail

Python is a dynamic, reflection-rich runtime where every value is a first-class object linked to a shared type hierarchy. Attempting to build an in-process sandbox ("pyjail") by clearing `__builtins__`, filtering substrings, or rejecting specific AST nodes routinely fails for three architectural reasons:

- **Shared Object Graph Introspection**: Even without builtins, basic literals expose type metadata, inheritance hierarchies (MRO), and references to loaded interpreter objects.
- **Parser & Identifier Normalization**: Python 3 applies Unicode **NFKC normalization** to identifiers during lexical analysis, meaning visually distinct Unicode characters normalize into standard ASCII names before compilation—invalidating naive string denylists.
- **Rich Language Semantics**: Decorators, subscripting, exception frames, and dunder hooks provide numerous indirect evaluation paths that bypass partial AST filters.

While `sys.addaudithook` (PEP 578) provides valuable **observability** for sensitive interpreter operations, CPython explicitly documents that in-process filtering is not a security boundary against untrusted code. Production execution of untrusted code requires **OS-level or hypervisor isolation**: Linux namespaces, `seccomp-bpf` syscall filters, resource limits (`rlimit`), and microVMs such as Firecracker or gVisor.

> [!tip] Safe Expression Evaluation
> If an application only requires evaluating literal data or simple arithmetic, never invoke `eval` or `exec`. Use `ast.literal_eval` for data literals or a strict AST allowlist supporting exclusively constants and whitelisted binary operators.

---

## 2. Binary Serialization and Protocol Framing

Systems automation and network protocol analysis rely on explicit binary framing rather than fragile text parsing. Python's standard `struct` module converts between native types and fixed-width byte representations with explicit endianness markers (`<` little-endian, `>` big-endian, `!` network byte order). Always validate buffer lengths before unpacking to prevent malformed packet errors or state desynchronization in TCP stream clients.

---

## 3. Non-Cryptographic PRNGs and Bitwise Constraint Modeling

Standard library PRNGs such as **Mersenne Twister (`MT19937`)** and **Linear Feedback Shift Registers (LFSRs)** are optimized for statistical uniformity and speed, not unpredictability. Because their internal state transitions and output tempering are invertible linear operations over $\mathbb{F}_2$, observing sufficient consecutive outputs allows full state reconstruction. Security-sensitive tokens, session keys, and nonces must exclusively use OS-backed CSPRNGs (`secrets` / `os.urandom`).

When formally modeling bitwise logic with SMT solvers such as `z3-solver`, declare fixed-width `BitVec` variables rather than unbounded mathematical integers. Pay close attention to signed versus unsigned operations (for example, arithmetic right shift versus logical right shift `LShR`) so the solver model matches the target CPU or language semantics exactly.

```python
import ast
import operator

ALLOWED_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
}


def safe_eval_arithmetic(expr: str) -> int:
    """Evaluate strictly bounded integer arithmetic via an explicit AST allowlist."""
    tree = ast.parse(expr, mode="eval")

    def _eval(node: ast.AST) -> int:
        if isinstance(node, ast.Expression):
            return _eval(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, int):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in ALLOWED_OPS:
            return ALLOWED_OPS[type(node.op)](_eval(node.left), _eval(node.right))
        raise ValueError(f"Disallowed AST node: {type(node).__name__}")

    return _eval(tree)


print(f"Safe evaluation result: {safe_eval_arithmetic('21 * 2')}")
```

```python
import secrets
import struct


def parse_network_header(packet: bytes) -> tuple[int, int]:
    """Safely unpack a big-endian 8-byte header (uint32 version, uint32 length)."""
    if len(packet) < 8:
        raise ValueError("Truncated header buffer")
    return struct.unpack("!II", packet[:8])


header = struct.pack("!II", 2, 128)
version, payload_len = parse_network_header(header)
session_nonce = secrets.token_hex(16)
print(f"Header v{version}, len={payload_len}, csprng_nonce_len={len(session_nonce)}")
```

> [!warning] Classic CTF Pitfall
> Mixing signed and unsigned bit-vector shifts or forgetting endianness alignment (`<` vs. `>`) silently corrupts binary protocol parsers and SMT constraint models. Always verify byte order against the protocol specification and use explicit logical shifts where required.

> [!example] Worked Artifact Reconstruction
> A string-filtered Python evaluator that rejects ASCII keywords still parses Unicode NFKC-equivalent identifiers into the same bytecode symbols. Replacing string filters with an explicit AST allowlist—or isolating execution inside a `seccomp`-restricted container—eliminates the entire class of in-process sandbox escapes.

---

## Multiple Choice Questions

1. Why does passing `{"__builtins__": {}}` to Python's `eval()` fail to create a secure execution sandbox?
    - **A)** Untrusted code can traverse Python's shared object graph (e.g., `().__class__.__base__.__subclasses__()`) to reach loaded modules, file helpers, or `__builtins__` references inside other frames and globals
    - **B)** Python ignores the second argument to `eval()` on Linux hosts
    - **C)** Clearing `__builtins__` automatically enables `seccomp-bpf` kernel filters
    - **D)** `eval()` compiles Python directly into WebAssembly

2. [MSQ] Which Python 3 language features commonly defeat naive string-denylist or AST-filter `pyjail` sandboxes? (Select all that apply)
    - **A)** Unicode NFKC identifier normalization (e.g., italic/fullwidth Unicode characters normalizing to ASCII identifiers like `eval` or `open`)
    - **B)** Object-graph introspection via `__class__`, `__mro__`, `__subclasses__()`, and `__globals__`
    - **C)** Decorator syntax (`@expr`) and attribute access via `getattr()` or dynamic string construction (`chr()`)
    - **D)** Replacing `eval()` with OS-level container namespaces, read-only rootfs, and strict `seccomp-bpf` syscall filters

3. How many consecutive 32-bit outputs from Python's non-cryptographic `random` module (Mersenne Twister `MT19937`) are required to invert the tempering transform and reconstruct the complete internal state to predict all future outputs?
    - **A)** `624` consecutive 32-bit outputs
    - **B)** `16` consecutive 32-bit outputs
    - **C)** `64` consecutive 32-bit outputs
    - **D)** `2048` consecutive 32-bit outputs

4. [INPUT] In Python's `struct` module, what 2-character format string packs an unsigned 64-bit integer in **little-endian** byte order (equivalent to `pwntools`'s `p64()`)?

5. [BLANK] Complete the Python sandboxing and scripting architecture table:

| Problem Domain | Vulnerable / Pitfall Pattern | Robust Engineering Solution |
| :--- | :--- | :--- |
| Running untrusted code | In-process `eval()` + keyword blacklist | {{1}} |
| Generating security tokens | `random.getrandbits(128)` (`MT19937`) | {{2}} |
| Z3 32-bit bitwise modeling | Using unbounded `z3.Int()` with `>>` | Use `z3.BitVec(x, 32)` with `z3.LShR()` |

6. Why must an analyst use `z3.LShR(x, n)` instead of Python's `x >> n` operator on a `z3.BitVec` when modeling an unsigned C `uint32_t` right shift?
    - **A)** In Z3, `>>` on a `BitVec` performs a **signed arithmetic** right shift (sign-extending the MSB), whereas `LShR` performs an **unsigned logical** right shift filling with zeros
    - **B)** `z3.BitVec` does not support shifts larger than 1 bit
    - **C)** `LShR` converts the bit-vector into an arbitrary-precision IEEE-754 float
    - **D)** `>>` in Z3 shifts bits to the left on little-endian CPUs

7. What is the purpose of PEP 578 (`sys.addaudithook`) in CPython, and why is it treated as defense-in-depth telemetry rather than a standalone security boundary?
    - **A)** It intercepts sensitive runtime events (`os.system`, `open`, `import`), but in-process attackers with memory/ctypes or pre-hook access can still bypass or evade incomplete hooks compared to kernel-enforced `seccomp`
    - **B)** It encrypts all Python `.pyc` bytecode files with Argon2id
    - **C)** It disables Unicode NFKC normalization in the CPython lexer
    - **D)** It replaces `struct.pack` with big-endian network byte order

8. [INPUT] What exact number of consecutive 32-bit outputs completely reveals the 19,968-bit internal state array of a standard Mersenne Twister (`MT19937`) generator?

9. Why is `pwntools`'s `io.recvuntil(b"prompt: ")` preferred over a fixed `time.sleep(0.5); io.recv()` loop when scripting against remote CTF services?
    - **A)** `recvuntil` synchronizes deterministically on the protocol delimiter regardless of TCP packet fragmentation or variable network latency, avoiding race-prone partial reads
    - **B)** `recvuntil` automatically solves Z3 constraints on incoming packets
    - **C)** `time.sleep` disables little-endian packing in `p64()`
    - **D)** `recvuntil` bypasses TLS handshakes over raw sockets

10. [MSQ] Which defensive practices eliminate Python code-execution, PRNG prediction, and sandbox-escape vulnerabilities in production services? (Select all that apply)
    - **A)** Using `ast.literal_eval()` (never `eval()`) when parsing literal data structures, or JSON parsers for untrusted input
    - **B)** Using Python's `secrets` module (`os.urandom`) for all tokens, reset codes, and cryptographic nonces
    - **C)** Isolating untrusted code execution inside ephemeral kernel-enforced sandboxes (Linux namespaces, cgroups, `seccomp-bpf`, microVMs)
    - **D)** Filtering only the exact ASCII substring `"import"` before passing user input to `exec()`

### Answer Key & Explanations

1. **A)** Even with empty `__builtins__`, Python's single shared runtime object hierarchy allows traversing `().__class__.__base__.__subclasses__()` to reach modules and functions retaining references to built-in globals. B, C, and D are false.
2. **A, B, C)** Unicode NFKC identifier normalization, object-graph introspection (`__mro__`/`__subclasses__`), and decorators/dynamic string builders routinely bypass denylist `pyjails`. D is the correct OS-level defense.
3. **A)** `MT19937` maintains a 624-word (32-bit) state vector and applies a bijective tempering function to each output; untempering `624` consecutive 32-bit outputs recovers the entire state. B, C, and D are incorrect.
4. **[<Q]** In Python's `struct` module, `<` denotes little-endian byte order and `Q` denotes an unsigned 64-bit integer (`unsigned long long`).
5. **[1: OS isolation/seccomp-bpf/Linux namespaces/containers; 2: secrets module/os.urandom/CSPRNG]** Untrusted code requires kernel-level isolation (namespaces, `seccomp-bpf`, microVMs), and security tokens must use `secrets` / `os.urandom` instead of predictable `MT19937`.
6. **A)** Z3 overloads `>>` on `BitVec` as arithmetic (sign-extending) shift; modeling unsigned `uint32_t` shifts requires explicit `z3.LShR(x, n)` to shift in zero bits. B, C, and D are false.
7. **A)** PEP 578 audit hooks provide runtime visibility and policy checks for events like `open`/`exec`/`os.system`, but kernel-level containment (`seccomp`/namespaces) remains necessary for hard multi-tenant isolation. B, C, and D are false.
8. **[624]** `MT19937` stores $624 \times 32 = 19,968$ bits of state; observing 624 consecutive 32-bit outputs suffices to invert tempering and clone the generator.
9. **A)** TCP is a byte stream that can split or coalesce chunks unpredictably; `recvuntil` buffers cleanly until the exact protocol framing marker arrives. B, C, and D are false.
10. **A, B, C)** Using `ast.literal_eval()`/JSON, `secrets` CSPRNGs, and kernel-enforced OS sandboxes prevent injection, PRNG cloning, and sandbox escapes. D is trivially bypassed via Unicode NFKC or `__import__` construction.

## References & Navigation

- **Previous Topic:** [[Constraint Solving Oracle Logic and Sandbox Concepts]]
- **Next Topic:** [[CTF Signal-to-Pattern Quick Reference]]
- **Related Notes:** [[Constraint Solving Oracle Logic and Sandbox Concepts]], [[Encoding Esoteric Formats and Barcode Recovery]], [[Static and Dynamic Binary Analysis]], [[Universal Artifact Triage and Linux CLI]]
- **External References:** [PEP 578 - Python Runtime Audit Hooks](https://peps.python.org/pep-0578/), [Python secrets Module Documentation](https://docs.python.org/3/library/secrets.html)
