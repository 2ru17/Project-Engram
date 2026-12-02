---
id: csopesy_comprehensive_finals_mock_exam
type: note
course: CSOPESY
topic: "CSOPESY Comprehensive Finals Mock Exam"
status: completed
---

> [!info] Document Metadata
> - **Course:** `=this.course`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSOPESY]] #[[Operating Systems]] #[[CPU Scheduling]] #[[Synchronization]] #[[Memory Management]] #[[Virtual Memory]] #[[Quiz]] #[[Finals]]

---

# CSOPESY Comprehensive Finals Mock Exam

## Exam Overview & Syllabus Blueprint

This 100-item cover-to-cover mock examination tests every module of **CSOPESY (Operating Systems)**—from dual-mode hardware foundations, system calls, I/O, and display loops through processes, threads, CPU scheduling, synchronization, main memory, and virtual memory. Every computational and trace problem follows authoritative course conventions: Round Robin uses **arrival-before-requeue** at quantum boundaries, Dual-Core Preemptive SJF (SRTF) breaks remaining-burst ties in favor of the **earlier-arriving resident process**, and memory swapping distinguishes no-swap admission queues (Ex. 6.1), FIFO swap-out + SRTF swap-in (Ex. 6.2), and LRU swap-out + on-demand lazy swap-in (Ex. 6.3).

| Part | Coverage (Modules) | Item Range | MCQ | `[MSQ]` | `[INPUT]` | `[BLANK]` | Total |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Part I** | OS Foundations, Structure, I/O & Display, Processes & Threads (01–05) | `1–25` | 12 | 5 | 5 | 3 | **25** |
| **Part II** | CPU Scheduling, Synchronization Tools & Deadlocks (06–07) | `26–50` | 12 | 5 | 5 | 3 | **25** |
| **Part III** | Main Memory, Address Translation & Virtual Memory (08–09) | `51–75` | 12 | 5 | 5 | 3 | **25** |
| **Part IV** | Departmental Challenge & Cross-Module Synthesis (All Modules) | `76–100` | 12 | 5 | 5 | 3 | **25** |
| **Total** | **Full CSOPESY Syllabus** | **`1–100`** | **48** | **20** | **20** | **12** | **100** |

**Interactive Formatting Notes:** Single-choice MCQs require one selection (`A`–`D`); `[MSQ]` items require selecting **all** true options; `[INPUT]` items accept exact integers, decimals within $\pm 0.01$, fractions, or specified format strings; `[BLANK]` items embed inline or tabular `{{n}}` slots verified independently.

---

## Multiple Choice Questions

1. While running in User Mode (mode bit = 1), an application attempts to execute a machine instruction that modifies the MMU Base Register directly without invoking a system call. How does the hardware respond?
    - **A)** It generates an illegal-instruction trap to the OS kernel, which switches the mode bit to 0 and terminates the offending process
    - **B)** It executes the instruction using the application's stack pointer because Base Register updates are unprivileged
    - **C)** It silently converts the instruction into a non-blocking I/O request and queues it for the DMA controller
    - **D)** It flushes the L1 instruction cache and lets the user program retry in User Mode

2. An operating system originally built as a single Ring-0 binary experiences system-wide kernel panics whenever a third-party USB audio driver dereferences a null pointer. Moving the audio driver out of Ring 0 into an isolated user-space daemon that communicates over IPC describes transitioning toward which architecture?
    - **A)** Layered monolithic kernel with static driver linking
    - **B)** Microkernel architecture
    - **C)** Loadable Kernel Module (LKM) running in supervisor mode
    - **D)** Direct firmware-resident executive

3. Under the principle of separating mechanism from policy in operating system engineering, which design decision is strictly a **policy**?
    - **A)** Providing a hardware mode bit that separates privileged from unprivileged CPU instructions
    - **B)** Implementing an Interrupt Vector Table of ISR pointers in protected low memory
    - **C)** Assigning background batch processes a lower base priority and a longer time slice than interactive UI threads
    - **D)** Including a programmable interval timer circuit on the motherboard to generate periodic IRQs

4. During a standard C compilation and execution workflow across `scheduler.c` and `main.c`, which component resolves external symbol references across `.o` files and embeds references to shared `.so` libraries before program launch?
    - **A)** Preprocessor
    - **B)** Compiler back-end
    - **C)** Relocating Loader
    - **D)** Linker (`ld`)

5. Why does developing a bare-metal OS kernel require bootloaders, ISO image generation, and testing inside a virtual machine like QEMU, whereas developing a user-space CSOPESY console emulator does not?
    - **A)** A bare-metal kernel initializes hardware and executes directly on raw CPU rings without a host OS, whereas an emulator compiles as a normal user executable using host system APIs
    - **B)** A bare-metal kernel cannot be written in C or C++, whereas user-space emulators require C++ templates
    - **C)** User-space emulators automatically bypass the host MMU and control physical RAM directly
    - **D)** Bare-metal kernels only run on ARM CPUs while user-space emulators are limited to x86-64 CPUs

6. A network daemon calls `read(sock_fd, buf, 512)` on a socket opened with `O_NONBLOCK`. No incoming packet has arrived yet, so `read()` returns `-1` with `errno == EWOULDBLOCK`, and the daemon continues redrawing its status frame before checking again on the next tick. Which I/O model is this?
    - **A)** Synchronous Blocking I/O
    - **B)** Synchronous Non-Blocking I/O
    - **C)** Asynchronous Event-Driven I/O with kernel callbacks
    - **D)** Programmed Byte-Level DMA I/O

7. Three separate user applications issue simultaneous print jobs to a single shared laser printer that cannot handle interleaved byte streams. Which Kernel I/O subsystem service intercepts each job, buffers it to temporary disk files, and dispatches complete jobs sequentially?
    - **A)** Memory-Mapped I/O
    - **B)** Double Buffering
    - **C)** Spooling
    - **D)** Disk Arm Scheduling

8. In a standard virtual address space layout of a 64-bit Linux C process, which region grows toward lower virtual addresses as nested function calls push local frames and return addresses?
    - **A)** Text segment
    - **B)** BSS segment
    - **C)** Heap segment
    - **D)** Stack segment

9. A parent process spawns a child with `fork()`. The child completes its computation and calls `exit(0)`, but the parent enters an infinite network loop without ever calling `wait()` or `waitpid()`. What state does the terminated child remain in?
    - **A)** Zombie process (retaining a PID entry and exit status in the kernel process table)
    - **B)** Orphan process (immediately adopted and reaped by `systemd` while the parent is still alive)
    - **C)** Running process (continuing to consume CPU slices on another core)
    - **D)** Swapped process (written to backing store until a signal arrives)

10. Two local telemetry processes on the same workstation must exchange $4\text{ GB/s}$ of sensor frames with minimal OS involvement after initialization. Which IPC mechanism provides the highest throughput?
    - **A)** Anonymous POSIX pipes copying bytes through kernel buffers on every `write()`/`read()`
    - **B)** Shared memory regions mapped into both processes' page tables
    - **C)** POSIX message queues serializing each frame via kernel-mode copies
    - **D)** TCP loopback sockets traversing the full network stack

11. An application links against a **Many-to-One** user-level thread library and spawns four compute threads on a 4-core CPU. One thread invokes a blocking disk `read()` syscall. What happens to the other three runnable threads?
    - **A)** They migrate across the remaining three CPU cores and keep executing in parallel
    - **B)** The kernel spawns three extra kernel threads automatically to keep the remaining threads active
    - **C)** All threads in the process stall because the single underlying kernel thread blocks inside the OS
    - **D)** Only threads sharing open file descriptors block while pure compute threads continue

12. One worker thread in a multithreaded process modifies a shared linked list while holding a mutex lock, and another thread abruptly terminates that worker using **asynchronous cancellation**. What is the primary hazard of this approach?
    - **A)** The process is automatically converted from 1:1 threading to Many-to-One threading
    - **B)** Thread-local storage variables are promoted into the shared global Data segment
    - **C)** Deferred cancellation flags prevent the target thread from ever exiting
    - **D)** The target thread may die mid-update without releasing its mutex or restoring structural invariants, leaving shared state corrupted or deadlocked

13. [MSQ] Which of the following statements accurately describe OS services and system-call parameter passing? (Select all that apply)
    - **A)** Resource allocation and accounting are classified as OS services geared toward system efficiency rather than direct user convenience
    - **B)** When a system call requires more arguments than available CPU registers, the caller commonly stores them in a memory block/table and passes the block's address in a register (or pushes them onto the stack)
    - **C)** Application developers usually invoke portable library APIs (such as POSIX `libc` functions) rather than issuing raw kernel trap numbers directly
    - **D)** Memory-mapped I/O forces every system call parameter to be transmitted over the PCIe disk bus

14. [MSQ] Which of the following statements about I/O mechanisms, polling, and console display paradigms are TRUE? (Select all that apply)
    - **A)** `_kbhit()` in `<conio.h>` performs a non-blocking check for pending keyboard input, unlike `getch()` which blocks until a key arrives
    - **B)** A real-time console render loop refreshes continuously on fixed ticks without blocking for input events, whereas an event-driven program waits for external events
    - **C)** Immediate-mode rendering redraws UI elements directly from current application state each frame rather than retaining a persistent framework-managed widget tree
    - **D)** Polling is always slower than interrupt-driven I/O even when the device controller becomes ready in fewer cycles than a single interrupt context switch

15. [MSQ] Which of the following process state transitions and scheduler assignments are valid in the standard 5-state OS process model? (Select all that apply)
    - **A)** The Long-Term Scheduler controls the degree of multiprogramming by admitting processes from `New` to `Ready`
    - **B)** A process in `Running` moves directly to `Waiting` when it requests blocking disk I/O or calls `wait()` on an active child
    - **C)** A `Waiting` process transitions directly to `Running` upon I/O completion without passing through the `Ready` queue
    - **D)** A timer interrupt expiring a process's time slice moves it from `Running` to `Ready`

16. [MSQ] Within a multithreaded process containing three POSIX threads (`T1`, `T2`, `T3`), which components are **shared** across all three threads rather than kept private per thread? (Select all that apply)
    - **A)** Compiled instructions in the Text segment
    - **B)** Each thread's call stack and saved register set
    - **C)** Global variables in the Data/BSS segments and dynamic allocations on the Heap
    - **D)** Open file descriptors and process-wide signal dispositions

17. [MSQ] Which statements accurately describe multicore parallelism, implicit threading, and OS task creation? (Select all that apply)
    - **A)** Data parallelism distributes subsets of the same dataset across multiple cores executing the same operation, whereas task parallelism assigns distinct operations to different cores
    - **B)** Thread pools bound peak concurrency and eliminate repeated thread creation/teardown syscall overhead for bursty short-lived tasks
    - **C)** In Linux, threads and processes are both represented internally as kernel tasks created via `clone()` with configurable sharing flags
    - **D)** In the Many-to-Many ($M:N$) model, a process with 8 user threads mapped onto 2 kernel threads can execute up to 8 threads in parallel simultaneously across 8 hardware cores

18. [INPUT] A disk controller transfers an $8\text{ KB}$ ($8{,}192$-byte) block into RAM. Each interrupt context switch consumes $60\text{ CPU cycles}$. Interrupt-driven I/O raises one interrupt per byte, whereas DMA raises exactly one interrupt for the entire block. How many **CPU cycles are saved** by using DMA instead of byte-level interrupt-driven I/O? (Enter an integer only.)

19. [INPUT] During a $1$-second ($1{,}000{,}000\ \mu\text{s}$) observation window on a single-core CPU, hardware timers and peripherals generate $2{,}500$ interrupts, each costing $20\ \mu\text{s}$ of context-switch and ISR overhead. What percentage of total CPU time remains available for non-interrupt execution? (Enter a numeric percentage value such as `95`, without the `%` symbol.)

20. [INPUT] Consider the C snippet below on a POSIX OS where every `fork()` succeeds and standard output is flushed per line. How many **total processes** (counting the original parent process) exist across the entire execution tree by the time `printf("X\n")` executes? (Enter an integer only.)

```c
int main(void) {
    if (fork() && fork()) {
        fork();
    }
    fork();
    printf("X\n");
    return 0;
}
```

21. [INPUT] A parallel video-encoding pipeline spends $20\%$ of its total serial runtime in strictly sequential I/O parsing ($S = 0.20$), while the remaining $80\%$ is perfectly parallelizable across cores. According to Amdahl's Law, what is the maximum theoretical **speedup** achievable with $N = 8$ CPU cores? (Round to 2 decimal places, without units.)

22. [INPUT] A single-level cache-to-memory hierarchy has a cache hit rate $H = 0.94$, cache access time $T_c = 4\text{ ns}$, and main memory access time $T_m = 120\text{ ns}$ under **sequential lookup** (RAM is queried only after a cache miss). Compute the **Effective Access Time (EAT) in nanoseconds**. (Round to 2 decimal places, without units.)

23. [BLANK] Complete the process memory and lifecycle invariants below by filling in the exact standard OS term for each blank:

A process's dynamically allocated memory via `malloc()` resides in the {{1}} segment (which grows toward higher addresses). If a child process finishes executing via `exit()` before its parent invokes `waitpid()`, it lingers in the process table as a {{2}} process; conversely, if the parent terminates first while the child is still running, the child becomes an {{3}} process and is adopted by `init`/`systemd`.

24. [BLANK] Complete the I/O and display architecture matrix below with the exact standard symbol, status constant, or OS mechanism:

| Scenario / Behavior | Exact Term or Constant |
| :--- | :---: |
| Non-blocking C `<conio.h>` function returning nonzero when a key is queued | {{1}} |
| POSIX `errno` value returned immediately by non-blocking `read()` when no data is ready | {{2}} |
| Kernel service serializing exclusive printer output via temporary disk files | {{3}} |
| Display architecture where the framework stores a persistent scene/widget tree | {{4}} |

25. [BLANK] Below is a 32-byte raw kernel hex dump (`0xC0002000`–`0xC000201F`) representing one `struct process_control_block` on a **little-endian** architecture using the 32-byte layout (`+0x00` 4B `pid`, `+0x04` 4B `state` where `0=NEW, 1=READY, 2=RUNNING, 3=WAITING, 4=TERMINATED`, `+0x08` 8B `program_counter`, `+0x10` 4B `memory_limit` in bytes, `+0x14` 4B `open_files_count`, `+0x18` 8B `parent_pcb_ptr`):

| Address | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 | +A | +B | +C | +D | +E | +F |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0xC0002000` | `00` | `0C` | `00` | `00` | `03` | `00` | `00` | `00` | `10` | `B2` | `40` | `00` | `00` | `00` | `00` | `00` |
| `0xC0002010` | `00` | `00` | `20` | `00` | `0E` | `00` | `00` | `00` | `00` | `10` | `00` | `C0` | `00` | `00` | `00` | `00` |

Decode the four PCB fields into the table below:

| Decoded `pid` (decimal) | Process State Name | Decoded `memory_limit` (in KiB, numeric only) | Decoded `open_files_count` (decimal) |
| :---: | :---: | :---: | :---: |
| {{1}} | {{2}} | {{3}} | {{4}} |

26. Under which two scheduling events does a strictly **non-preemptive (cooperative)** CPU scheduler make its dispatch decisions?
    - **A)** When a running process blocks for I/O or terminates cleanly
    - **B)** When a hardware timer interrupt expires or a higher-priority process becomes ready
    - **C)** When an interrupt moves a process from `Waiting` to `Ready` or from `Running` to `Ready`
    - **D)** Only when the Long-Term Scheduler admits a new job from disk into RAM

27. Which statement accurately separates the **Short-Term Scheduler** from the **Dispatcher** in CPU scheduling?
    - **A)** The dispatcher estimates future burst lengths using exponential averaging, whereas the short-term scheduler writes hardware interrupt vectors
    - **B)** The short-term scheduler selects which ready process executes next, whereas the dispatcher performs the PCB context switch, switches to user mode, and jumps to the selected process's program counter
    - **C)** The dispatcher runs only during boot, whereas the short-term scheduler handles disk swapping
    - **D)** The short-term scheduler runs in user mode, whereas the dispatcher executes exclusively inside user threads

28. Why does First-Come, First-Served (FCFS) scheduling suffer from severe average waiting times when a long CPU-bound process arrives just ahead of several short I/O-bound processes?
    - **A)** Exponential aging increases the CPU-bound process's priority continuously
    - **B)** Frequent timer preemptions double dispatch latency across short jobs
    - **C)** The **convoy effect** forces all quick I/O-bound processes to wait behind the non-preemptible long CPU burst, leaving I/O controllers idle
    - **D)** FCFS prevents short processes from ever entering the `Ready` queue once memory fills

29. A real-time monitoring system uses static Priority Scheduling where low numeric priorities rarely receive CPU time during heavy foreground load, starving background log flushers indefinitely. Which standard technique resolves this **starvation**?
    - **A)** Shrinking the hardware timer frequency to zero
    - **B)** Converting the scheduler to non-preemptive FCFS for high-priority tasks only
    - **C)** Eliminating the `Waiting` state from the process lifecycle
    - **D)** Applying **aging** to gradually boost the priority of processes waiting long durations in the ready queue

30. In Round Robin (RR) CPU scheduling with time quantum $q$, what happens when $q$ is chosen to be much larger than every process's CPU burst?
    - **A)** Round Robin effectively degenerates into non-preemptive FCFS because every job completes before its quantum expires
    - **B)** Context-switch overhead explodes toward 100% because timers preempt processes mid-instruction
    - **C)** Processes experience severe starvation identically to static Priority Scheduling
    - **D)** Round Robin automatically converts into Shortest Remaining Time First (SRTF)

31. What structural distinction separates a standard **Multilevel Queue (MLQ)** scheduler from a **Multilevel Feedback Queue (MLFQ)** scheduler?
    - **A)** MLQ allows processes to run concurrently on multiple cores, whereas MLFQ is restricted to single-core CPUs
    - **B)** Standard MLQ permanently assigns processes to a fixed queue, whereas MLFQ dynamically demotes CPU-bound processes and promotes aging processes between queues
    - **C)** MLQ enforces a fixed $2\text{ ms}$ time quantum across all queues, whereas MLFQ prohibits Round Robin inside any queue
    - **D)** MLQ prevents starvation natively via dynamic aging, whereas MLFQ never uses aging

32. On a Symmetric Multiprocessing (SMP) workstation, why does Linux **processor affinity** prefer keeping a runnable thread scheduled on the same physical CPU core?
    - **A)** Because user threads cannot execute `syscall` instructions on cores other than Core 0
    - **B)** Because moving a process across cores triggers a fatal page fault on every instruction
    - **C)** To avoid invalidating and repopulating warm L1/L2 CPU cache lines built up by that thread on its previous core
    - **D)** To guarantee System-Contention Scope (SCS) locks out all other threads on the host

33. In the Critical-Section Problem, which formal requirement guarantees that after process $P_i$ makes a request to enter its critical section, there is a strict upper limit on how many times competing processes can enter before $P_i$ is granted entry?
    - **A)** Mutual Exclusion
    - **B)** Progress
    - **C)** Priority Inheritance
    - **D)** Bounded Waiting

34. Although Peterson's two-process software algorithm mathematically satisfies Mutual Exclusion, Progress, and Bounded Waiting, why can it fail on modern multi-core CPUs unless memory barriers are inserted?
    - **A)** Compilers and out-of-order CPUs can reorder independent loads and stores to `flag[]` and `turn`, letting both processes enter the critical section simultaneously
    - **B)** Modern x86/ARM CPUs lack boolean memory types in hardware
    - **C)** Peterson's solution depends on non-maskable interrupts firing every instruction cycle
    - **D)** `turn` overflows a 64-bit integer after two iterations

35. On a **single-core** system with non-preemptive or priority-preemptive scheduling, why is acquiring a busy-wait **spinlock** for a long critical section especially dangerous?
    - **A)** Spinlocks automatically disable paging across the entire kernel
    - **B)** A spinning thread burns CPU cycles while no other thread can run on the sole core to release the lock (and can deadlock completely if a high-priority waiter preempts a low-priority holder)
    - **C)** Spinlocks allocate kernel memory on every loop iteration, triggering immediate OOM kills
    - **D)** Spinlocks convert binary semaphores into negative counting semaphores

36. Inside a **Monitor** abstract data type, thread $T_1$ invokes `cond.signal()` on condition variable `not_empty` when zero threads are currently suspended on `not_empty`. What happens next when thread $T_2$ enters the monitor and immediately executes `cond.wait()`?
    - **A)** $T_2$ proceeds immediately without blocking because the monitor increments `not_empty`'s internal counter to 1
    - **B)** The monitor throws a runtime deadlock exception to $T_1$
    - **C)** $T_2$ blocks because a monitor condition `signal()` has no effect when no thread is waiting, unlike a semaphore's persistent counter
    - **D)** $T_1$ is forcibly suspended until $T_2$ exits the monitor

37. In the classic **Dining Philosophers Problem** with 5 philosophers and 5 chopsticks, all five pick up their left chopstick simultaneously and block forever waiting for their right chopstick. Which Coffman condition is broken if odd-numbered philosophers pick up left-then-right while even-numbered philosophers pick up right-then-left?
    - **A)** Mutual Exclusion
    - **B)** Hold and Wait
    - **C)** No Preemption
    - **D)** Circular Wait

38. [MSQ] Which mathematical and behavioral invariants hold for single-core CPU scheduling on any finite batch of CPU-bound jobs with integer arrivals and bursts? (Select all that apply)
    - **A)** Across any scheduling algorithm on the same workload, $\text{Avg } TAT - \text{Avg } WT = \text{Avg } BT$
    - **B)** Preemptive SRTF achieves the provably minimum average waiting time among all single-core scheduling policies for a given workload
    - **C)** Round Robin typically achieves lower average response time than non-preemptive FCFS while incurring more context switches
    - **D)** Non-preemptive SJF always produces strictly smaller average waiting time than FCFS even when all processes arrive at $t = 0$ with identical burst times

39. [MSQ] Which properties hold for hardware synchronization primitives such as `TestAndSet()` and `CompareAndSwap()` (CAS)? (Select all that apply)
    - **A)** Hardware executes the read-test-and-modify sequence atomically as a single uninterruptible bus/cache-locked step
    - **B)** A naive `while (TestAndSet(&lock));` spin loop enforces Mutual Exclusion and Progress
    - **C)** A naive `while (TestAndSet(&lock));` spin loop automatically guarantees Bounded Waiting without extra waiting arrays
    - **D)** `CompareAndSwap(val, expected, new_val)` updates `*val` to `new_val` only when `*val == expected` and returns the original value

40. [MSQ] Analyze the POSIX Producer-Consumer implementation using `sem_t empty` (init $N$), `sem_t full` (init $0$), and `pthread_mutex_t mutex`. Which statements are TRUE? (Select all that apply)
    - **A)** On a blocking semaphore `wait(S)`, decrementing `S` below zero places the calling thread into the semaphore's wait queue
    - **B)** Reversing the producer order to `pthread_mutex_lock(&mutex)` *before* `sem_wait(&empty)` can deadlock when the buffer becomes full
    - **C)** A counting semaphore initialized to `1` cannot enforce mutual exclusion between two competing threads
    - **D)** Swapping `pthread_mutex_unlock(&mutex)` and `sem_post(&full)` at the end of the producer does not cause deadlock, though releasing the mutex first reduces lock contention

41. [MSQ] Which statements accurately describe **deadlocks** and **Resource-Allocation Graphs (RAG)**? (Select all that apply)
    - **A)** A deadlock requires all four Coffman conditions—Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait—to hold simultaneously
    - **B)** In a RAG where every resource type has **exactly one** instance, a directed cycle is both necessary and sufficient for deadlock
    - **C)** In a RAG where resource types have **multiple instances**, a cycle is necessary but NOT sufficient to prove deadlock
    - **D)** Every **unsafe** state in Banker's Algorithm is already deadlocked at the current instant

42. [MSQ] Which statements correctly contrast synchronization problems, starvation, and OS-specific locking tools? (Select all that apply)
    - **A)** In the first Readers-Writers solution (prioritizing readers), continuous incoming readers can starve a waiting writer indefinitely
    - **B)** In starvation, the overall system still makes progress for other threads, whereas in deadlock, involved processes make zero progress
    - **C)** On Linux, kernel code uses spinlocks for brief critical sections where sleeping is forbidden and mutexes when holding threads may block
    - **D)** On Windows, user-mode `CRITICAL_SECTION` objects always trap into the kernel on uncontended acquisition just like Dispatcher objects

43. [INPUT] A CPU scheduler uses Exponential Averaging ($\tau_{n+1} = \alpha t_n + (1 - \alpha)\tau_n$) with smoothing factor $\alpha = 0.5$ and initial burst prediction $\tau_0 = 10\text{ ms}$. The process executes three observed CPU bursts of lengths $t_0 = 6\text{ ms}$, $t_1 = 4\text{ ms}$, and $t_2 = 8\text{ ms}$. What is the next predicted burst $\tau_3$ in milliseconds? (Enter a number without units.)

44. [INPUT] Four processes execute on a single-core CPU under **Round Robin** with time quantum $q = 4\text{ ms}$ using the course **arrival-before-requeue** convention (arrivals at or before a quantum expiration enter the tail of the ready queue before the preempted process re-queues): $P_1(AT=0, BT=9)$, $P_2(AT=2, BT=5)$, $P_3(AT=4, BT=3)$, $P_4(AT=6, BT=6)$. Compute the **Average Waiting Time** in milliseconds across all four processes. (Round to 2 decimal places, without units.)

45. [INPUT] On a single-core CPU with workload $P_1(AT=0, BT=8)$, $P_2(AT=1, BT=4)$, $P_3(AT=2, BT=9)$, and $P_4(AT=3, BT=2)$, compute the exact **SRTF Average Waiting Time** in milliseconds. (Round to 2 decimal places, without units.)

46. [INPUT] A blocking counting semaphore $S$ (following the textbook signed-counter convention where negative values equal the count of blocked threads) is initialized to `7`. Across concurrent threads, `12` `wait(S)` calls and `3` `signal(S)` calls execute without deadlock. What is the resulting integer value of $S$? (Enter a signed integer only.)

47. [INPUT] A single-core CPU runs **Preemptive Priority Scheduling** (smaller integer = highest priority) on four processes: $P_1(AT=0, BT=6, \text{Pri}=3)$, $P_2(AT=1, BT=3, \text{Pri}=1)$, $P_3(AT=2, BT=4, \text{Pri}=2)$, and $P_4(AT=5, BT=2, \text{Pri}=1)$. Compute the **Average Waiting Time** in milliseconds across all four processes. (Round to 2 decimal places, without units.)

48. [BLANK] Using the exact **Round Robin ($q = 4\text{ ms}$, arrival-before-requeue)** trace from Item 44 ($P_1(0,9)$, $P_2(2,5)$, $P_3(4,3)$, $P_4(6,6)$), fill in the missing schedule snapshots and process metrics (enter comma-separated names like `P1, P4, P2` for the ready queue):

| Ready Queue at $t = 9$ | Running Process at $t = 13$ | Completion Time of $P_2$ | Turnaround Time of $P_1$ | Waiting Time of $P_4$ |
| :---: | :---: | :---: | :---: | :---: |
| {{1}} | {{2}} | {{3}} | {{4}} | {{5}} |

49. [BLANK] Match each synchronization or scheduling safeguard to its exact canonical OS term in the table below:

| Problem / Mechanism Description | Canonical Term |
| :--- | :---: |
| Upper limit on how many times competitors enter CS while a waiting thread requests entry | {{1}} |
| High-level ADT guaranteeing implicit mutual exclusion and condition variables | {{2}} |
| Busy-wait lock efficient only for very brief multi-core critical sections | {{3}} |
| Technique preventing low-priority starvation by gradually raising priority over wait time | {{4}} |

50. [BLANK] A system with processes $P_0$–$P_3$ and three resource types $(A, B, C)$ has current state `Available = (0, 1, 1)` and matrices below. Compute the missing `Need` components for $P_0$ and $P_2$, and determine the **unique** safe execution sequence under Banker's Algorithm (`P0`–`P3`):

| Process | Allocation `(A, B, C)` | Max `(A, B, C)` | Need `(A, B, C)` |
| :---: | :---: | :---: | :---: |
| **$P_0$** | `(1, 0, 2)` | `(4, 5, 4)` | ({{1}}, 5, 2) |
| **$P_1$** | `(2, 1, 0)` | `(2, 2, 1)` | `(0, 1, 1)` |
| **$P_2$** | `(1, 2, 1)` | `(2, 4, 2)` | (1, {{2}}, 1) |
| **$P_3$** | `(0, 1, 2)` | `(3, 2, 3)` | `(3, 1, 1)` |

Unique Safe Execution Sequence (enter process names in execution order): {{3}}, {{4}}, {{5}}, {{6}}

51. Which **address-binding stage** requires hardware Memory-Management Unit (MMU) translation at run time because a process can migrate between physical memory locations during execution (e.g., swapping)?
    - **A)** Execution-time address binding
    - **B)** Compile-time absolute address binding
    - **C)** Preprocessor macro binding
    - **D)** Load-time static relocation binding

52. A system using contiguous memory allocation applies **Best-Fit** to satisfy incoming variable-sized partition requests. Compared to First-Fit and Worst-Fit, what is Best-Fit's primary trade-off?
    - **A)** It terminates scanning immediately on the first hole larger than the request, minimizing lookup latency
    - **B)** It scans the entire free-hole list and tends to produce the smallest, often unusable leftover fragments
    - **C)** It eliminates all external fragmentation without needing compaction or paging
    - **D)** It deliberately chooses the largest available hole so remainders are guaranteed large enough for future processes

53. How does fixed-size **paging** eliminate external fragmentation while still incurring a bounded amount of **internal fragmentation**?
    - **A)** Because every process must be placed in one contiguous physical range of frames
    - **B)** Because paging runs automatic byte-level memory compaction on every context switch
    - **C)** Because any virtual page can map to any free physical frame (eliminating unusable gaps between allocations), while unused trailing bytes inside a process's final page remain wasted
    - **D)** Because page offsets vary dynamically from process to process based on heap size

54. Why does an **Inverted Page Table** dramatically reduce page-table RAM consumption on a 64-bit system compared to a flat per-process page table?
    - **A)** Because it eliminates the Valid/Invalid bit from every entry
    - **B)** Because it stores every page table inside CPU general-purpose registers rather than RAM
    - **C)** Because it compresses all page offsets to 4 bits regardless of page size
    - **D)** Because it maintains one global table entry per **physical RAM frame** rather than per virtual page per process

55. On a paging system with $4\text{ KB}$ pages, Page Table Entry `4` lists Frame `19` alongside Valid/Invalid bit `I` (Invalid). What happens when the process reads a virtual address inside Page `4`?
    - **A)** The MMU detects `I` and immediately triggers a page-fault trap to the OS kernel without accessing physical Frame `19`
    - **B)** The MMU translates the address using Frame `19` and sets the Dirty bit to `1`
    - **C)** The MMU checks the TLB and returns the cached physical byte from Frame `19` anyway
    - **D)** The hardware shifts the offset bits to index Page `19` instead

56. During **demand paging** replacement when RAM has zero free frames, why does checking a victim page's **Dirty (Modify) Bit** significantly cut average page-fault service time?
    - **A)** Dirty pages are kept pinned in the TLB permanently without needing RAM frames
    - **B)** Clean pages (`Dirty = 0`) match their backing-store image and can be overwritten immediately without paying a disk write-back I/O
    - **C)** Setting the Dirty bit automatically pre-fetches the next four sequential pages from SSD
    - **D)** Dirty pages bypass Page Table valid-bit updates after disk reload

57. After a process invokes `fork()` on a modern UNIX/Linux OS using **Copy-on-Write (COW)**, the child reads a shared global array without modifying it and then immediately executes `execvp()`. How many heap/data pages are physically duplicated?
    - **A)** All writable pages of the parent are copied eagerly during `fork()`
    - **B)** Half of the parent's pages are copied to the child's stack before `execvp()`
    - **C)** Zero data/heap pages are duplicated for the shared array, because both processes read the same physical frames marked read-only until `execvp()` overlays the child
    - **D)** Every read-only Text page is copied twice before `execvp()` completes

58. Which statement accurately characterizes **Bélády's Anomaly** across page-replacement algorithms?
    - **A)** LRU suffers from Bélády's Anomaly whenever reference strings alternate strictly between two pages
    - **B)** Optimal (OPT) exhibits Bélády's Anomaly if allocated frames exceed half of virtual pages
    - **C)** Adding more physical frames strictly reduces page faults under every deterministic replacement rule
    - **D)** FIFO (and Clock variants) can experience more page faults when given more physical frames because they do not satisfy the stack inclusion property, whereas OPT and LRU are stack algorithms immune to it

59. What is the key performance trade-off between **Global** and **Local** frame replacement in a multiprogrammed OS?
    - **A)** Global replacement generally improves overall system throughput by letting active processes claim idle frames from other processes, at the cost of making a process's page-fault rate depend on external workloads
    - **B)** Local replacement allows a faulting process to steal frames from higher-priority daemons
    - **C)** Global replacement guarantees every process maintains a constant frame count across its lifetime
    - **D)** Local replacement eliminates thrashing regardless of how few frames a process owns

60. Suppose physical RAM becomes overcommitted and CPU utilization begins dropping due to frequent disk paging. What happens if a naive medium/long-term scheduler interprets low CPU utilization as idle capacity and admits **more** processes?
    - **A)** Overall throughput rises proportionally as more processes enter the Ready queue
    - **B)** Newly admitted processes steal frames from existing working sets, triggering cascading page faults (**thrashing**) and driving CPU utilization toward zero
    - **C)** Bélády's Anomaly automatically lowers the system-wide page-fault frequency
    - **D)** The TLB absorbs all disk I/O latency until RAM clears

61. Under the **Page-Fault Frequency (PFF)** thrashing-prevention policy, what action does the OS take when a running process's observed page-fault rate rises above the acceptable **upper bound** while zero free physical frames exist?
    - **A)** Reclaim one frame from that process because its fault rate exceeds threshold
    - **B)** Switch the process from global to FIFO local replacement without changing frame counts
    - **C)** Suspend (swap out) a process so its reclaimed frames can satisfy the working sets of the remaining resident processes
    - **D)** Increase the Working-Set Window ($\Delta$) to infinity

62. Why do mobile operating systems such as iOS and Android avoid traditional desktop-style page swapping to secondary storage?
    - **A)** ARM64 mobile CPUs lack hardware MMUs and TLBs
    - **B)** Mobile operating systems do not use virtual memory address spaces
    - **C)** Mobile kernels cannot assign swap-space priorities from `-1` to `32767`
    - **D)** Flash storage suffers from finite write-cycle wear and lower throughput, so iOS requests voluntary app memory release and Android terminates background processes instead

63. [MSQ] Which invariants apply to **Base and Limit register** protection under contiguous memory allocation? (Select all that apply)
    - **A)** Every CPU-generated logical address must satisfy $0 \le LA < \text{Limit}$ before relocation proceeds
    - **B)** If $LA = \text{Limit}$, hardware generates an addressing trap (segmentation fault) rather than adding the Base Register
    - **C)** Updating the Base and Limit registers requires privileged instructions restricted to Kernel Mode
    - **D)** Physical address translation computes $PA = LA - \text{Base}$ when the Limit Register check passes

64. [MSQ] Which structural statements accurately describe **paging** and **Translation Lookaside Buffers (TLBs)**? (Select all that apply)
    - **A)** The lower $d = \log_2(\text{Page Size})$ offset bits remain completely unchanged when translating a logical address to a physical address
    - **B)** Without Address-Space Identifiers (ASIDs), context switching to a different process requires flushing the TLB so stale translations are not reused
    - **C)** On a TLB miss in a 3-level hierarchical page table (with all levels valid in RAM), the hardware must perform 4 main memory accesses (3 table walks + 1 data access) after checking the TLB
    - **D)** Doubling physical RAM size while holding page size and logical address width constant increases the number of bits in the logical page number field ($p$)

65. [MSQ] Which statements correctly describe **Demand Paging**, **Page Fault Handling**, and **Copy-on-Write (COW)**? (Select all that apply)
    - **A)** On a page fault, the OS inspects internal PCB tables to verify whether the faulting address is a legal unmapped reference (load from disk) or an illegal out-of-bounds reference (abort process)
    - **B)** After loading the missing page from backing store and marking the PTE valid, the OS restarts the exact instruction that caused the page fault
    - **C)** Under COW `fork()`, a write fault to a shared read-only frame causes the OS to copy only that page into a newly allocated private frame and mark the writer's PTE writable
    - **D)** A page fault caused by reading an unmodified clean code page requires writing that page out to swap space before loading the requested page

66. [MSQ] Which comparisons among **FIFO**, **Optimal (OPT)**, **LRU**, and **Second-Chance (Clock)** page replacement are TRUE? (Select all that apply)
    - **A)** OPT serves as an unimplementable theoretical lower bound on page faults because it requires future reference-string knowledge
    - **B)** LRU can be implemented cleanly via per-PTE timestamp counters or a doubly-linked reference stack, though both incur significant per-memory-reference overhead
    - **C)** In Second-Chance (Clock), encountering a frame with reference bit `1` resets its reference bit to `0` and advances the clock hand without evicting it immediately
    - **D)** Second-Chance (Clock) is strictly guaranteed never to experience Bélády's Anomaly for any reference string

67. [MSQ] Which statements correctly distinguish **frame allocation formulas** and the **CSOPESY Exercises 6.1–6.3 swapping conventions**? (Select all that apply)
    - **A)** Proportional allocation assigns $a_i \approx (s_i / \sum s_j) \times m$ frames to process $P_i$ based on its virtual size relative to total size
    - **B)** Under Exercise 6.1 (no swapping), an arriving process finding fewer free frames than required waits in an admission queue and cannot preempt the CPU even if its burst is shorter
    - **C)** Under Exercise 6.2 (FIFO swap-out + SRTF swap-in), freed frames trigger reloading the backing-store process with the shortest remaining CPU burst
    - **D)** Under Exercise 6.3 (LRU swap-out + on-demand lazy swap-in), a process that loaded into RAM but never executed on the CPU has its last-used timestamp set to $\infty$ so it can never be evicted

68. [INPUT] A contiguous memory manager maintains five free holes in memory order: `180 KB`, `450 KB`, `120 KB`, `310 KB`, and `250 KB`. Three processes arrive sequentially requesting `210 KB`, `140 KB`, and `230 KB` under the **Best-Fit** allocation strategy. After all three allocations succeed, what is the size (in KB) of the **largest remaining free hole**? (Enter an integer only.)

69. [INPUT] A $16$-bit logical address space uses $1\text{ KB}$ ($2^{10}\text{ B}$) pages. The active Page Table maps Page `0x05 -> Frame 0x0B (V)` and Page `0x06 -> Frame 0x02 (V)`. Translate the hexadecimal logical address `0x164C` into its physical address in hexadecimal (**without** the `0x` prefix, e.g., `1A2B`).

70. [INPUT] A single-level paging system uses a TLB with hit lookup time $T_{\text{TLB}} = 2\text{ ns}$ and main memory access time $T_m = 100\text{ ns}$ under sequential lookup (TLB checked before RAM). If the TLB hit ratio is $\alpha = 0.85$ and zero page faults occur, compute the **Effective Access Time (EAT) in nanoseconds**. (Enter a number rounded to 2 decimal places, without units.)

71. [INPUT] A demand-paged system has a main memory access time $ma = 150\text{ ns}$ and an average page-fault service time $T_{\text{pf}} = 6\text{ ms}$ ($6{,}000{,}000\text{ ns}$). If the observed page-fault probability is $p = 0.0002$ ($0.02\%$), compute the **Effective Access Time (EAT) in nanoseconds**. (Round to 2 decimal places, without units.)

72. [INPUT] A process allocated `3` physical frames (initially all empty) accesses the 14-page reference string below under **Least Recently Used (LRU)** replacement. How many **total page faults** occur? (Enter an integer only.)

`2, 3, 5, 1, 3, 5, 4, 2, 3, 1, 4, 5, 2, 4`

73. [BLANK] A byte-addressable paging system has a $256\text{ MB}$ ($2^{28}\text{ B}$) logical address space, $1\text{ GB}$ ($2^{30}\text{ B}$) physical RAM, $4\text{ KB}$ ($2^{12}\text{ B}$) pages, and $4$-byte Page Table Entries. The active Page Table maps Page `2 -> Frame 9 (V)` and Page `3 -> Frame 14 (I)`. Complete the system parameters and translations below:

| Parameter / Translation | Value (or `Trap`) |
| :--- | :---: |
| Page Offset width ($d$, in bits) | {{1}} |
| Logical Page Number width ($p$, in bits) | {{2}} |
| Physical Frame Number width ($f$, in bits) | {{3}} |
| Single-level Page Table size (in KB, numeric only) | {{4}} |
| Decimal Physical Address for $LA = 8{,}198$ | {{5}} |
| Outcome / Physical Address for $LA = 12{,}300$ | {{6}} |

74. [BLANK] Trace the 12-access reference string `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` starting from empty frames and enter the exact **total page-fault counts** demonstrating **Bélády's Anomaly** alongside OPT and LRU:

| Algorithm (Frame Count) | Total Page Faults |
| :--- | :---: |
| FIFO (3 frames) | {{1}} |
| FIFO (4 frames) | {{2}} |
| LRU (3 frames) | {{3}} |
| Optimal / OPT (3 frames) | {{4}} |

75. [BLANK] Process $P_1$ generates the 13-page reference trace `2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2, 3` (indexed $t = 1$ through $t = 13$) under the Working-Set Model with window $\Delta = 5$ (counting distinct pages in the most recent $\Delta$ references inclusive of the current access). At $t = 11$, co-resident processes $P_2$ and $P_3$ have working sets $WSS_2 = 3$ and $WSS_3 = 3$ on a machine with $m = 9$ physical frames. Complete the working-set and thrashing table:

| Metric | Value |
| :--- | :---: |
| $WSS_1$ at $t = 7$ (refs $3\text{–}7$) | {{1}} |
| $WSS_1$ at $t = 11$ (refs $7\text{–}11$) | {{2}} |
| Total frame demand $D = WSS_1 + WSS_2 + WSS_3$ at $t = 11$ | {{3}} |
| System status at $t = 11$ (`Thrashing` or `Safe`) | {{4}} |

76. Inspect the C++ OS simulator class header below. Why must an external scheduler call `advanceLineCounter()` separately after calling `executeCurrentLine()`?

```cpp
class TaskControlBlock {
public:
    enum TaskState { READY, RUNNING, WAITING, FINISHED };
    TaskControlBlock(int pid, std::string name, int memReq);
    void executeCurrentLine() const;
    void advanceLineCounter();
    int getCoreID() const;
    TaskState getState() const;
private:
    int pid;
    std::string name;
    int memRequired;
    int lineCounter = 0;
    int coreID = -1;
    std::vector<std::shared_ptr<ICommand>> commandList;
    TaskState currentState = READY;
    friend class MemoryEmulator;
};
```

    - **A)** Because `executeCurrentLine()` is marked `const`, preventing it from mutating `lineCounter`
    - **B)** Because `executeCurrentLine()` automatically resets `lineCounter` back to `0`
    - **C)** Because `advanceLineCounter()` deallocates `std::shared_ptr<ICommand>` entries via `delete`
    - **D)** Because `executeCurrentLine()` transitions `currentState` directly to `FINISHED`

77. Using the `TaskControlBlock` C++ class in Item 76, which statement placed inside a standalone `dispatchNext()` function (not a member of `TaskControlBlock` or `MemoryEmulator`) causes a **compile-time error**?
    - **A)** `if (task.getCoreID() == -1) { task.advanceLineCounter(); }`
    - **B)** `task.currentState = TaskControlBlock::RUNNING;`
    - **C)** `TaskControlBlock::TaskState st = task.getState();`
    - **D)** `task.executeCurrentLine();`

78. A Linux process running 4 active threads (`T1`–`T4`) shares a heap array mapped across 10 writable RAM pages. Thread `T2` calls `fork()`, creating a child process while Copy-on-Write (COW) is enabled, and the child immediately writes a single integer to page `3` of the heap array before invoking `execvp()`. Which outcome occurs?
    - **A)** All 10 heap pages are eagerly copied during `fork()`, and all 4 parent threads are duplicated into the child
    - **B)** Writing to page `3` mutates the parent's page `3` directly because COW disables page-table write protection for heap segments
    - **C)** Only `T2`'s execution thread is cloned into the child; writing to page `3` traps and duplicates solely page `3` for the child before `execvp()` overlays the child's address space
    - **D)** `fork()` aborts with `ENOMEM` unless `T1`, `T3`, and `T4` first terminate

79. On a preemptive priority-scheduled RTOS, low-priority Thread `L` acquires mutex `M` and gets preempted by high-priority Thread `H`, which then blocks trying to acquire `M`. Before `L` can resume and release `M`, medium-priority CPU-bound Thread `M_cpu` becomes ready and runs continuously, starving `H`. What anomaly occurred and how is it fixed?
    - **A)** Bélády's Anomaly; fixed by increasing Round Robin time quantum
    - **B)** Thrashing; fixed by enlarging the TLB
    - **C)** Spooling deadlock; fixed by asynchronous I/O
    - **D)** Priority inversion; fixed via priority inheritance, temporarily raising `L`'s priority to match `H` until `L` releases `M`

80. A parent process opens `"log.txt"` (receiving file descriptor `3`), calls `fork()`, and neither parent nor child calls `waitpid()`. Inside the child, `execvp("/bin/echo", args)` fails because the path is missing, so the child falls through without calling `exit()` and modifies the shared open-file offset before returning from `main()`. What happens?
    - **A)** Because `fork()` children share the open-file description (offset) across `execvp()` failure, both processes affect the same file offset, and the child becomes a zombie after returning until the parent exits
    - **B)** `execvp()` automatically closes fd `3` before returning `-1` on error
    - **C)** Failed `execvp()` causes the parent to convert immediately into an orphan
    - **D)** The OS automatically triggers `waitpid()` inside the child when `execvp()` returns `-1`

81. Inspect the two semaphore-guarded producer/consumer functions below where `empty` starts at `8`, `full` starts at `0`, and `mutex` starts at `1`. Why can this code deadlock if the buffer fills completely?

```c
void producer(int item) {
    wait(&mutex);
    wait(&empty);
    insert_item(item);
    signal(&full);
    signal(&mutex);
}
void consumer(void) {
    wait(&mutex);
    wait(&full);
    remove_item();
    signal(&empty);
    signal(&mutex);
}
```

    - **A)** `signal(&full)` must run inside `consumer` rather than `producer`
    - **B)** If the producer runs when `empty == 0`, it acquires `mutex` first and sleeps inside `wait(&empty)` while holding `mutex`, preventing the consumer from acquiring `mutex` to consume an item and signal `empty`
    - **C)** Binary semaphore `mutex` initialized to `1` allows two producers inside the critical section simultaneously
    - **D)** `empty` should be initialized to `0` and `full` initialized to `8`

82. Under **Exercise 6.2** (FIFO swap-out + SRTF swap-in) vs. **Exercise 6.3** (LRU swap-out + on-demand lazy swap-in), why can the exact same process arrival workload yield different physical frame assignments when a resident process terminates?
    - **A)** Exercise 6.2 prohibits preemption once any process enters RAM
    - **B)** Exercise 6.3 returns freed frames to the front of the free-frame queue instead of the tail
    - **C)** Exercise 6.2 eagerly swaps in the shortest-remaining-burst backing-store process immediately when enough frames free up, whereas Exercise 6.3 leaves those frames `Free` if the next SRTF-selected job is already resident
    - **D)** Exercise 6.2 disables the free-frame queue once backing store holds two processes

83. A 32-bit demand-paged system has a $2$-level page table, a TLB, and free RAM frames available. On a data memory read whose virtual page **misses the TLB** and holds `Valid = I` in the inner PTE, the page fault handler loads the page via DMA, updates the PTE in RAM, and restarts the instruction (which then **hits the TLB**). Excluding TLB lookups and the DMA disk-to-RAM block transfer itself, how many individual **CPU/MMU main-memory accesses** (reads/writes) occur for this translation-and-data sequence?
    - **A)** `1` RAM access
    - **B)** `2` RAM accesses
    - **C)** `3` RAM accesses
    - **D)** `4` RAM accesses (`2` reads for the initial 2-level table walk + `1` write to mark the inner PTE valid + `1` data read after the restarted TLB hit)

84. On a dual-core SMP system running **Preemptive SJF (SRTF)**, Thread `A` has **hard processor affinity** pinned strictly to `CPU0` (`sched_setaffinity`) while Thread `B` also sits on `CPU0` with a shorter burst. Even though `CPU1` is completely idle, `Thread A` stalls waiting for `CPU0`. Why?
    - **A)** Hard affinity forbids the OS load balancer from migrating `Thread A` onto idle `CPU1`, sacrificing core utilization to preserve explicit core pinning
    - **B)** `CPU1` cannot run kernel mode instructions on SMP hosts
    - **C)** Preemptive SJF disables the second core whenever only two runnable threads exist
    - **D)** Soft affinity automatically pins all threads to `CPU0` after context switching

85. A single-threaded CSOPESY marquee console loop combines animation updates with keyboard input using `getch()` inside its render tick instead of `_kbhit()` (or `O_NONBLOCK` polling on sockets). What happens to the scrolling marquee animation?
    - **A)** Frame rate doubles because `getch()` offloads scrolling to DMA
    - **B)** The render thread suspends in the OS wait queue inside `getch()` until a key is pressed, freezing real-time marquee updates between keystrokes
    - **C)** `_kbhit()` blocks longer than `getch()` on terminal buffers
    - **D)** Retained-mode rendering interrupts `getch()` automatically every $16\text{ ms}$

86. During **Second-Chance (Clock)** page replacement with a **Dirty (Modify) bit `M`** alongside Reference bit `R`, why does an enhanced Clock algorithm check `(R=0, M=0)` before `(R=0, M=1)` when hunting a victim?
    - **A)** `(R=0, M=0)` pages are immune to Bélády's Anomaly
    - **B)** `(R=0, M=1)` pages cannot be represented inside a circular buffer
    - **C)** Evicting a clean unreferenced page `(R=0, M=0)` avoids writing a modified page back to disk, cutting page-fault I/O overhead in half
    - **D)** `(R=0, M=0)` pages trigger zero TLB misses on future reload

87. Three processes simultaneously map the shared C runtime library `libc.so` into different virtual page numbers inside their private address spaces. Why do standard per-process page tables handle this cleanly while a single global **Inverted Page Table** faces a design limitation?
    - **A)** Shared libraries cannot be executed in User Mode unless copied privately per process
    - **B)** Per-process page tables forbid mapping two distinct virtual pages to the same frame
    - **C)** Inverted Page Tables store virtual offsets inside the TLB rather than page numbers
    - **D)** Because an Inverted Page Table holds only one `(PID, VPN)` entry per physical frame, mapping one physical frame into multiple virtual pages across multiple processes requires external chaining/overflow tables

88. [MSQ] Two POSIX threads in a process share global `int g = 10` before Thread `T1` calls `fork()`. Inside the child process (`pid == 0`), the child writes `g = 99` and executes `execl("/bin/true", "true", NULL)`. Assuming Copy-on-Write (COW) paging and successful `fork()`/`execl()`, which statements are TRUE? (Select all that apply)
    - **A)** Before `execl()`, writing `g = 99` in the child triggers a COW fault so the parent's `g` stays `10`
    - **B)** After `execl()` succeeds, the child retains its original PID while its Text, Data, Heap, and Stack segments are replaced
    - **C)** In the child created by `fork()`, sibling thread `T2` from the parent automatically resumes executing `main()` in parallel inside the child
    - **D)** Modifying `g = 99` inside the child before `execl()` corrupts the parent's read-only Text segment

89. [MSQ] Inspect the **2-core Preemptive SJF (SRTF)** tie-breaking and scheduling rules used in CSOPESY assessments (`P1(0,7)`, `P2(1,5)`, `P3(2,2)`, `P4(4,3)`, `P5(6,4)`). Which invariants hold? (Select all that apply)
    - **A)** At $t = 2$, $P_3$ ($BT=2$) preempts $P_1$ (`rem=5`) rather than $P_2$ (`rem=4`) because only the two strictly shortest remaining bursts run across 2 cores
    - **B)** If two running processes tie with identical remaining burst times when a third shorter job arrives, the process that arrived earlier retains its CPU core
    - **C)** Across any valid 2-core SRTF trace with zero idle starvation before completion, $\text{Avg } TAT - \text{Avg } WT = \text{Avg } BT$ still holds per process and on average
    - **D)** An unoccupied core tick (`0`) can appear only when fewer than two arrived unfinished processes exist in the ready/running pool

90. [MSQ] Two threads run concurrently with two mutexes `L1` and `L2` initialized unlocked:
`Thread 1: lock(L1); lock(L2); x++; unlock(L2); unlock(L1);`
`Thread 2: lock(L2); lock(L1); x++; unlock(L1); unlock(L2);`
Which statements accurately diagnose this code? (Select all that apply)
    - **A)** If Thread 1 acquires `L1` and is preempted before `lock(L2)` while Thread 2 acquires `L2` and calls `lock(L1)`, both threads deadlock
    - **B)** Under a sequential schedule where Thread 1 completes all four operations before Thread 2 begins `lock(L2)`, the program finishes without deadlocking
    - **C)** Enforcing a global lock-ordering hierarchy so both threads execute `lock(L1)` before `lock(L2)` breaks Circular Wait and prevents deadlock
    - **D)** Replacing `mutex` with binary semaphores initialized to `1` eliminates the deadlock even with reversed `wait(L2); wait(L1);` order

91. [MSQ] A Linux server running 4 database workers achieves $88\%$ CPU utilization and low disk queue depth. When an administrator increases multiprogramming to 8 workers exceeding physical RAM, CPU utilization collapses to $12\%$ and throughput drops by $90\%$. Which diagnoses and remedies are accurate? (Select all that apply)
    - **A)** The system entered **thrashing** because total working-set demand $D = \sum WSS_i$ exceeded total physical frames $m$
    - **B)** Admitting a 9th worker will immediately increase CPU utilization by keeping the CPU queue fuller
    - **C)** Suspending (swapping out) excess workers until $D \le m$ restores working-set locality and recovers throughput
    - **D)** Enabling Page-Fault Frequency (PFF) monitoring would detect PFF exceeding the upper bound and halt new process admissions

92. [MSQ] Analyze the 64-byte **little-endian** kernel dump below (`0xC0003000`–`0xC000303F`) holding two contiguous 32-byte PCBs (`+0x00` 4B `pid`, `+0x04` 4B `state` `[0=NEW,1=READY,2=RUNNING,3=WAITING,4=TERMINATED]`, `+0x08` 8B `pc`, `+0x10` 4B `mem_limit`, `+0x14` 4B `open_files`, `+0x18` 8B `parent_pcb_ptr`):

| Address | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 | +A | +B | +C | +D | +E | +F |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0xC0003000` | `00` | `10` | `00` | `00` | `02` | `00` | `00` | `00` | `80` | `C0` | `40` | `00` | `00` | `00` | `00` | `00` |
| `0xC0003010` | `00` | `00` | `30` | `00` | `09` | `00` | `00` | `00` | `00` | `20` | `00` | `C0` | `00` | `00` | `00` | `00` |
| `0xC0003020` | `04` | `10` | `00` | `00` | `04` | `00` | `00` | `00` | `10` | `D1` | `40` | `00` | `00` | `00` | `00` | `00` |
| `0xC0003030` | `00` | `00` | `10` | `00` | `00` | `00` | `00` | `00` | `00` | `30` | `00` | `C0` | `00` | `00` | `00` | `00` |

Which statements about PCB 1 (`0xC0003000`) and PCB 2 (`0xC0003020`) are TRUE? (Select all that apply)
    - **A)** PCB 1 has `pid = 4096` (`0x1000`) and is currently in state `RUNNING` (`2`)
    - **B)** PCB 2 (`pid = 4100`, `TERMINATED`) has `parent_pcb_ptr = 0x00000000C0003000`, making PCB 1 its direct parent process
    - **C)** Because PCB 1 is still `RUNNING` while PCB 2 (`open_files = 0`) is `TERMINATED`, PCB 2 is currently waiting to be reaped (zombie) if PCB 1 has not called `wait()`
    - **D)** PCB 2's `mem_limit` equals `0x00001000` ($4{,}096$ bytes) rather than `0x00100000` ($1\text{ MiB}$)

93. [INPUT] Five processes run on a **2-core CPU** (`CPU0`, `CPU1`) under **Preemptive SJF (SRTF)** with earlier-arrival tie retention: $P_1(AT=0, BT=7)$, $P_2(AT=1, BT=5)$, $P_3(AT=2, BT=2)$, $P_4(AT=4, BT=3)$, and $P_5(AT=6, BT=4)$. Compute the exact **Average Waiting Time** in milliseconds across all five processes. (Round to 2 decimal places, without units.)

94. [INPUT] A system has $12$ physical frames (initial free-frame queue: `[3, 7, 1, 9, 0, 4, 8, 2, 5, 6, 10, 11]`), requires $4$ frames per process (max $3$ resident processes), uses **SRTF** CPU scheduling, and applies **Exercise 6.3 LRU swap-out (last-used = load time if never executed, or most recent execution boundary) with on-demand lazy swap-in**. Processes arrive as $P_1(0,7)$, $P_2(1,9)$, $P_3(2,4)$, $P_4(4,5)$, and $P_5(5,2)$. At what timestamp $t$ does the **last process** finish execution? (Enter an integer only.)

95. [INPUT] A 32-bit paging architecture uses $4\text{ KB}$ ($2^{12}\text{ B}$) pages with a **2-level hierarchical page table** (`10b p1 | 10b p2 | 12b d`), where each Page Directory Entry (PDE) and Page Table Entry (PTE) is $4\text{ bytes}$ (so each outer directory or inner page table spans $4\text{ KB}$ and maps $4\text{ MB}$ of contiguous virtual memory). A sparse process uses only three aligned virtual regions: `2 MB` of Code at `0x00000000`, `2 MB` of Heap at `0x10000000`, and `2 MB` of Stack ending at `0xBFFFFFFF` (`0xBFE00000`–`0xBFFFFFFF`). How many **total kilobytes (KB)** of RAM do the active outer Page Directory and active inner Page Tables occupy for this process? (Enter an integer only.)

96. [INPUT] A demand-paged system has a main memory access time $ma = 100\text{ ns}$ and a page-fault service time $T_{\text{pf}} = 4{,}000{,}100\text{ ns}$. To guarantee that the Effective Access Time (EAT) never exceeds $120\text{ ns}$, the page-fault probability must satisfy $p \le 1 / X$. What is the exact integer value of **$X$** (`1` fault per $X$ memory accesses)? (Enter an integer only.)

97. [INPUT] Using the little-endian 32-byte PCB dump for **PCB 1** (`0xC0003000`–`0xC000301F`) shown in Item 92, decode `mem_limit` (at offset `+0x10`, 4 bytes) and convert it into **KiB** ($1\text{ KiB} = 1{,}024\text{ bytes}$). (Enter an integer only.)

98. [BLANK] Complete the **Dual-Core Preemptive SJF (SRTF)** timeline and process metrics table for the Item 93 workload (`P1(0,7), P2(1,5), P3(2,2), P4(4,3), P5(6,4)`):

| Core / Metric Checkpoint | Exact Value |
| :--- | :---: |
| Process running on `CPU0` during tick `[3, 4)` | {{1}} |
| Process running on `CPU1` during tick `[7, 8)` | {{2}} |
| Completion Time ($CT$) of $P_1$ | {{3}} |
| Turnaround Time ($TAT$) of $P_2$ | {{4}} |
| Waiting Time ($WT$) of $P_1$ | {{5}} |

99. [BLANK] Using the **Exercise 6.3 LRU + lazy swap-in** trace from Item 94 ($12$ frames `[3, 7, 1, 9, 0, 4, 8, 2, 5, 6, 10, 11]`, $P_1(0,7), P_2(1,9), P_3(2,4), P_4(4,5), P_5(5,2)$), record the Physical Memory and Backing Store snapshot at time slice **`t = 6`** (immediately after $P_3$ completes and releases its frames while resident $P_5$ executes `[6, 7)`): enter `P1`, `P2`, `P3`, `P4`, `P5`, or `Free`:

| Slot at $t = 6$ | Resident Owner / State | Slot at $t = 6$ | Resident Owner / State |
| :--- | :---: | :--- | :---: |
| Physical Frame `0` | {{1}} | Physical Frame `8` | {{4}} |
| Physical Frame `3` | {{2}} | Backing Store Slot `0` (evicted first) | {{5}} |
| Physical Frame `5` | {{3}} | Backing Store Slot `1` (evicted second) | {{6}} |

100. [BLANK] Two threads share global `int count = 4` and two semaphores initialized to `A = 1` and `B = 0`. Trace the strictly serialized execution caused by their semaphore synchronization and enter the value of `count` immediately after each checkpoint:

```c
// Shared: int count = 4; sem A = 1, B = 0;
// Thread T1:                              // Thread T2:
wait(A); count += 3; signal(B); /* [1] */  wait(B); count -= 1; signal(A); /* [2] */
wait(A); count *= 2; signal(B); /* [3] */  wait(B); count += 5;            /* [4] */
```

| Checkpoint | Value of `count` |
| :--- | :---: |
| After T1 finishes first critical step `[1]` | {{1}} |
| After T2 finishes first critical step `[2]` | {{2}} |
| After T1 finishes second critical step `[3]` | {{3}} |
| Final value after T2 finishes `[4]` | {{4}} |

### Answer Key & Explanations

1. **A)** Modifying MMU registers is privileged; executing it in User Mode (`1`) raises a hardware trap (`1 -> 0`) so the kernel terminates the rogue process. B is false because MMU registers are never unprivileged; C (DMA) and D (cache flush/retry) do not bypass mode protection.
2. **B)** Microkernels isolate device drivers in user-space servers communicating over IPC so a driver crash cannot corrupt Ring 0. A and C retain drivers in Ring 0 shared space; D moves code into firmware rather than user space.
3. **C)** Policy decides *what* parameters/rules to enforce (base priorities and time slice length); hardware mode bits (A), IVTs (B), and programmable timers (D) are *mechanisms* implementing *how* hardware enforces OS control.
4. **D)** The Linker (`ld`) resolves cross-module symbols across `.o` files and records shared `.so` dependencies into the binary. Preprocessor (A) expands macros; compiler (B) emits assembly/objects; loader (C) maps the built executable into RAM at launch.
5. **A)** Bare-metal kernels boot from ISO/bootloader via CPU initialization on raw rings or a VM, whereas user-space OS emulators compile as host executables calling host APIs. B, C, and D state false language, MMU, and ISA restrictions.
6. **B)** `O_NONBLOCK` returns immediately with `EWOULDBLOCK` without sleeping, requiring the caller to poll on subsequent ticks—defining Synchronous Non-Blocking I/O. Blocking (A) suspends; Async (C) uses completion callbacks without polling; DMA (D) is hardware block transfer.
7. **C)** Spooling serializes non-shareable printer streams by staging each job on disk first. Memory-mapped I/O (A) exposes device registers in RAM; double buffering (B) smooths streaming rates; disk scheduling (D) reorders disk block seeks.
8. **D)** The Stack grows downward toward lower addresses on function calls. Text (A) and BSS (B) occupy fixed low addresses, while the Heap (C) grows upward toward higher addresses.
9. **A)** A terminated child whose parent has not yet called `wait()`/`waitpid()` remains a Zombie holding a PID slot and exit status. Orphan (B) occurs when the *parent* exits first; C and D describe active or swapped execution.
10. **B)** Once attached into page tables, Shared Memory transfers at raw RAM bandwidth with zero per-message kernel copying. Pipes (A), message queues (C), and loopback sockets (D) incur repeated kernel copies or protocol stack traversal.
11. **C)** Under Many-to-One ($M:1$), all user threads share one kernel thread; any blocking syscall suspends that kernel thread and stalls the whole process. A describes 1:1/M:N; B and D do not occur automatically in $M:1$ libraries.
12. **D)** Asynchronous cancellation kills a thread immediately mid-critical-section, leaking mutexes or leaving shared structures half-updated. A, B, and C misrepresent threading models, TLS isolation, and deferred flags.
13. **A, B, C)** Efficiency services manage shared allocation/accounting (A); block-pointer/stack passing overcomes limited registers (B); developers program against portable libc/POSIX APIs rather than raw traps (C). D is false because syscall arguments live in registers/RAM, not PCIe disks.
14. **A, B, C)** `_kbhit()` polls non-blockingly unlike blocking `getch()` (A); real-time loops tick continuously while event-driven apps wait for events (B); immediate mode redraws directly from live state (C). D is false because busy polling avoids ISR switch overhead for sub-microsecond devices.
15. **A, B, D)** Long-term schedulers admit `New -> Ready` (A); blocking syscalls move `Running -> Waiting` (B); quantum expiration returns `Running -> Ready` (D). C is false because `Waiting` jobs always return to `Ready`, never directly to `Running`.
16. **A, C, D)** Sibling threads share Text (A), Data/BSS/Heap (C), and open FDs/signals (D). B is false because each thread maintains a private call stack and saved register/PC context.
17. **A, B, C)** Data vs. task parallelism partitions data vs. distinct operations (A); thread pools amortize thread creation cost (B); Linux spawns both via `clone()` (C). D is false because 2 kernel threads limit concurrent core execution to at most 2 cores simultaneously.
18. **[491460]** Byte-level interrupt I/O incurs $8{,}192 \times 60 = 491{,}520\text{ cycles}$. DMA raises $1$ block interrupt costing $1 \times 60 = 60\text{ cycles}$. Savings $= 491{,}520 - 60 = 491{,}460\text{ cycles}$.
19. **[95; 95.0; 95.00]** Total ISR overhead in $1\text{ s}$ ($1{,}000{,}000\ \mu\text{s}$) is $2{,}500 \times 20 = 50{,}000\ \mu\text{s}$. Remaining utilization $= (1 - 50{,}000 / 1{,}000{,}000) \times 100\% = 0.95 \times 100\% = 95\%$.
20. **[8]** Initial process $P_0$ calls the first `fork()` $\to P_0(1)$ and $C_1(0)$. Only $P_0$ executes the right side of `&&`: `fork()` $\to P_0(1)$ and $C_2(0)$. Only $P_0$ enters the `if` body and calls `fork()` $\to P_0$ and $C_3$, leaving 4 processes (`P0`, `C1`, `C2`, `C3`). Finally all 4 call the last `fork()`, yielding $4 \times 2 = 8$ total processes.
21. **[3.33; 10/3]** By Amdahl's Law, $\text{Speedup} \le \dfrac{1}{S + (1 - S)/N} = \dfrac{1}{0.20 + 0.80/8} = \dfrac{1}{0.20 + 0.10} = \dfrac{1}{0.30} = \dfrac{10}{3} \approx 3.33$.
22. **[11.2; 11.20]** Under sequential lookup, $EAT = H \cdot T_c + (1 - H)(T_c + T_m) = 0.94(4) + 0.06(4 + 120) = 3.76 + 0.06(124) = 3.76 + 7.44 = 11.20\text{ ns}$.
23. **[1: Heap/heap; 2: Zombie/zombie; 3: Orphan/orphan]** `malloc()` allocates from the upward-growing `Heap`; an exited un-reaped child is a `Zombie`; a child whose parent exited first is an `Orphan` adopted by `init`/`systemd`.
24. **[1: _kbhit()/kbhit/_kbhit; 2: EWOULDBLOCK/EAGAIN; 3: Spooling/spooling; 4: Retained/Retained mode/Retained-mode]** `_kbhit()` checks `<conio.h>` key status without blocking; `EWOULDBLOCK` (or `EAGAIN`) signals no ready non-blocking data; `Spooling` stages sequential printer files; `Retained` mode maintains a scene/widget tree.
25. **[1: 3072/3,072; 2: WAITING/Waiting/waiting; 3: 2048/2,048; 4: 14]** Reversing little-endian bytes: `+0x00` (`00 0C 00 00`) $\to$ `0x00000C00 = 3072`; `+0x04` (`03 00 00 00`) $\to$ `3 = WAITING`; `+0x10` (`00 00 20 00`) $\to$ `0x00200000 = 2,097,152 B = 2048 KiB`; `+0x14` (`0E 00 00 00`) $\to$ `0x0E = 14` open files.

26. **A)** Non-preemptive schedulers invoke dispatch only when a running process voluntarily surrenders the CPU: switching `Running -> Waiting` for I/O or terminating cleanly. B and C describe preemptive transitions; D describes long-term admission.
27. **B)** The short-term scheduler picks the next ready job, while the dispatcher performs the PCB context swap, mode switch, and PC jump (dispatch latency). A, C, and D reverse or fabricate OS module responsibilities.
28. **C)** Under non-preemptive FCFS, short I/O-bound jobs queue behind a long CPU-bound burst (convoy effect), slashing throughput and inflating average waiting time. A (aging), B (timer preemptions), and D (admission blocking) do not occur in FCFS.
29. **D)** Aging gradually increments a waiting job's priority over time so even the lowest static-priority job eventually reaches the head of the queue. A, B, and C fail to schedule low-priority jobs fairly or break OS state semantics.
30. **A)** If time quantum $q$ exceeds every job's burst, no quantum ever expires prematurely, making RR identical to FCFS. B describes $q \to 0$; C (starvation) never occurs in RR; D describes SJF/SRTF.
31. **B)** Basic MLQ binds processes permanently to fixed queues, whereas MLFQ supports dynamic inter-queue demotion (on full quantum consumption) and promotion (via aging). A, C, and D swap or misstate MLQ vs. MLFQ queue rules.
32. **C)** Keeping a thread on the same core preserves warm L1/L2 cache lines instead of suffering cold cache misses after migration. A, B, and D state false OS/hardware limitations.
33. **D)** Bounded Waiting caps how many times other processes may enter their critical section after $P_i$ requests entry before $P_i$ enters. Mutual Exclusion (A) forbids simultaneous entry; Progress (B) prevents indefinite selection delay; Priority Inheritance (C) mitigates priority inversion.
34. **A)** Hardware and compilers can reorder `flag[i] = true` and `turn = j` (or buffer stores locally) across cores, breaking mutual exclusion unless explicit memory fences enforce order. B, C, and D are fabricated hardware claims.
35. **B)** On 1 CPU core, spinning consumes the core itself so no holder can run to unlock—and if a higher-priority waiter preempts a low-priority holder, spinning causes total deadlock. A, C, and D misstate spinlock semantics.
36. **C)** Monitor condition `signal()` has no memory when zero threads are waiting, so $T_2$ still blocks on `cond.wait()`. A describes semaphores, not monitor condition variables; B and D are false monitor behaviors.
37. **D)** Breaking left/right symmetry across odd and even philosophers prevents a closed resource-request cycle, breaking Circular Wait. Chopsticks remain non-shareable (A), held while waiting (B), and non-preemptible (C).
38. **A, B, C)** Because $WT_i = TAT_i - BT_i$, averaging yields $\text{Avg } TAT - \text{Avg } WT = \text{Avg } BT$ (A); SRTF provably minimizes Avg WT (B); RR cuts first response time at the price of extra context switches (C). D is false because equal bursts at $t=0$ tie SJF and FCFS identically.
39. **A, B, D)** Hardware executes TAS/CAS atomically (A); `while (TestAndSet(&lock));` guarantees ME and Progress (B); CAS updates only on match and returns the old value (D). C is false because raw spin loops lack Bounded Waiting without an auxiliary wait array.
40. **A, B, D)** Blocking `wait(S)` decrements `S` and sleeps when `S < 0` (A); locking `mutex` before `wait(&empty)` deadlocks when full because consumers need `mutex` to drain an item (B); swapping `pthread_mutex_unlock(&mutex)` and `sem_post(&full)` at exit cannot deadlock because neither operation blocks, and releasing `mutex` first minimizes contention (D). C is false because a semaphore initialized to `1` functions as a binary lock enforcing mutual exclusion.
41. **A, B, C)** All 4 Coffman conditions must hold simultaneously (A); cycles are necessary and sufficient for single-instance RAGs (B), and necessary but insufficient for multi-instance RAGs (C). D is false because unsafe means deadlock *could* happen later, not that one exists right now.
42. **A, B, C)** First Readers-Writers favors readers and can starve writers (A); starvation lets other processes progress while deadlock halts participants (B); Linux uses spinlocks for short atomic locks vs. mutexes for sleepable locks (C). D is false because uncontended Windows `CRITICAL_SECTION` stays in user space.
43. **[7; 7.0; 7.00]** Step 1: $\tau_1 = 0.5(6) + 0.5(10) = 3 + 5 = 8$. Step 2: $\tau_2 = 0.5(4) + 0.5(8) = 2 + 4 = 6$. Step 3: $\tau_3 = 0.5(8) + 0.5(6) = 4 + 3 = 7\text{ ms}$.
44. **[10; 10.0; 10.00]** Arrival-before-requeue slices ($q=4$): `[0,4) P1` (arr $P_2$; Q=`[P2,P1]`), `[4,8) P2` (arr $P_3,P_4$; Q=`[P3,P1,P4,P2]`), `[8,11) P3` ($CT=11$), `[11,15) P1` (Q=`[P4,P2,P1]`), `[15,19) P4` (Q=`[P2,P1,P4]`), `[19,20) P2` ($CT=20$), `[20,21) P1` ($CT=21$), `[21,23) P4` ($CT=23$). $WT$: $P_1 = 21-0-9 = 12$, $P_2 = 20-2-5 = 13$, $P_3 = 11-4-3 = 4$, $P_4 = 23-6-6 = 11$. Avg $WT = (12+13+4+11)/4 = 40/4 = 10.00\text{ ms}$.
45. **[5; 5.0; 5.00]** SRTF timeline: `[0,1) P1(rem 7)`, `[1,3) P2(4->2)`. At $t=3$, $P_4(2)$ ties $P_2(2)$, so earlier-arriving $P_2$ retains the CPU for `[3,5) P2(CT=5)`, followed by `[5,7) P4(CT=7)`, `[7,14) P1(CT=14)`, and `[14,23) P3(CT=23)`. $WT$: $P_1 = 14-0-8 = 6$, $P_2 = 5-1-4 = 0$, $P_3 = 23-2-9 = 12$, $P_4 = 7-3-2 = 2$. Avg $WT = (6+0+12+2)/4 = 20/4 = 5.00\text{ ms}$.
46. **[-2]** Each `wait(S)` decrements $S$ by $1$ and each `signal(S)` increments $S$ by $1$, yielding $S_{\text{final}} = 7 - 12 + 3 = -2$ (indicating 2 blocked threads waiting in `S.queue`).
47. **[3.25; 13/4]** Preemptive Priority timeline: `[0,1) P1(rem 5)`, `[1,4) P2(Pri 1, CT=4)`, `[4,5) P3(Pri 2, rem 3)`, `[5,7) P4(Pri 1, CT=7)`, `[7,10) P3(rem 3->0, CT=10)`, `[10,15) P1(rem 5->0, CT=15)`. $WT$: $P_1 = 15-0-6 = 9$, $P_2 = 4-1-3 = 0$, $P_3 = 10-2-4 = 4$, $P_4 = 7-5-2 = 0$. Avg $WT = (9+0+4+0)/4 = 13/4 = 3.25\text{ ms}$.
48. **[1: P1, P4, P2/P1,P4,P2; 2: P1/p1; 3: 20; 4: 21; 5: 11]** During `[8, 11)`, $P_3$ runs while ready queue holds `P1, P4, P2` (so at $t=9$, queue is `P1, P4, P2`). Slice `[11, 15)` executes `P1` (active at $t=13$). $P_2$ completes at `20`, $P_1$ has $TAT = 21 - 0 = 21$, and $P_4$ has $WT = 23 - 6 - 6 = 11$.
49. **[1: Bounded Waiting/bounded waiting; 2: Monitor/monitor; 3: Spinlock/spinlock; 4: Aging/aging]** `Bounded Waiting` caps competitor CS entries; a `Monitor` encapsulates mutual exclusion and condition variables; a `Spinlock` busy-waits cleanly only for ultra-short multicore CSs; `Aging` prevents priority starvation.
50. **[1: 3; 2: 2; 3: P1/p1; 4: P2/p2; 5: P3/p3; 6: P0/p0]** $\text{Need}(P_0) = (4,5,4)-(1,0,2) = (3,5,2)$; $\text{Need}(P_2) = (2,4,2)-(1,2,1) = (1,2,1)$. Starting from $\text{Work} = (0,1,1)$: only $P_1(0,1,1)$ fits $\to \text{Work} = (2,2,1)$. Next only $P_2(1,2,1)$ fits $\to \text{Work} = (3,4,2)$. Next only $P_3(3,1,1)$ fits ($P_0$ needs $B=5$) $\to \text{Work} = (3,5,4)$, allowing $P_0(3,5,2)$ last. Unique safe sequence: `P1, P2, P3, P0`.

51. **A)** Execution-time binding lets processes relocate dynamically across physical memory during runtime via the hardware MMU. Compile-time (B) and Load-time (D) freeze addresses before execution, while (C) handles text substitution only.
52. **B)** Best-Fit scans the full free list to pick the tightest hole, maximizing tiny unusable slivers. A describes First-Fit, C is false (external fragmentation persists), and D describes Worst-Fit.
53. **C)** Paging maps any logical page to any free frame, eliminating external gaps, while trailing unused bytes inside a process's last allocated page cause bounded internal fragmentation. A, B, and D state false contiguous/compaction/offset properties.
54. **D)** An Inverted Page Table stores one global entry per physical frame (`<PID, VPN>`), bounding table RAM by physical memory size rather than per-process virtual address space. A, B, and C are fabricated claims.
55. **A)** Hardware checks Valid/Invalid bits before forming a physical address; `I` triggers an immediate page fault trap regardless of any stale frame number `19`. B, C, and D wrongly assume hardware dereferences invalid PTEs.
56. **B)** Clean victim pages (`Dirty = 0`) match their backing-store copy and can be overwritten immediately without paying a disk write-back I/O. A, C, and D misrepresent TLB pinning, prefetching, and valid-bit updates.
57. **C)** COW shares read-only physical frames on `fork()`; pure reads avoid copying, and `execvp()` discards the shared map cleanly with zero data pages duplicated. A, B, and D wrongly assume eager copying.
58. **D)** Non-stack algorithms like FIFO and Clock can incur *more* faults with *more* frames (Bélády's Anomaly), whereas stack algorithms (OPT, LRU) strictly maintain the inclusion property and never exhibit it. A, B, and C contradict stack-algorithm theory.
59. **A)** Global replacement raises system throughput by reallocating idle frames across processes, though a process's runtime fluctuates with external competition. B, C, and D reverse or overstate local replacement properties.
60. **B)** Admitting additional jobs shrinks each resident process's frames below its working set, worsening page faults and driving CPU utilization toward zero (thrashing). A, C, and D contradict thrashing dynamics.
61. **C)** Under PFF, when a job exceeds the upper fault-rate bound with no free frames left, the OS swaps out a process to free frames for remaining working sets. A, B, and D worsen or ignore the frame deficit.
62. **D)** Mobile OSes avoid desktop swap partitions because flash storage degrades under heavy write cycles and slower bus throughput, relying on iOS memory warnings and Android background kills instead. A, B, and C are false.
63. **A, B, C)** Valid contiguous bounds check $0 \le LA < \text{Limit}$ strictly (A), trapping at $LA = \text{Limit}$ (B), with register updates restricted to Kernel Mode (C). D is false because relocation adds Base (`LA + Base`).
64. **A, B, C)** Offset bits $d$ pass unchanged (A); without ASIDs, context switches flush TLB entries (B); a 3-level walk on TLB miss needs 3 RAM table reads + 1 data read = 4 RAM accesses (C). D is false because RAM size sets *frame* bits $f$, not virtual page bits $p$.
65. **A, B, C)** Fault handlers check PCB legality (A), restart the faulting instruction (B), and duplicate only written pages under COW (C). D is false because clean pages (`Dirty = 0`) skip write-back.
66. **A, B, C)** OPT is an oracle lower bound (A); LRU relies on costly timestamp/stack hardware (B); Clock clears `ref=1 -> 0` and advances (C). D is false because Clock is a FIFO variant and can exhibit Bélády's Anomaly.
67. **A, B, C)** Proportional allocation scales by $(s_i / \sum s_j) \times m$ (A); Ex. 6.1 stalls under-provisioned arrivals in an admission queue (B); Ex. 6.2 reloads backing-store jobs by SRTF (C). D is false because Ex. 6.3 initializes unexecuted processes' LRU timestamp to their load time, making them early eviction candidates.
68. **[450]** Holes start `[180, 450, 120, 310, 250]`. Best-Fit places `210` in `250` (left `40`), `140` in `180` (left `40`), and `230` in `310` (left `80`). Remaining holes are `[40, 450, 120, 80, 40]`, so the largest remaining free hole is `450` KB.
69. **[2E4C; 0x2E4C]** With $1\text{ KB} = 2^{10}\text{ B}$ pages, offset is lower $10$ bits (`0x3FF`). `0x164C >> 10 = 5` (Page `0x05`) and `0x164C & 0x3FF = 0x24C`. Mapping Page `0x05 -> Frame 0x0B` yields $PA = (\texttt{0x0B} \ll 10) \mid \texttt{0x24C} = \texttt{0x2C00} + \texttt{0x24C} = \texttt{2E4C}$.
70. **[117; 117.0; 117.00]** TLB hit takes $2 + 100 = 102\text{ ns}$; TLB miss takes $2 + 2(100) = 202\text{ ns}$. Thus $EAT = 0.85(102) + 0.15(202) = 86.7 + 30.3 = 117.00\text{ ns}$.
71. **[1349.97]** Converting $T_{\text{pf}} = 6\text{ ms} = 6{,}000{,}000\text{ ns}$, $EAT = (1 - 0.0002)(150) + 0.0002(6{,}000{,}000) = 0.9998(150) + 1{,}200 = 149.97 + 1{,}200 = 1{,}349.97\text{ ns}$.
72. **[11]** Tracing 3-frame LRU on `2,3,5,1,3,5,4,2,3,1,4,5,2,4`: faults occur on `2` (`[2]`), `3` (`[2,3]`), `5` (`[2,3,5]`), `1` (`[1,3,5]` evicting 2), hits on `3,5`, then faults on `4` (evicts 1 $\to [4,3,5]$), `2` (evicts 3 $\to [4,2,5]$), `3` (evicts 5 $\to [4,2,3]$), `1` (evicts 4 $\to [1,2,3]$), `4` (evicts 2 $\to [1,4,3]$), `5` (evicts 3 $\to [1,4,5]$), `2` (evicts 1 $\to [2,4,5]$), and final hit on `4`, totaling `11` faults.
73. **[1: 12; 2: 16; 3: 18; 4: 256/256 KB; 5: 36870/36,870; 6: Trap/trap]** $4\text{ KB} = 2^{12} \implies d = 12\text{ bits}$; $p = 28 - 12 = 16\text{ bits}$; $f = 30 - 12 = 18\text{ bits}$; Page Table $= 2^{16} \times 4\text{ B} = 262{,}144\text{ B} = 256\text{ KB}$. For $LA = 8{,}198$, $P = 2$, $r = 6 \implies PA = 9 \times 4{,}096 + 6 = 36{,}870$. For $LA = 12{,}300$, $P = 3$ has `I` (Invalid), causing a `Trap`.
74. **[1: 9; 2: 10; 3: 10; 4: 7]** On `1,2,3,4,1,2,5,1,2,3,4,5`: FIFO(3) faults 9 times (`1,2,3,4,1,2,5,3,4`), whereas FIFO(4) faults 10 times (`1,2,3,4,5,1,2,3,4,5`), proving Bélády's Anomaly. LRU(3) incurs 10 faults (hitting only on the repeated pair `1,2` at accesses 8–9 immediately after `5` before evicting them on `3,4,5`), and OPT(3) incurs 7 faults (`1,2,3,4,5,3,4`).
75. **[1: 3; 2: 4; 3: 10; 4: Thrashing/thrashing]** Refs 3–7 (`1,5,7,7,7`) contain `3` unique pages `{1,5,7}` ($WSS_1 = 3$). Refs 7–11 (`7,7,5,1,6`) contain `4` unique pages `{1,5,6,7}` ($WSS_1 = 4$). At $t = 11$, $D = 4 + 3 + 3 = 10 > m = 9$, indicating `Thrashing`.

76. **A)** `void executeCurrentLine() const;` promises not to modify any member variables of `TaskControlBlock`, so advancing `lineCounter` requires invoking the non-`const` mutator `advanceLineCounter()`. B, C, and D contradict the declared class methods.
77. **B)** `currentState` is declared `private` inside `TaskControlBlock`, so any external function other than `MemoryEmulator` (`friend`) causes a compiler access-violation error. A, C, and D call `public` methods cleanly.
78. **C)** POSIX `fork()` duplicates only the calling thread (`T2`), shares memory pages read-only via COW, traps on the child's write to heap page `3` to copy solely page `3`, and then replaces the child's address space on `execvp()`. A, B, and D violate POSIX `fork()` and COW rules.
79. **D)** Medium-priority `M_cpu` preempting mutex holder `L` while `H` blocks on `L` is classic priority inversion; priority inheritance elevates `L` to `H`'s priority until `L` unlocks `M`. A (paging), B (TLB), and C (spooling) address unrelated subsystems.
80. **A)** `fork()` children share the open-file description (including file offset) with the parent; if `execvp()` fails and the child returns without reaping, it stays a zombie until the parent exits or calls `waitpid()`. B, C, and D are false POSIX semantics.
81. **B)** Acquiring `mutex` before `wait(&empty)` lets a producer block inside `wait(&empty)` when full while holding `mutex`, preventing any consumer from entering the critical section to free a slot. A, C, and D introduce errors or invert buffer state counts.
82. **C)** Exercise 6.2 uses eager SRTF swap-in immediately upon frame deallocation, whereas Exercise 6.3 uses lazy on-demand swap-in—leaving freed frames empty if an already-resident process wins the next SRTF CPU slot. A, B, and D fabricate queue/preemption rules.
83. **D)** Excluding DMA transfer and TLB lookups, the CPU/MMU performs 2 RAM reads for the initial 2-level walk (`PDE` + `PTE` finding `I`), 1 RAM write when the kernel updates the inner PTE to `V`, and 1 RAM read for the restarted data load after the TLB hit (`2 + 1 + 1 = 4`).
84. **A)** Hard affinity (`sched_setaffinity`) strictly forbids the SMP load balancer from migrating Thread `A` to idle `CPU1`, prioritizing cache/core binding over idle-core throughput. B, C, and D are false SMP behaviors.
85. **B)** `getch()` blocks the calling thread in the kernel wait queue until a key arrives, stalling the single render loop and freezing animation frames. A, C, and D misstate polling and graphics loop behavior.
86. **C)** Preferring `(R=0, M=0)` avoids a costly backing-store write-back before overwriting the frame, cutting page-fault service I/O in half compared to evicting a dirty `(R=0, M=1)` page. A, B, and D are false Clock properties.
87. **D)** Inverted Page Tables map one physical frame to a single `(PID, VPN)` pair; sharing `libc.so` across three processes requires mapping one frame to three distinct virtual pages via external aliasing chains. A, B, and C invert how page tables handle sharing.
88. **A, B)** Writing `g = 99` triggers a COW copy of that writable Data page so parent's `g` stays `10` (A); `execl()` preserves the child's PID while overlaying segments (B). C is false (POSIX `fork()` clones only `T1`); D is false (`g` is writable Data, not read-only Text).
89. **A, B, C, D)** All four invariants hold: at $t = 2$, `P1` (`rem=5`) has larger remaining burst than `P2` (`rem=4`), so `P3(2)` preempts `P1` to keep the two shortest jobs (`P3, P2`) running (A); earlier-arrival ties keep their assigned CPU core (B); `Avg TAT - Avg WT = Avg BT` holds globally and per process (C); and idle `0` ticks occur only when fewer than two unfinished processes have arrived (D).
90. **A, B, C)** Interleaving `T1: lock(L1)` then `T2: lock(L2)` causes circular deadlock (A); running `T1` completely before `T2` finishes cleanly (B); enforcing global `L1 -> L2` order breaks Circular Wait (C). D is false because binary semaphores in reversed order still deadlock identically.
91. **A, C, D)** Thrashing occurs when $D = \sum WSS_i > m$ (A); suspending workers restores $D \le m$ (C); PFF upper-bound detection halts admissions (D). B is false because admitting a 9th worker steals more frames and deepens thrashing.
92. **A, B, C)** PCB 1 decodes as `pid = 0x1000 = 4096`, `state = 2 = RUNNING` (A); PCB 2's `+0x18` bytes `00 30 00 C0 ...` reverse to `0xC0003000` (PCB 1) (B); since `RUNNING` PCB 1 has not reaped `TERMINATED` PCB 2 (`open_files = 0`), PCB 2 is a zombie (C). D is false because `00 00 10 00` little-endian is `0x00100000` ($1\text{ MiB}$), not `0x00001000`.
93. **[1; 1.0; 1.00]** 2-core SRTF ticks: `t=0: P1,0`; `t=1: P1,P2`; `t=2..3: P3,P2` (`P3` finishes `CT=4`, `P1` paused at `rem=5`); `t=4..5: P4,P2` (`P2` finishes `CT=6`); `t=6: P4,P5` (`P4` finishes `CT=7`); `t=7..9: P1,P5` (`P5` finishes `CT=10`); `t=10..11: P1,0` (`P1` finishes `CT=12`). $WT$: $P_1 = 12-0-7 = 5$, $P_2 = 6-1-5 = 0$, $P_3 = 4-2-2 = 0$, $P_4 = 7-4-3 = 0$, $P_5 = 10-6-4 = 0$. Avg $WT = 5/5 = 1.00\text{ ms}$.
94. **[27]** Ex. 6.3 trace: `t=0: P1->[3,7,1,9]`; `t=1: P2->[0,4,8,2]`; `t=2: P3->[5,6,10,11]` (preempts `P1`); `t=4: P4` evicts LRU `P2(lu=1)` and takes `[0,4,8,2]`; `t=5: P5` evicts LRU `P1(lu=2)` and takes `[3,7,1,9]`; `t=6: P3` finishes (`CT=6`), frees `[5,6,10,11]`, `P5` runs `[6,8)` (`CT=8`); `t=8`: `P1` (`rem=5`) lazy-swaps into `[5,6,10,11]` (`CT=13`); `t=13`: `P4` finishes (`CT=18`); `t=18`: `P2` lazy-swaps into `[3,7,1,9]` and finishes last at $t = 27$.
95. **[16; 16 KB]** Each $4\text{ MB}$ boundary maps to 1 outer PDE (`1024` $\times$ `4 KB`). All three aligned `2 MB` segments (`0x00000000`, `0x10000000`, `0xBFE00000`) fall cleanly inside 3 separate $4\text{ MB}$ inner tables, requiring 1 Page Directory ($4\text{ KB}$) + 3 Inner Page Tables ($3 \times 4\text{ KB} = 12\text{ KB}$) = `16 KB`.
96. **[200000; 200,000]** Solve $(1 - p)(100) + p(4{,}000{,}100) \le 120$: $100 + p(4{,}000{,}000) \le 120 \implies p \le 20 / 4{,}000{,}000 = 1 / 200{,}000$, so $X = 200{,}000$.
97. **[3072; 3,072]** Bytes `+0x10..+0x13` in PCB 1 are `00 00 30 00`. Reversed in little-endian: `0x00300000 = 3 * 16^5 = 3,145,728 bytes`. Dividing by $1{,}024\text{ B/KiB}$ gives `3072` KiB.
98. **[1: P3/p3; 2: P5/p5; 3: 12; 4: 5; 5: 5]** From the 2-core SRTF trace in Item 93: during `[3, 4)`, `CPU0` runs `P3`; during `[7, 8)`, `CPU1` runs `P5`; $P_1$ finishes at $CT = 12$ with $WT = 12 - 0 - 7 = 5$; $P_2$ finishes at $CT = 6$ with $TAT = 6 - 1 = 5$.
99. **[1: P4/p4; 2: P5/p5; 3: Free/free; 4: P4/p4; 5: P2/p2; 6: P1/p1]** At $t = 6$, $P_3$ has just completed and freed `[5, 6, 10, 11]` (`Free` under lazy swap-in), `P4` holds `[0, 4, 8, 2]` (Frames `0` and `8`), `P5` holds `[3, 7, 1, 9]` (Frame `3`), and Backing Store holds `P2` (slot 0, evicted at $t=4$) and `P1` (slot 1, evicted at $t=5$).
100. **[1: 7; 2: 6; 3: 12; 4: 17]** Initially `A=1, B=0, count=4`. T1 passes `wait(A)` (`7 = 4+3`) and `signal(B)`, then blocks on its second `wait(A)`. T2 passes `wait(B)` (`6 = 7-1`) and `signal(A)`, waking T1 before blocking on its second `wait(B)`. T1 computes `12 = 6*2` and `signal(B)`, waking T2 for final `17 = 12+5`.

## References & Navigation

- **Related Notes:** [[[REV] CSOPESY Comprehensive Finals Reviewer]], [[CSOPESY 01 - Introduction]], [[CSOPESY 02 - Operating System Structure]], [[CSOPESY 03 - IO and Display]], [[CSOPESY 04 - Processes]], [[CSOPESY 05 - Threads]], [[CSOPESY 06 - CPU Scheduling]], [[CSOPESY 07 - Synchronization Tools]], [[CSOPESY 08 - Main Memory]], [[CSOPESY 09 - Virtual Memory]], [[[EX] Exercise 4 - Process Control Block Analysis]], [[[EX] Exercise 5 - Paging and Address Translation]], [[[EX] Exercise 6 - Frame Allocation and Memory Swapping]], [[[EX] Exercise 6.3 - Paging and LRU Swapping]]
