---
id: csopesy_comprehensive_finals_reviewer
type: reviewer
course: CSOPESY
topic: "CSOPESY Comprehensive Finals Reviewer"
status: completed
---

> [!info] Document Metadata
> - **Course:** `=this.course`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSOPESY]] #[[Operating Systems]] #[[CPU Scheduling]] #[[Synchronization]] #[[Memory Management]] #[[Virtual Memory]] #[[Reviewer]] #[[Finals]]

---

# CSOPESY Comprehensive Finals Reviewer

## Overview

This comprehensive reviewer consolidates the full **CSOPESY (Introduction to Operating Systems)** curriculum from hardware-level interrupts and operating system architecture through processes, multithreading, CPU scheduling, synchronization primitives, deadlock theory, main memory management, and virtual memory. Every section synthesizes formal definitions, KaTeX equations, trace conventions verified against departmental exams and exercises, and common pitfalls across Modules 01 through 09.

```mermaid
flowchart TD
    HW["Hardware Bus, Interrupts & DMA"] --> Kernel["OS Kernel, Dual-Mode & System Calls"]
    Kernel --> IO["I/O Subsystem, Polling & Display Loops"]
    Kernel --> Proc["Processes, PCB & Threading Models"]
    Proc --> Sched["CPU Scheduling: FCFS, SJF, SRTF, RR & MLFQ"]
    Proc --> Sync["Synchronization, Locks, Semaphores & Deadlocks"]
    Sched --> Mem["Main Memory: Contiguous, Paging & TLB"]
    Sync --> Mem
    Mem --> VirtMem["Virtual Memory: Demand Paging, COW & Replacement"]
    VirtMem --> Swap["Storage, Free-Frame Queues & Thrashing Control"]
```

---

## 1. Master Formula & Bit-Math Matrix

| Concept | Formula (KaTeX) | Variable Definitions | Departmental Exam Traps |
| :--- | :--- | :--- | :--- |
| **Turnaround Time ($TAT$)** | $$TAT = CT - AT$$ | $CT$: completion time; $AT$: arrival time | Never compute $TAT$ from first start time; always use $CT - AT$ |
| **Waiting Time ($WT$)** | $$WT = TAT - BT = \sum \text{Ready Intervals}$$ | $BT$: total CPU burst time | For preempted jobs, summing ready gaps prevents off-by-one errors; $\text{Avg } TAT - \text{Avg } WT = \text{Avg } BT$ |
| **Response Time ($RT$)** | $$RT = T_{\text{first}} - AT$$ | $T_{\text{first}}$: timestamp of first CPU dispatch | Distinct from $WT$: counts delay only until *first* response, ignoring later preemptions |
| **CPU Utilization & Interrupt Overhead** | $$U = 1 - \frac{f_{\text{int}} \cdot T_{\text{cs}}}{T_{\text{total}}}$$ | $f_{\text{int}}$: interrupts in window; $T_{\text{cs}}$: ISR/context-switch time | Interrupt-driven I/O interrupts once per byte/word; DMA interrupts once per *block* |
| **Throughput** | $$\text{Throughput} = \frac{N_{\text{completed}}}{T_{\text{elapsed}}}$$ | $N_{\text{completed}}$: jobs finished over elapsed interval $T_{\text{elapsed}}$ | Do not confuse with CPU utilization; a thrashing CPU can have high switch activity and near-zero throughput |
| **SJF Exponential Averaging** | $$\tau_{n+1} = \alpha t_n + (1 - \alpha)\tau_n$$ | $t_n$: actual $n$-th burst; $\tau_n$: prior estimate; $\alpha \in [0,1]$ | $\alpha = 0$ ignores history; $\alpha = 1$ sets $\tau_{n+1} = t_n$ (pure last burst) |
| **Amdahl's Law** | $$\text{Speedup} \le \frac{1}{S + \frac{1 - S}{N}}, \quad \lim_{N \to \infty} = \frac{1}{S}$$ | $S$: strictly sequential fraction; $N$: processing cores | $S$ is the *sequential* fraction, not parallelizable fraction $(1 - S)$ |
| **Contiguous Relocation & Bounds** | $$0 \le LA < \text{Limit}, \quad PA = LA + \text{Base}$$ | $LA$: logical address; $PA$: physical address; $\text{Base}, \text{Limit}$: hardware registers | Strict inequality $LA < \text{Limit}$: $LA = \text{Limit}$ triggers a trap (segfault) |
| **Paging Bit-Split & Translation** | $$d = \log_2(S),\quad p = m - d,\quad f = k - d$$ $$P = \lfloor LA / S \rfloor,\quad r = LA \bmod S,\quad PA = F \cdot S + r$$ | $S = 2^d$: page size; $L = 2^m$: logical space; $M = 2^k$: RAM size | Offset $r$ ($d$ bits) never changes; always check Valid bit (`V`/`I`) *before* computing $PA$ |
| **Page Table Size** | $$\text{PT Size} = 2^{m - d} \times \text{PTE Size}$$ | $2^{m-d}$: number of virtual pages; $\text{PTE Size}$: bytes per entry | Inverted Page Table scales with *physical frames* ($2^{k-d}$), not virtual pages |
| **TLB Effective Access Time** | $$EAT_{\text{TLB}} = \alpha(T_{\text{TLB}} + T_m) + (1 - \alpha)(T_{\text{TLB}} + 2T_m)$$ | $\alpha$: TLB hit ratio; $T_{\text{TLB}}$: TLB lookup; $T_m$: RAM access | With a $k$-level page table, a TLB miss pays $T_{\text{TLB}} + (k + 1)T_m$ |
| **Sequential Cache EAT** | $$EAT_{\text{cache}} = H \cdot T_c + (1 - H)(T_c + T_m)$$ | $H$: cache hit rate; $T_c$: cache time; $T_m$: main memory time | Sequential lookup pays $T_c$ even on a miss; parallel lookup pays $T_m$ on miss |
| **Demand Paging EAT** | $$EAT_{\text{DP}} = (1 - p)\cdot ma + p \cdot T_{\text{pf}}$$ | $p$: page-fault probability; $ma$: RAM access; $T_{\text{pf}}$: fault service time | Unit mismatch trap: convert $ma$ ($\text{ns}$) and $T_{\text{pf}}$ ($\text{ms}$, $1\text{ ms} = 10^6\text{ ns}$) to the same unit |
| **Frame Allocation (Equal vs. Proportional)** | $$a_i = \left\lfloor \frac{m}{N} \right\rfloor \quad \text{vs.} \quad a_i \approx \frac{s_i}{S_{\text{total}}} \times m$$ | $m$: free frames; $N$: processes; $s_i$: virtual size of $P_i$; $S_{\text{total}} = \sum s_j$ | Ensure every process still gets at least the architecture minimum frame count |
| **Working-Set & Thrashing Bound** | $$D = \sum_{i=1}^{N} WSS_i, \quad D > m \implies \text{Thrashing}$$ | $WSS_i$: unique pages in last $\Delta$ references; $m$: available frames | $WSS_i$ counts *distinct* pages in window $\Delta$, not total window references |

---

## 2. OS Foundations, I/O & Display, Processes & Threads

### 2.1 OS Architecture, Dual-Mode & System Lifecycle

| Kernel Architecture | Design Principle | Strengths | Primary Weakness / Failure Mode |
| :--- | :--- | :--- | :--- |
| **Monolithic** | All OS services (VFS, drivers, network, IPC) share Ring 0 | Highest syscall throughput; direct function calls | Zero subsystem isolation; one driver pointer bug panics entire kernel |
| **Layered** | Strict hierarchy from Layer $0$ (hardware) to Layer $N$ (UI) | Clean modular debugging and verification | Overhead from traversing multiple layers per I/O request |
| **Microkernel** | Only IPC, minimal VM, and basic scheduling in Ring 0; drivers in user space | Strong fault isolation and security (Mach, QNX, seL4) | High context-switch overhead from repeated user-space IPC |
| **Loadable Kernel Modules (LKM)** | Core kernel dynamically loads/unloads subsystems at runtime | Combines monolithic speed with modular extensibility (Linux) | Loaded module still executes in Ring 0 shared address space |
| **Hybrid** | Combines microkernel messaging with monolithic fast paths | Balances performance and modularity (macOS XNU, Windows NT) | Complex internal boundary synchronization |

**Key Foundational Distinctions:**
- **Mechanism vs. Policy:** *Mechanism* specifies **how** something is done (programmable hardware timer, mode bit, syscall vector table); *policy* decides **what** is done (selecting a $10\text{ ms}$ time quantum or prioritizing interactive threads).
- **Dual-Mode Protection:** Hardware mode bit distinguishes **User Mode ($1$)** from **Kernel Mode ($0$)**. Privileged instructions (halting CPU, loading page-table base/limit registers, direct I/O) fault if invoked in User Mode. System calls trigger a software trap (`syscall` / `int 0x80`) that flips mode bit $1 \to 0$.
- **Syscall Parameter Passing:** Registers (fastest, small count), Stack (push by app, pop by kernel), or **Memory Block/Table** (store parameters in RAM, pass block base address in one register when parameter count exceeds register count).
- **Compilation & Execution Pipeline:** Compiler $\to$ Assembler (`.o` relocatable object) $\to$ **Linker (`ld`)** resolves cross-file symbols and binds libraries into binary executable $\to$ **Loader (`execve`)** maps executable into RAM and sets PC/PCB. Static linking bloats executables; dynamic linking (`.so` / `.dll`) shares one library copy across processes in RAM.
- **Bare-Metal Kernel vs. User-Space Emulator:** Building a real OS kernel requires bootloading, ISO/disk image generation, and booting on bare metal or a VM (QEMU/VirtualBox); a user-space OS simulator (like the CSOPESY console emulator) compiles into a standard host executable using host libraries without implementing raw hardware boot or ISA drivers from scratch.

### 2.2 I/O Subsystem & Console Display Paradigms

- **CPU-Device Interaction:**
  - **Polling (Programmed I/O):** CPU busy-waits on device status bit. Optimal only when device latency is shorter than interrupt context-switch overhead; otherwise wastes massive CPU cycles.
  - **Interrupt-Driven I/O:** CPU issues command and context switches to other work; controller raises IRQ via Interrupt Vector Table. Efficient per-event, but expensive for multi-kilobyte streams if interrupting per byte.
  - **DMA (Direct Memory Access):** Bus-mastering DMA controller transfers entire blocks directly between controller buffer and RAM, raising only **1 interrupt per block** (e.g., $4096 \times 50 = 204{,}800$ cycles under byte-level interrupts vs. $1 \times 50 = 50$ cycles under DMA).
- **I/O Execution Semantics:**
  - **Blocking I/O:** Calling thread sleeps in wait queue until kernel copies data into user buffer.
  - **Non-Blocking I/O (`O_NONBLOCK`):** Syscall returns immediately with bytes ready or `EAGAIN` / `EWOULDBLOCK`; caller must poll in a loop.
  - **Asynchronous I/O (`aio_read`):** Request returns immediately; kernel signals completion later via signal/callback with zero application polling.
- **Kernel I/O Services & Device Types:** Block devices (random access by fixed block: HDD/SSD), Character devices (sequential byte stream: keyboard/serial), Network devices (sockets). Services: Scheduling, **Buffering** (speed/size mismatch), **Caching** (fast copy in RAM), **Spooling** (serializing non-shareable sequential devices like printers).
- **Real-Time Console & Display Mechanics (`conio.h` / Marquee):**
  - `_kbhit()` performs non-blocking check returning nonzero if a keystroke is waiting (used in real-time **keyboard polling** loops), whereas `getch()` blocks until input arrives.
  - **Real-Time Application:** Continuously updates frames on a fixed tick/render loop without waiting for an external event. **Event-Driven Application:** Sleeps or idles until an event (mouse, keyboard, socket, timer) triggers a handler; does not inherently require keyboard input.
  - **Immediate Mode vs. Retained Mode:** Immediate mode redraws the UI directly from live application state on every frame tick; retained mode maintains a persistent scene/widget tree inside the graphics framework and only invalidates dirty regions.

### 2.3 Processes, PCB Layout & IPC

```mermaid
stateDiagram-v2
    [*] --> New: Process created
    New --> Ready: Admitted by Long-Term Scheduler
    Ready --> Running: Dispatched by Short-Term Scheduler
    Running --> Ready: Timer Interrupt or Quantum Expired
    Running --> Waiting: Blocking I/O, wait(), or sem_wait()
    Waiting --> Ready: I/O Complete or Signal Received
    Running --> Terminated: exit() or Fatal Signal
    Terminated --> [*]: Parent wait() reaps PCB
```

- **Virtual Address Space (Low $\to$ High):** Text (read-only machine instructions) $\to$ Initialized Data $\to$ BSS (zero-initialized globals/statics) $\to$ **Heap** (grows upward via `malloc`/`new`) $\to$ Free Growth Gap $\to$ **Stack** (grows downward for call frames, locals, return addresses) $\to$ Kernel Space.
- **Process Control Block (PCB):** Kernel struct storing PID, Process State, Program Counter, CPU Registers, Scheduling Priority/Queues, Memory Limits/Page Table Base, and Open File Descriptors.
- **Little-Endian Kernel PCB Decoding:** Multi-byte integers stored across addresses $[a, a+k-1]$ reverse byte order from highest address down to lowest:
  $$\text{Value} = \text{0x}\,b_{k-1}\dots b_1 b_0$$
- **Schedulers & Context Switch:** Long-Term Scheduler controls the **degree of multiprogramming** (New $\to$ Ready); Short-Term Scheduler (Dispatcher) picks Ready $\to$ Running; Medium-Term Scheduler swaps processes to/from disk. Context switching saves/restores PCBs and is **100% overhead**.
- **POSIX Process Lifecycle:**
  - `fork()` clones caller address space: returns `0` in child, child PID ($>0$) in parent, `-1` on failure. If $n$ unconditional `fork()` calls run sequentially, total processes $= 2^n$ (newly created children $= 2^n - 1$).
  - `execvp()` / `execve()` overlays current address space (text/data/heap/stack) with a new binary while **preserving the PID**.
  - **Zombie:** Child exited, parent has not yet called `wait()`/`waitpid()` (retains PID entry in process table). **Orphan:** Parent died first; `init` / `systemd` (PID 1) adopts child and reaps it.
- **IPC Trade-Offs:** **Shared Memory** offers maximum throughput (zero kernel copying after attachment) but requires explicit user synchronization (mutex/semaphore); **Message Passing** (`send`/`receive`, pipes, sockets) embeds synchronization and works across distributed hosts at higher kernel-copy cost.

### 2.4 Multithreading Models & Concurrency Hazards

| Threading Model | Mapping | Multi-Core Parallelism? | Blocking Syscall Impact |
| :--- | :--- | :--- | :--- |
| **Many-to-One ($M:1$)** | Many user threads $\to$ 1 kernel thread | **No** | Any thread blocking stalls the **entire process** |
| **One-to-One ($1:1$)** | 1 user thread $\to$ 1 kernel thread (Linux NPTL, Windows) | **Yes** | Only the calling thread blocks; kernel overhead bounds max threads |
| **Many-to-Many ($M:N$)** | $M$ user threads multiplexed onto $K \le M$ kernel threads | **Yes** (up to $K$ cores) | Only the assigned kernel thread blocks; library schedules remaining work |

- **Thread Private vs. Shared State:** **Private per thread:** Thread ID (TID), Program Counter (PC), Register Set, Call Stack, Thread-Local Storage (TLS). **Shared across process threads:** Text (Code), Data (Globals/Statics), Heap, Open File Descriptors, Signal Handlers.
- **Parallelism & Implicit Threading:** **Data parallelism** splits chunks of one dataset across cores running the same operation; **Task parallelism** assigns distinct operations per core. **Thread pools** pre-allocate bounded worker threads to eliminate repeated create/destroy syscall cost.
- **Cancellation & `fork()` Traps:** **Deferred cancellation** reaches safe cancellation points (clean mutex release); **Asynchronous cancellation** kills immediately (risks leaked locks/corrupt invariants). Calling `fork()` from a multithreaded process typically duplicates only the calling thread (unless `forkall` semantics apply), making `exec()` immediately afterward safest.

---

## 3. CPU Scheduling, Synchronization & Deadlocks

### 3.1 CPU Scheduling Algorithms & Course Trace Conventions

| Algorithm | Preemptive? | Selection Criterion | Starvation Risk? | Signature Behavior / Trap |
| :--- | :---: | :--- | :---: | :--- |
| **FCFS** | No | Earliest arrival in FIFO queue | No | **Convoy effect**: short I/O jobs stall behind long CPU burst |
| **SJF** | No | Shortest total next CPU burst | Yes (long jobs) | Optimal Avg WT among *non-preemptive* schedulers |
| **SRTF** | **Yes** | Strictly smallest *remaining* burst | Yes (long jobs) | Provably minimum Avg WT globally; preempts only if $\text{Rem}_{\text{new}} < \text{Rem}_{\text{curr}}$ |
| **Priority** | Either | Highest priority (usually lowest integer) | Yes (low priority) | Mitigated via **Aging** (gradually raising priority over wait time) |
| **Round Robin (RR)** | **Yes** | Fixed time quantum $q$ in FIFO ring | No | Large $q \to$ FCFS; tiny $q \to$ high dispatch/context-switch overhead |
| **MLQ** | Typically | Static assignment to fixed priority queues | Yes (lower queues) | **Trap:** Processes **cannot** migrate between queues in basic MLQ |
| **MLFQ** | **Yes** | Dynamic queues with quantum-based demotion/aging | Prevented by aging | Demotes CPU-bound hogs on full quantum; promotes starving lower-queue jobs |

**Authoritative CSOPESY Scheduling Conventions:**
1. **Round Robin Boundary Tie-Breaking:** When a new process arrives at the exact timestamp $t$ that a running process's quantum expires, the **newly arrived process is enqueued at the tail before the preempted process is re-enqueued**.
2. **Multi-Core Preemptive SJF (SRTF) Ties:** When equal remaining bursts tie for eviction or core selection on a $K$-core CPU, the **earlier-arriving process retains its CPU core** while later-arriving ties are preempted/queued. Idle core ticks are marked `0`.
3. **SMP Affinity & Scope:** **Soft affinity** tries to keep a thread on the same core (preserving L1/L2 cache warmth) while allowing migration for load balance; **Hard affinity** (`sched_setaffinity`) pins a thread strictly. **PCS** (Process-Contention Scope) schedules user threads onto LWPs; **SCS** (System-Contention Scope) schedules kernel threads directly onto physical cores.

### 3.2 Critical Section, Primitives & Classic Problems

Every valid solution to the **Critical-Section Problem** MUST satisfy three formal invariants:
1. **Mutual Exclusion:** At most one process executes inside its critical section at any instant.
2. **Progress:** If the critical section is free and processes wish to enter, only processes not in their remainder section decide next entry, without indefinite postponement.
3. **Bounded Waiting:** An upper bound exists on how many times other processes enter their critical sections after process $P_i$ requests entry and before $P_i$ is granted entry.

| Primitive / Mechanism | Waiting Style | Key Semantics & Hardware/Language Notes | Pitfalls / Failure Modes |
| :--- | :--- | :--- | :--- |
| **Peterson's Solution** | Busy-wait | `flag[i] = true; turn = j; while (flag[j] && turn == j);` | Fails on modern out-of-order CPUs/compilers without memory fences |
| **`TestAndSet` / `CompareAndSwap`** | Busy-wait | Hardware atomic read-modify-write instructions | Raw CAS/TAS spin loops satisfy Mutual Exclusion & Progress, **not** Bounded Waiting unless wrapped |
| **Mutex Lock / Spinlock** | Spin or sleep | Ownership semantics: acquirer must release | Spinlock wastes cycles if CS is long; fatal on single-core if holder is preempted |
| **Semaphore (`wait` / `signal`)** | Blocking wait queue | `wait(S)`: `S--`, sleep if `S < 0`; `signal(S)`: `S++`, wake if `S <= 0` | If $S$ initialized to $K$ and becomes $-M$, $M$ threads are blocked; **lock-order inversion causes deadlock** |
| **Monitor** | Condition queues | ADT guaranteeing implicit mutual exclusion on methods | **Condition variable trap:** `signal()` on a condition variable with no waiter is **lost** (has zero effect, unlike semaphore `V`) |

- **Classic Synchronization Traps:**
  - **Bounded-Buffer (Producer-Consumer):** `sem_wait(&empty)` MUST precede `pthread_mutex_lock(&mutex)` in producer (and `sem_wait(&full)` before `mutex` in consumer). Acquiring `mutex` first deadlocks when buffer is full or empty.
  - **Readers-Writers:** First variation (readers priority) can **starve writers**; second variation (writers priority) can **starve readers**.
  - **Dining Philosophers:** Circular wait occurs if all $N$ philosophers grab their left chopstick first. Break symmetry via resource ordering (pick lower-numbered chopstick first), odd/even asymmetry, or allowing at most $N-1$ diners at the table.
  - **Platform Primitives:** **POSIX pthreads** (`pthread_mutex_t`, `pthread_cond_t`, `sem_t`); **Windows** (Dispatcher objects in kernel vs. lighter user-mode `CRITICAL_SECTION` objects); **Linux** (spinlocks for short non-sleeping kernel locks, mutexes, semaphores, RW locks).

### 3.3 Deadlock Theory & Banker's Algorithm

Deadlock occurs **if and only if all 4 Coffman Conditions** hold simultaneously:
1. **Mutual Exclusion** (non-shareable resource)
2. **Hold and Wait** (holding $\ge 1$ resource while waiting for more)
3. **No Preemption** (resources released only voluntarily)
4. **Circular Wait** (closed wait cycle $P_0 \to P_1 \to \dots \to P_n \to P_0$)

- **Deadlock vs. Starvation:** In **deadlock**, involved processes block mutually and make zero forward progress; in **starvation**, the overall system continues making progress while a specific process is bypassed indefinitely.
- **Resource-Allocation Graph (RAG):** If every resource type has **1 instance**, a cycle is **both necessary and sufficient** for deadlock. If a resource type has **multiple instances**, a cycle is **necessary but NOT sufficient**.
- **Deadlock Avoidance (Banker's Algorithm):** Compute $\text{Need}[i][j] = \text{Max}[i][j] - \text{Allocation}[i][j]$. Maintain $\text{Work} = \text{Available}$. Repeatedly find unfinished $P_i$ with $\text{Need}_i \le \text{Work}$, then reclaim $\text{Work} \leftarrow \text{Work} + \text{Allocation}_i$. A state is **Safe** iff all $N$ processes finish in at least one safe sequence. **Unsafe $\neq$ Deadlocked** (it means deadlock *could* occur depending on future max requests).

---

## 4. Main Memory, Swapping & Virtual Memory

### 4.1 Contiguous Allocation, Paging & TLB Lookup

- **Contiguous Allocation Strategies:**
  - **First-Fit:** First sufficient hole; fastest scan, leaves scattered holes near the front.
  - **Best-Fit:** Smallest sufficient hole; full list scan, produces tiny unusable leftover holes.
  - **Worst-Fit:** Largest hole; full list scan, generally poorest memory utilization.
- **Fragmentation:** **External fragmentation** leaves total free memory fragmented into small non-contiguous holes (solved by **compaction** or **paging**). **Internal fragmentation** wastes unused bytes *inside* an allocated fixed-size block/page (average half a page on the final page per process).

```mermaid
flowchart TD
    CPU["CPU Virtual Address: p | d"] --> TLB{"Lookup Page p in TLB"}
    TLB -- "TLB Hit (Alpha)" --> FrameH["Frame f from TLB"]
    TLB -- "TLB Miss (1 - Alpha)" --> Walk["Walk Page Table in RAM (k levels)"]
    Walk --> Valid{"PTE Valid Bit == V?"}
    Valid -- "No (I)" --> Fault["Trap: Page Fault (Disk I/O)"]
    Valid -- "Yes (V)" --> FrameM["Load Frame f into TLB"]
    FrameH --> Phys["Physical Address: f * S + d"]
    FrameM --> Phys
    Fault --> Phys
    Phys --> RAM["Access Physical RAM"]
```

- **Page Table Variations:**
  - **Hierarchical (Multi-Level) Page Tables:** Split virtual page bits ($p = p_1 + p_2 + \dots$) so only active inner tables occupy RAM (e.g., 32-bit `10 | 10 | 12` for $4\text{ KB}$ pages).
  - **Hashed Page Tables:** Effective for sparse $64$-bit virtual spaces; chains colliding VPNs in buckets.
  - **Inverted Page Tables:** Single global table with **1 entry per physical frame** (`<PID, Virtual Page>`). Dramatically shrinks table size (scales with RAM, not virtual space) at the cost of linear/hash search and harder shared-memory aliasing.

### 4.2 Combined Frame Allocation & Swapping Conventions (Exercises 6.1–6.3)

| Regime | Admission / Eviction Trigger | Swap-Out Victim Rule | Reload / Swap-In Rule | Free-Frame Queue Order |
| :--- | :--- | :--- | :--- | :--- |
| **Ex 6.1 (No Swapping)** | Process needs $k$ frames; if free $< k$, enters admission queue | None (waits until resident process terminates) | Admitted FIFO once $\ge k$ frames free; then competes under SRTF | Dequeue from **front**; return freed frames to **tail** in page-table order |
| **Ex 6.2 (FIFO Swap-Out + SRTF Swap-In)** | Arriving job needs frames when RAM full | Swap out **oldest waiting (non-running) resident process** | When frames free, swap in backing-store process with **shortest remaining burst (SRTF)** | Same FIFO queue; report frames held during **final execution to completion** |
| **Ex 6.3 (LRU Swap-Out + Lazy Swap-In)** | Arriving job needs frames when RAM full | Evict resident process with **smallest last-used timestamp** (load time counts if never dispatched) | **On-demand (lazy):** swapped process reloads only when SRTF actually selects it next | Freed frames remain `Free` in queue while another resident job runs |

- **Modern Page Swapping & Mobile OS Constraints:** Linux swaps individual pages (not whole processes) using swap partitions/files with priority `-1` to `32767` (highest priority first; equal priorities interleaved). Mobile OSes (**iOS / Android**) avoid traditional flash swapping because of **limited flash write cycles** and **slower throughput**, relying instead on app memory-warning callbacks (iOS) or terminating background apps (Android).

### 4.3 Demand Paging, Copy-on-Write, Page Replacement & Thrashing

- **Demand Paging Fault Steps:** (1) MMU detects `Invalid` PTE $\to$ (2) hardware trap to kernel $\to$ (3) validate legality in PCB (abort if illegal, else locate frame) $\to$ (4) evict victim if RAM full (write back only if **Dirty/Modify bit = 1**) $\to$ (5) schedule disk read $\to$ (6) update PTE to `Valid`, update frame, **restart faulting instruction**.
- **Copy-on-Write (COW):** `fork()` shares physical frames read-only between parent and child; **first write** traps $\to$ OS allocates new frame, copies page bytes, remaps writer's PTE as writable, restarts write. Unmodified code/pages stay shared indefinitely.

| Page Replacement Policy | Eviction Rule | Bélády's Anomaly? | Stack Algorithm? | Implementation Notes |
| :--- | :--- | :---: | :---: | :--- |
| **FIFO** | Oldest loaded page in memory | **Yes** (more frames can increase faults) | No | Simple queue; ignores frequency/recency |
| **Optimal (OPT)** | Page not referenced for longest time in the *future* | **No** | Yes | Theoretical lower bound; impossible without future oracle |
| **LRU** | Page unreferenced for longest time in the *past* | **No** | Yes | Accurate locality approximation; costly counters or stack updates |
| **Second-Chance (Clock)** | Circular scan: `ref=0` $\to$ evict; `ref=1` $\to$ clear to `0` & advance | **Yes** (FIFO variant) | No | $O(1)$ hardware reference-bit approximation of LRU |

- **Frame Allocation & Thrashing Control:**
  - **Global vs. Local Replacement:** Global lets a process steal frames from others (higher system throughput, variable per-process runtime); Local isolates a process to its fixed frame quota.
  - **Thrashing Cascade:** Insufficient frames $\to$ high page faults $\to$ CPU utilization drops $\to$ scheduler mistakenly increases multiprogramming $\to$ new processes steal more frames $\to$ total throughput collapses.
  - **Defenses:** **Working-Set Model** ($D = \sum WSS_i > m \implies$ suspend process) and **Page-Fault Frequency (PFF)** (allocate frame if PFF $>$ Upper Bound; reclaim frame if PFF $<$ Lower Bound; suspend if high PFF with no free frames).

---

## 4.4 High-Yield Exam Checklist

- [ ] Can I distinguish **mechanism** from **policy**, and **monolithic** vs. **microkernel** fault behavior without guessing?
- [ ] Can I compute byte-by-byte interrupt CPU cycles vs. single-interrupt block **DMA** savings?
- [ ] Can I contrast **blocking**, **non-blocking (`EWOULDBLOCK`)**, and **asynchronous** I/O, as well as `_kbhit()` polling vs. `getch()`?
- [ ] Can I trace `fork()` process trees (including short-circuit `&&`/`||` conditions), `execvp()` PID preservation, and Zombie vs. Orphan cleanup?
- [ ] Can I decode raw **little-endian** 32-byte kernel PCB hex dumps by reversing byte significance from high address to low address?
- [ ] Can I apply **Amdahl's Law** for both finite cores $N$ and the $N \to \infty$ asymptotic limit?
- [ ] Can I hand-trace single-core **Round Robin** using the **arrival-before-requeue** rule and compute exact queue snapshots, $CT$, $TAT$, $WT$, and $RT$?
- [ ] Can I trace **Dual-Core Preemptive SJF (SRTF)** tick-by-tick using the **earlier-arrival tie-breaking** rule?
- [ ] Can I identify why **MLQ** differs from **MLFQ** regarding process queue promotion/demotion?
- [ ] Can I verify all three Critical-Section properties, explain why **Peterson's** fails under hardware reordering, and spot **Bounded-Buffer lock-ordering deadlocks**?
- [ ] Can I check Coffman's 4 conditions, distinguish RAG single- vs. multi-instance cycle rules, and run **Banker's Algorithm** safety checks?
- [ ] Can I perform **First/Best/Worst Fit** allocations and strict $0 \le LA < \text{Limit}$ bounds checks?
- [ ] Can I derive paging bit splits ($p$, $d$, $f$), multi-level page table sizes, and trap immediately on `Valid = I` even when a stale frame number is shown?
- [ ] Can I compute **TLB EAT** (single- and multi-level) and **Demand Paging EAT** with matching time units ($\text{ns}$ vs. $\text{ms}$)?
- [ ] Can I trace **FIFO, OPT, LRU, and Clock** replacement strings, spot **Bélády's Anomaly**, evaluate **Working-Set ($D > m$)**, and trace **combined SRTF + swapping** (Exercises 6.1–6.3)?

---

## 5. Comprehensive Practice Exam

1. A dual-core workstation runs an application whose user-level thread library uses the **Many-to-One** model. While Thread $T_1$ holds a process-local mutex and executes a blocking `read()` system call, Thread $T_2$ sits ready to write to a shared page duplicated via **Copy-on-Write (COW)** after a recent `fork()`. What happens immediately?
    - **A)** Thread $T_2$ migrates to Core 2, triggers a COW page fault, receives a private writable frame, and finishes ahead of $T_1$
    - **B)** The entire process blocks in the kernel on $T_1$'s `read()`, preventing $T_2$ from running on Core 2 or triggering the COW write fault until `read()` completes
    - **C)** The kernel automatically upgrades the process to a One-to-One model so $T_2$ can service the COW trap concurrently
    - **D)** The OS terminates the child process immediately because COW pages cannot coexist with blocking I/O

2. [MSQ] Which of the following statements accurately characterize operating system synchronization and scheduling mechanisms? (Select all that apply)
    - **A)** In a Monitor, calling `signal()` on a condition variable when no thread is blocked on that condition has no persistent effect
    - **B)** A cycle in a Resource-Allocation Graph proves deadlock unconditionally even when every resource type has three identical instances
    - **C)** In basic Multilevel Queue (MLQ) scheduling, processes remain permanently assigned to their initial queue without aging-based promotion
    - **D)** Acquiring the mutex lock before `sem_wait(&empty)` in a Bounded-Buffer producer risks deadlock when the buffer is full

3. [INPUT] A $4\text{ KB}$ ($2^{12}\text{ B}$) paging system has a TLB hit time of $1\text{ ns}$, a main memory access time of $80\text{ ns}$, a $2$-level page table, and a TLB hit rate of $\alpha = 0.90$. Assuming zero page faults and sequential lookup (TLB checked first; on a miss, both page-table levels in RAM are read before accessing the target datum in RAM), what is the **Effective Access Time (EAT) in nanoseconds**? (Enter a number rounded to 2 decimal places, without units.)

4. [BLANK] A $32$-bit logical address space uses $4\text{ KB}$ ($2^{12}\text{ B}$) pages with $4\text{ GB}$ ($2^{32}\text{ B}$) physical RAM and a single-level Page Table whose entries are each $4\text{ bytes}$. Part of the active Page Table maps Page `0 -> Frame 7 (V)`, Page `1 -> Frame 3 (V)`, and Page `2 -> Frame 9 (I)`. Complete the system parameters and translations below:

| Parameter / Logical Address | Value / Physical Address / Status |
| :--- | :---: |
| Offset bits ($d$) | {{1}} |
| Single-level Page Table size (in MB) | {{2}} |
| $LA = 4{,}100$ decimal Physical Address (or `Trap`) | {{3}} |
| $LA = 8{,}200$ decimal Physical Address (or `Trap`) | {{4}} |

5. A system uses $8$ physical frames (`[1, 3, 5, 7, 0, 2, 4, 6]`), requires $4$ frames per process, schedules CPU bursts via **SRTF**, and enforces **Exercise 6.3 LRU swap-out with on-demand lazy swap-in**. Processes arrive as $P_1(AT=0, BT=6)$, $P_2(AT=1, BT=8)$, and $P_3(AT=2, BT=3)$. Which process gets swapped out at $t = 2$, and what frames does $P_2$ hold during its final execution?
    - **A)** $P_1$ is swapped out at $t = 2$; $P_2$ holds `[1, 3, 5, 7]` during its final execution
    - **B)** $P_2$ is swapped out at $t = 2$; $P_2$ reloads lazily at $t = 9$ into `[0, 2, 4, 6]` after $P_3$ and $P_1$ complete
    - **C)** $P_2$ is swapped out at $t = 2$; $P_2$ reloads eagerly into `[0, 2, 4, 6]` immediately when $P_3$ finishes at $t = 5$
    - **D)** $P_3$ must wait in an admission queue at $t = 2$ because $P_2$ has not yet executed on the CPU

### Answer Key & Explanations

1. **B)** In the Many-to-One model, all user threads share one kernel-schedulable thread; when $T_1$ blocks in `read()`, the kernel suspends the sole kernel thread, stalling the entire process including $T_2$ across all cores. A is false (requires 1:1 or M:N with available LWPs), C is false (OS does not dynamically convert threading models), and D is false (COW coexists normally with I/O).
2. **A, C, D)** Monitor condition `signal()` has no memory if no thread is waiting (A). Basic MLQ statically pins processes without inter-queue promotion, unlike MLFQ (C). Locking the shared mutex before waiting on `empty` causes the producer to sleep holding the mutex while the buffer is full, starving the consumer that needs the mutex to free a slot (D). B is false because with multi-instance resources, a cycle is necessary but not sufficient for deadlock.
3. **[97; 97.0; 97.00]** On a TLB hit ($\alpha = 0.90$), time is $T_{\text{TLB}} + T_m = 1 + 80 = 81\text{ ns}$. On a TLB miss ($1 - \alpha = 0.10$), with a $2$-level page table, the hardware checks the TLB ($1\text{ ns}$), walks outer + inner page tables ($2 \times 80 = 160\text{ ns}$), and reads data ($80\text{ ns}$), totaling $1 + 3(80) = 241\text{ ns}$. Thus $EAT = 0.90(81) + 0.10(241) = 72.9 + 24.1 = 97.0\text{ ns}$.
4. **[1: 12; 2: 4/4 MB; 3: 12292/12,292; 4: Trap/trap]** With $4\text{ KB} = 2^{12}\text{ B}$ pages, offset $d = 12\text{ bits}$. Pages $= 2^{32} / 2^{12} = 2^{20}$, so Page Table size $= 2^{20} \times 4\text{ B} = 4\text{ MB}$. For $LA = 4{,}100$, $P = 1$, $r = 4$, Page 1 is Valid in Frame 3, so $PA = 3 \times 4096 + 4 = 12{,}292$. For $LA = 8{,}200$, $P = 2$, which has Valid bit `I`, raising a `Trap` regardless of stale Frame `9`.
5. **B)** At $t = 0$, $P_1$ loads into `[1, 3, 5, 7]`. At $t = 1$, $P_2$ loads into `[0, 2, 4, 6]` (never executes, so `last-used = 1`) while $P_1$ continues running `[1, 2)` (`last-used = 2`, remaining $= 4$). At $t = 2$, $P_3$ ($BT = 3$) arrives; $P_2$ is the LRU victim ($1 < 2$), moves to the backing store, and yields `[0, 2, 4, 6]` to $P_3$, which preempts $P_1$. When $P_3$ finishes at $t = 5$, it appends `[0, 2, 4, 6]` to the free queue; under on-demand lazy swap-in, $P_2$ stays in the backing store while resident $P_1$ runs $[5, 9)$. At $t = 9$, $P_1$ appends `[1, 3, 5, 7]` to the tail (`[0, 2, 4, 6, 1, 3, 5, 7]`), and SRTF dispatches $P_2$, dequeuing `[0, 2, 4, 6]` from the front. A misidentifies the LRU victim, C describes eager swap-in, and D confuses no-swap Ex. 6.1 with LRU swapping.

## References & Navigation

- **Previous Topic:** [[[REV] CSARCH2 Comprehensive Reviewer and Practice Exam]]
- **Next Topic:** None
- **Prerequisites:** [[Course Overview & Architecture Foundations]], [[IO Organization & Interrupt Handling]], [[Memory System Organization & Hierarchy]], [[Virtual Memory & Address Translation (Paging & TLB)]]
- **Course Modules:** [[CSOPESY 01 - Introduction]], [[CSOPESY 02 - Operating System Structure]], [[CSOPESY 03 - IO and Display]], [[CSOPESY 04 - Processes]], [[CSOPESY 05 - Threads]], [[CSOPESY 06 - CPU Scheduling]], [[CSOPESY 07 - Synchronization Tools]], [[CSOPESY 08 - Main Memory]], [[CSOPESY 09 - Virtual Memory]]
- **Exercises & Mock Exam:** [[[EX] Exercise 4 - Process Control Block Analysis]], [[[EX] Exercise 5 - Paging and Address Translation]], [[[EX] Exercise 6 - Frame Allocation and Memory Swapping]], [[[EX] Exercise 6.3 - Paging and LRU Swapping]], [[[QZ] CSOPESY Comprehensive Finals Mock Exam]]
- **Cross-Curricular Connections:** [[Cache Memory Principles & Mapping Architectures]], [[Sockets Programming]], [[[REV] CSNETWK Comprehensive Finals Reviewer]], [[Memory Safety Protections and Vulnerability Classes]], [[Memory Forensics and Volatility 3 Analysis]], [[Static and Dynamic Binary Analysis]]
