---
id: ctf_misc_constraint_solving_sandbox
type: note
strand: CTF
category: Scripting and Misc
topic: "Constraint Solving Oracle Logic and Sandbox Concepts"
status: completed
---

# Constraint Solving Oracle Logic and Sandbox Concepts

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Scripting and Misc]] #[[Constraint Solving]] #[[Algorithms]] #[[Sandboxing]]

---

## Overview

Programmatic miscellaneous challenges and security evaluations frequently reduce to two formal Computer Science pillars: **automated constraint satisfaction** (solving coupled boolean, arithmetic, or bit-vector predicates) and **feedback oracle algorithms** (querying deterministic evaluators in sub-linear or linear passes). Alongside algorithmic problem solving, understanding how restricted execution environments ("jails") attempt to isolate Python or shell evaluation clarifies why naive blocklist filtering fails compared to OS-level namespaces and `seccomp` containment. Grounded in [[Analysis of Algorithms]] and [[CSOPESY 02 - Operating System Structure]], these concepts underpin both puzzle verification and defensive sandbox design.

## Automated Constraint Solving with Z3

When a validation routine applies tangled non-invertible bitwise operations, modular equations, or multi-variable checksums (for example, checking $f(x_0, x_1, \dots, x_n) = \text{target}$), manually inverting algebraic steps becomes error-prone. An **SMT (Satisfiability Modulo Theories) solver** such as **Z3** models unknown bytes as symbolic `BitVec` or `Int` variables and searches for a valid assignment automatically:

```python
from z3 import BitVec, Solver, sat

# Solve coupled 8-bit modular and bitwise verification equations cleanly
x, y = BitVec("x", 8), BitVec("y", 8)
solver = Solver()
solver.add((x ^ y) == 0x2A)
solver.add((x + y) == 0x9E)
solver.add(x >= 0x20, x <= 0x7E, y >= 0x20, y <= 0x7E)  # Printable ASCII domain

if solver.check() == sat:
    model = solver.model()
    print(chr(model[x].as_long()), chr(model[y].as_long()))
```

Always use **`BitVec(name, width)`** rather than unbounded mathematical **`Int`** when modeling fixed-width machine integers (`uint8_t`, `uint32_t`, `uint64_t`) so modular wraparound ($2^w$) and unsigned bit-shifts (`LShR` vs arithmetic `>>`) match C/Python runtime semantics identically.

```mermaid
flowchart LR
    A["Problem Constraints"] --> B{"Closed-Form Inverse Exists?"}
    B -->|Yes| C["Direct Algebraic / Bitwise Inversion"]
    B -->|No - Coupled Constraints| D["Model with Z3 BitVec & Domain Bounds"]
    B -->|Interactive Black-Box Service| E["Query Complexity Reduction (Binary Search / Prefix Oracle)"]
    D --> F["Check sat & Extract Model"]
    E --> G["Converge in O(log N) or O(L * Sigma) Queries"]
```

## Oracle Query Complexity and Algorithmic Reduction

Interactive challenge services often behave as deterministic **oracles** returning partial feedback (comparison `< / = / >`, character-match score, or edit distance):

| Oracle Feedback Model | Algorithmic Strategy | Query Complexity |
| :--- | :--- | :--- |
| **Ordered Comparison** (`too high` / `too low`) | Binary search over sorted keyspace $[0, N-1]$ | $O(\log_2 N)$ |
| **Prefix / Exact-Match Score** (Hamming match count) | Fix length first, then test $\Sigma$ alphabet symbols per index | $O(L \cdot |\Sigma|)$ |
| **Levenshtein Edit Distance** | Probe length via constant filler string, then greedily minimize distance per character | $O(L \cdot |\Sigma|)$ |
| **Timing / Side-Channel Delta** | Repeated statistical sampling (median/trimmed mean) to filter jitter | $O(k \cdot L \cdot |\Sigma|)$ |

For example, searching a $64$-bit integer space ($N = 2^{64}$) linearly is intractable, whereas binary search converges in at most **64 queries** because $\log_2(2^{64}) = 64$.

Many stateful validator challenges and prefix-checking oracles also map directly onto Deterministic Finite Automata (DFA) or writable tape machines. Use the interactive workbench below to step through state transitions, accepting states, and tape-head movement (`L / R / S`) on formal validator machines:

```simulator:automata-tape
Finite Automata & Single-Tape Validator Workbench:
  States:  q0 -> q1 -> ... -> q_accept (halt on mismatch -> q_reject)
  Tape:    [ b0 ][ b1 ][ b2 ][ b3 ][ _ ]  head moves L / R / S
  Transition: delta(state, symbol) -> (next_state, write_sym, dir)
  Oracle check: accepts iff every symbol transition reaches q_accept
```

## Restricted Execution Sandboxes: Why Blocklists Fail

In Python and POSIX shell engineering, educational "sandbox" exercises illustrate a fundamental security principle: **application-layer string blocklists cannot reliably confine a general-purpose dynamic runtime.**

- **Python Introspection & Namespace Reachability:** Even when global builtins (`open`, `eval`, `__import__`) are deleted from `eval(..., {"__builtins__": {}})`, Python's unified object model allows expressions to traverse from basic literals (`()`, `""`, `[]`) through `.__class__.__mro__` (Method Resolution Order) and `.__subclasses__()` back to loaded modules in memory unless AST validation or process-level isolation restricts execution. Similarly, `import` keyword filters fail against alternative attribute lookups or string concatenation when evaluation runs inside an unrestricted interpreter.
- **Restricted Shell (`rbash`) Pitfalls:** Restricted shells block `/` in command names and forbid modifying `PATH` or `SHELL`, yet any whitelisted utility inside `PATH` capable of spawning subshells, reading files (`awk`, `less`, `vim`), or overwriting startup environment variables violates isolation if allowed unrestricted arguments.
- **Defensive Containment Architecture:** Production sandboxes never rely on keyword stripping inside `eval()` or `rbash`. Secure isolation requires **OS-level boundaries**: unprivileged Linux user/mount/PID namespaces, read-only root filesystems, cgroups resource limits, and **`seccomp-bpf`** syscall allowlisting (or hardware-virtualized microVMs).

## Deterministic Binary Framing with Python

When interacting programmatically with local or authorized lab TCP daemons, avoid brittle `nc` shell pipes that race on buffered reads; use deterministic framing via `pwntools` (`process` / `remote`) or Python's `socket` and `struct` modules:

```python
import struct

# Pack a 32-bit little-endian length prefix followed by payload bytes safely
payload = b"STATUS"
framed_packet = struct.pack("<I", len(payload)) + payload
```

Using explicit `recvuntil(b"\n")` or length-prefixed `recvn(n)` prevents partial TCP packet reads caused by OS socket buffering.

> [!tip] 60-Second Triage Pipeline
> When facing a custom validator script, black-box oracle, or sandbox audit, separate algebraic constraints, socket framing, and containment checks immediately:
>
> ```bash
> # 1. Verify Z3 availability and inspect validator bit widths / modular masks
> python3 -c "import z3; print(z3.get_version_string())"
> grep -nE "0xff|0xffffffff|<<|>>|\^|%|eval|exec|seccomp" challenge.py
>
> # 2. Check active process confinement (seccomp mode & namespaces) on local lab binaries
> grep -E "Seccomp|CapEff|NoNewPrivs" /proc/self/status
>
> # 3. Probe framed TCP oracle reliably with explicit newline delimiter reading
> python3 -c 'import socket; s=socket.create_connection(("127.0.0.1",9000),3); print(s.recv(4096).decode(errors="replace")); s.close()'
> ```

> [!warning] Classic CTF Pitfall
> **Z3 `Int` vs. `BitVec(32)` Wraparound and Signed Shift (`>>`) Bugs:**
> - Modeling a C `uint32_t` checksum or hash with Z3's unbounded `Int` ignores modulo-$2^{32}$ wraparound, causing `solver.check()` to return a false `unsat` even when a valid 32-bit flag exists.
> - Inside Z3, `x >> k` on a `BitVec` performs an **arithmetic (signed) right shift** that sign-extends the MSB. Whenever a compiled routine uses unsigned `uint32_t` or `uint64_t` right shifts, you MUST call `LShR(x, k)` (Logical Shift Right) instead of `>>`.
> - When checking uniqueness of a Z3 solution, add a blocking clause `solver.add(Or([v != model[v] for v in vars]))` and re-run `solver.check()` to verify no alternate solutions satisfy the constraints.

> [!example] Worked Artifact Reconstruction
> **Scenario:** A compiled verification routine validates four printable ASCII bytes `b0, b1, b2, b3` (unsigned 8-bit arithmetic) against five coupled equations:
> `(b0 ^ b1) == 0x69`, `(b0 + b1) == 0x8D`, `(b1 ^ b2) == 0x71`, `(b2 ^ b3) == 0x14`, `(b2 + b3) == 0x98`, and `((b0 << 1) ^ b3) == 0xE2`.
> 1. **Hypothesis:** Direct hand-inversion is tangled by mixing XOR with 8-bit modular addition and bit-shifting, making an 8-bit Z3 `BitVec` model ideal.
> 2. **Solver Script:** Constrain each byte to `[0x20, 0x7E]` using `BitVec(name, 8)` so `b0 << 1` wraps cleanly modulo $2^8$:
>
> ```python
> from z3 import BitVec, Solver, sat
>
> b = [BitVec(f"b{i}", 8) for i in range(4)]
> s = Solver()
> for ch in b:
>     s.add(ch >= 0x20, ch <= 0x7E)
> s.add((b[0] ^ b[1]) == 0x69, (b[0] + b[1]) == 0x8D)
> s.add((b[1] ^ b[2]) == 0x71, (b[2] ^ b[3]) == 0x14, (b[2] + b[3]) == 0x98)
> s.add(((b[0] << 1) ^ b[3]) == 0xE2)
>
> assert s.check() == sat
> m = s.model()
> core = "".join(chr(m[ch].as_long()) for ch in b)
> print(f"ENGRAM{{{core}}}")
> # Output: ENGRAM{Z3BV}
> ```

## Multiple Choice Questions

1. Why should bit-level verification equations from compiled 32-bit C programs be modeled using Z3's `BitVec(name, 32)` rather than `Int(name)`?
    - **A)** `BitVec(name, 32)` enforces exact 32-bit modular overflow ($2^{32}$) and bitwise operators (`^`, `&`, `LShR`), whereas `Int` models unbounded mathematical integers
    - **B)** `Int` cannot represent negative numbers inside Z3 solvers
    - **C)** `BitVec` automatically compiles Python scripts into ELF binaries
    - **D)** `Int` runs only on Windows hosts whereas `BitVec` supports Linux

2. [INPUT] Using binary search against a deterministic higher/lower oracle, what is the maximum number of queries required to locate an arbitrary unsigned 32-bit integer in $[0, 2^{32} - 1]$?

3. [MSQ] Which defensive controls provide genuine OS-level isolation for executing untrusted code compared to keyword blocklists inside Python `eval()`? (Select all that apply)
    - **A)** Linux kernel `seccomp-bpf` syscall filtering
    - **B)** Stripping the literal word `"import"` with `str.replace()` before calling `eval()`
    - **C)** Isolated Linux PID/mount/network namespaces with read-only filesystems and cgroups quotas
    - **D)** Hardware-virtualized microVMs (such as Firecracker or gVisor sandboxes)

4. In Python object introspection, why does clearing `__builtins__` alone fail to form a secure sandbox around `eval()`?
    - **A)** Literal objects (`""`, `()`) still expose `__class__`, `__mro__`, and `__subclasses__()`, allowing traversal to existing runtime classes inside the same interpreter process
    - **B)** Clearing `__builtins__` automatically enables network socket access
    - **C)** Python immediately falls back to executing input as Bash shell commands
    - **D)** `eval()` automatically writes input expressions into `/etc/passwd`

5. [BLANK] Complete the oracle complexity and serialization mapping table:

| Scenario / Task | Technique / Format | Key Property / Complexity |
| :--- | :--- | :--- |
| Guess an integer in $[1, 1024]$ via `<` / `>` oracle | Binary Search | At most {{1}} queries |
| Pack unsigned 64-bit little-endian integer | `struct.pack("<Q", val)` | Produces {{2}} raw bytes |
| Solve coupled multi-byte XOR + add equations | Z3 `Solver()` | Symbolic SMT satisfiability |

6. Why do `recv(4096)` loops without framing frequently fail when communicating with an interactive TCP challenge service?
    - **A)** TCP is a byte-stream protocol without message boundaries, so a single logical response may arrive split across multiple `recv()` calls
    - **B)** TCP packets cannot exceed 64 bytes on loopback interfaces
    - **C)** `struct.pack` strips newline characters from every TCP segment
    - **D)** Python's `socket` library automatically compresses streams using `bzip2`

7. A student translates an unsigned C expression `uint32_t y = x >> 4;` into Z3 Python as `y == (x >> 4)` where `x = BitVec("x", 32)`, and Z3 returns `unsat` whenever the MSB of `x` is `1`. What caused the failure?
    - **A)** Z3's `>>` operator on `BitVec` performs an arithmetic (signed) right shift that fills leading bits with `1` instead of `0`; unsigned shifts require `LShR(x, 4)`
    - **B)** Z3 forbids shifting `BitVec` variables by even numbers
    - **C)** `BitVec("x", 32)` represents a 32-byte floating-point vector rather than 32 bits
    - **D)** Z3 automatically reverses bit endianness during shift operations

8. [INPUT] A deterministic prefix-match oracle validates an 8-character lowercase alphanumeric token ($L = 8$, alphabet size $|\Sigma| = 36$) and returns the exact count of matching leading characters. What is the worst-case number of queries ($L \cdot |\Sigma|$) required to recover the full token?

9. [MSQ] A challenge evaluates untrusted expressions via `eval(expr, {"__builtins__": {}})` after rejecting strings containing `"import"` or `"open"`. Why is this design fundamentally unsafe as an application sandbox? (Select all that apply)
    - **A)** Built-in literals (`()`, `""`, `[]`) remain reachable and expose Python's class hierarchy (`__class__`, `__mro__`, `__subclasses__()`) inside the shared interpreter
    - **B)** Keyword blocklists can be bypassed via dynamic attribute lookups, string construction, or alternative runtime objects already loaded in memory
    - **C)** Without OS-level syscall filtering (`seccomp-bpf`) and namespace isolation, any interpreter escape inherits the host process privileges
    - **D)** Python's `eval()` automatically spawns an isolated Firecracker microVM for every call

10. [INPUT] Two printable ASCII bytes `x` and `y` satisfy the coupled 8-bit constraints `(x ^ y) == 0x10`, `(x + y) == 0x92`, and `x > y`. Using the identity `x + y = (x ^ y) + 2*(x & y)`, solve for `(x, y)` and enter the exact case-sensitive 2-character ASCII string `chr(x) + chr(y)`.

### Answer Key & Explanations

1. **A)** Machine registers wrap modulo $2^w$ and support bit-exact shifts and XOR, which `BitVec` captures accurately while mathematical `Int` grows without wraparound. B, C, and D are false.
2. **[32]** Since $\log_2(2^{32}) = 32$, binary search halves the $2^{32}$-element range to 1 candidate in at most 32 comparisons.
3. **A, C, D)** Kernel `seccomp-bpf`, container namespaces/cgroups, and microVMs isolate execution at the OS/hypervisor boundary. B is an easily bypassed string blocklist.
4. **A)** Python's object graph connects literals to `object` and all imported subclasses residing in interpreter memory. B, C, and D misstate Python runtime behavior.
5. **[1: 10; 2: 8]** $\log_2(1024) = 10$ binary search steps, and an unsigned 64-bit integer (`Q`) occupies $8$ bytes.
6. **A)** As covered in [[Transport Layer]], TCP exposes an unframed byte stream, requiring delimiter checks (`recvuntil`) or explicit length prefixes rather than assuming one `send` equals one `recv`. B, C, and D are false.
7. **A)** Z3 treats `>>` on `BitVec` as signed arithmetic shift right; modeling C's unsigned `uint32_t` shift requires `LShR(x, 4)` so zero bits enter at the MSB. B, C, and D are false.
8. **[288]** Testing at most $|\Sigma| = 36$ candidate characters across each of $L = 8$ positions requires at most $8 \times 36 = 288$ queries.
9. **A, B, C)** Python's unified object model, dynamic expression evaluation, and lack of kernel-level isolation make string blocklists around `eval()` inherently bypassable. D is false.
10. **[=QA]** From `2*(x & y) = 0x92 - 0x10 = 0x82`, we get `x & y = 0x41` (`'A'`). Since `x ^ y = 0x10` differs in only bit 4 and `x > y`, `x = 0x41 | 0x10 = 0x51` (`'Q'`) and `y = 0x41` (`'A'`), giving the unique uppercase string `QA`.

## References & Navigation

- **Previous Topic:** [[Encoding Esoteric Formats and Barcode Recovery]]
- **Next Topic:** [[Python Jails AST Sandboxes and Bitwise Scripting]]
- **Related Notes:** [[Analysis of Algorithms]], [[CSOPESY 02 - Operating System Structure]], [[Transport Layer]], [[Sockets Programming]]
- **External References:** [Z3 Theorem Prover Repository](https://github.com/Z3Prover/z3), [Linux seccomp(2) Manual](https://man7.org/linux/man-pages/man2/seccomp.2.html)
