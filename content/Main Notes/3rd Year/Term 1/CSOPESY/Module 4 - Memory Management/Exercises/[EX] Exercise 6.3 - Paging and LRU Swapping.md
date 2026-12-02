---
id: csopesy_08_ex6_3_paging_lru_swapping
type: note
course: CSOPESY
topic: "Exercise 6.3 - Paging and LRU Swapping"
status: completed
---

# [EX] Exercise 6.3 - Paging and LRU Swapping

> [!info] Document Metadata
> **Course:** `=this.course` | **Topic:** `=this.topic` | **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSOPESY]] #[[Operating Systems]] #[[Memory Management]] #[[Paging]] #[[Swapping]] #[[Least Recently Used]] #[[Exercise]]

---

## 1. Overview & Problem Specification

This drill consolidates Exercise 6.3 on fixed-size frame allocation, **Least Recently Used (LRU)** process swapping, and **pre-emptive Shortest-Job First (SRTF)** CPU scheduling. When physical memory cannot hold all active processes simultaneously, the OS coordinates frame allocation, victim eviction to a backing store, and on-demand reload so processes can share limited physical frames without violating scheduling priorities.

### System Parameters

- **Pages per Process:** $4$ pages
- **Available Physical Memory:** $12$ frames (holds at most $\lfloor 12 / 4 \rfloor = 3$ resident processes at once)
- **Initial Free-Frame Queue (Front to Back):** `5, 6, 7, 0, 1, 2, 3, 4, 8, 9, 10, 11`
- **Swap-Out Policy:** Least Recently Used (LRU), where a process's last-used time is its **load time** if it has never executed on the CPU, or the **most recent time slice** during which it executed
- **CPU Scheduling Policy:** Pre-emptive Shortest-Job First (SRTF) with on-demand (lazy) swap-in

### Process Table

| Process | Arrival Time | CPU Burst |
| :--- | :--- | :--- |
| P1 | 0 | 7 |
| P2 | 1 | 10 |
| P3 | 3 | 3 |
| P4 | 4 | 5 |
| P5 | 5 | 2 |

---

## 2. Core Concepts & Scheduling Invariants

1. **FIFO Free-Frame Queue:** New allocations dequeue $4$ frames from the **front** of the free-frame list in order. When a process terminates or is swapped out, its $4$ frames are returned to the **tail** of the queue in page-table allocation order. Because every process uses an identical $4$-frame footprint and total memory is $12$ frames, frames circulate as three stable $4$-frame blocks: `[5, 6, 7, 0]`, `[1, 2, 3, 4]`, and `[8, 9, 10, 11]`.
2. **LRU Victim Selection:** When a process arrives and fewer than $4$ free frames exist, the OS inspects all currently resident processes and evicts the one with the **smallest last-used timestamp** to the backing store, immediately allocating its reclaimed frames to the arriving process.
3. **SRTF CPU Dispatching:** At every scheduling boundary, the CPU runs the ready process with the **strictly smallest remaining burst time**.
4. **On-Demand (Lazy) Swap-In:** A swapped-out process remains in the backing store even if another process terminates and frees frames. It is swapped back into physical memory only when the SRTF scheduler actually dispatches it to the CPU. This explains why frames `8, 9, 10, 11` are `Free` and `P1` remains in Backing Store `1` at $t = 6$ while resident process `P5` executes.

---

## 3. Swapping & Execution Flow

```mermaid
flowchart TD
    A["System Event at Time t"] --> B{"Arrival or Termination?"}
    B -- "Arrival" --> C{"At Least 4 Free Frames?"}
    C -- "Yes" --> D["Dequeue 4 Frames from Front of Queue"]
    C -- "No" --> E["Select LRU Resident Process as Victim"]
    E --> F["Move Victim to Backing Store and Reclaim 4 Frames"]
    F --> G["Allocate Freed Frames to Arriving Process"]
    B -- "Termination" --> H["Enqueue Freed Frames to Tail of Queue"]
    D --> I["Run SRTF Scheduler Across Ready Pool"]
    G --> I
    H --> I
    I --> J{"Selected Process in Backing Store?"}
    J -- "No" --> K["Dispatch Resident Process on CPU"]
    J -- "Yes" --> L["On-Demand Swap-In from Free-Frame Queue"]
    L --> K
```

---

## 4. Complete Execution & Memory Trace

The table below tracks every arrival, eviction, completion, and on-demand reload across the full $27$-unit execution interval ($\sum \text{Burst} = 7 + 10 + 3 + 5 + 2 = 27$).

| Time | Event & LRU Decision | Physical Memory Allocation | Running Process (SRTF) | Free-Frame Queue (Front to Back) | Backing Store (0, 1) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **t = 0** | P1 arrives (burst 7) and loads (`last-used = 0`) | P1: `5, 6, 7, 0` | P1 (rem: 7 to 6) | `1, 2, 3, 4, 8, 9, 10, 11` | `Free`, `Free` |
| **t = 1** | P2 arrives (burst 10) and loads (`last-used = 1`) | P1: `5, 6, 7, 0`; P2: `1, 2, 3, 4` | P1 (rem: 6 to 4; runs `[1, 3)`, `last-used = 2`) | `8, 9, 10, 11` | `Free`, `Free` |
| **t = 3** | P3 arrives (burst 3), loads, and preempts P1 ($3 < 4$) | P1: `5, 6, 7, 0`; P2: `1, 2, 3, 4`; P3: `8, 9, 10, 11` | P3 (rem: 3 to 2; `last-used = 3`) | Empty | `Free`, `Free` |
| **t = 4** | P4 arrives (burst 5); memory full; **P2** is LRU ($1 < 2 < 3$) and swaps out | P1: `5, 6, 7, 0`; P4: `1, 2, 3, 4`; P3: `8, 9, 10, 11` | P3 (rem: 2 to 1; `last-used = 4`) | Empty | `P2`, `Free` |
| **t = 5** | P5 arrives (burst 2); memory full; **P1** is LRU ($2 < 4$) and swaps out | P5: `5, 6, 7, 0`; P4: `1, 2, 3, 4`; P3: `8, 9, 10, 11` | P3 (rem: 1 to 0; `last-used = 5`) | Empty | `P2`, `P1` |
| **t = 6** | **P3 finishes** and frees `8, 9, 10, 11`; P5 (rem 2) is already resident, so no swap-in occurs | P5: `5, 6, 7, 0`; P4: `1, 2, 3, 4`; Free: `8, 9, 10, 11` | P5 (rem: 2 to 0; runs `[6, 8)`) | `8, 9, 10, 11` | `P2`, `P1` |
| **t = 8** | **P5 finishes** and frees `5, 6, 7, 0`; SRTF dispatches **P1** (rem 4), triggering on-demand swap-in | P1: `8, 9, 10, 11`; P4: `1, 2, 3, 4`; Free: `5, 6, 7, 0` | P1 (rem: 4 to 0; runs `[8, 12)`) | `5, 6, 7, 0` | `P2`, `Free` |
| **t = 12** | **P1 finishes** and frees `8, 9, 10, 11`; SRTF dispatches resident **P4** (rem 5) | P4: `1, 2, 3, 4` | P4 (rem: 5 to 0; runs `[12, 17)`) | `5, 6, 7, 0, 8, 9, 10, 11` | `P2`, `Free` |
| **t = 17** | **P4 finishes** and frees `1, 2, 3, 4`; SRTF dispatches **P2** (rem 10), triggering on-demand swap-in | P2: `5, 6, 7, 0` | P2 (rem: 10 to 0; runs `[17, 27)`) | `8, 9, 10, 11, 1, 2, 3, 4` | `Free`, `Free` |
| **t = 27** | **P2 finishes last** and frees `5, 6, 7, 0` | All frames free | Done | `8, 9, 10, 11, 1, 2, 3, 4, 5, 6, 7, 0` | `Free`, `Free` |

### Physical Memory & Backing Store Snapshot at Time Slice 6

At $t = 6$, P3 has completed and returned frames `8, 9, 10, 11` to the free-frame queue. Because SRTF selects P5 (remaining burst $2$) and P5 is already resident in frames `5, 6, 7, 0`, the OS defers swapping P1 back in until $t = 8$.

| Frame | Allocated To | Frame | Allocated To |
| :--- | :--- | :--- | :--- |
| 0 | P5 | 6 | P5 |
| 1 | P4 | 7 | P5 |
| 2 | P4 | 8 | Free |
| 3 | P4 | 9 | Free |
| 4 | P4 | 10 | Free |
| 5 | P5 | 11 | Free |

| Backing Store Slot | Process |
| :--- | :--- |
| 0 | P2 |
| 1 | P1 |

---

## 5. Summary & Key Takeaways

- **Track final execution frames, not initial load frames:** Processes that get swapped out and reloaded (`P1` and `P2`) receive a new block of frames from the front of the free-frame queue when they swap back in (`P1` moves from `5, 6, 7, 0` to `8, 9, 10, 11`; `P2` moves from `1, 2, 3, 4` to `5, 6, 7, 0`).
- **Load time counts as initial LRU timestamp:** Because `P2` loaded at $t = 1$ and never gained the CPU before $t = 4$, its LRU timestamp remained $1$, making it the victim at $t = 4$ ahead of `P1` (last ran during `[2, 3)`) and `P3` (running during `[3, 4)`).
- **Avoid eager swap-in errors:** Under on-demand swap-in, freeing a frame block does not immediately pull a process out of the backing store unless that process is the next one dispatched by SRTF.

---

## Multiple Choice Questions

1. Which process finishes last in Exercise 6.3?
    - **A)** P1
    - **B)** P2
    - **C)** P3
    - **D)** P4

2. [INPUT] Indicate the final allocated frames for P1 as comma-separated frame numbers in allocation order (Example: 1, 2, 3, 4).

3. [INPUT] Indicate the final allocated frames for P2 as comma-separated frame numbers in allocation order (Example: 1, 2, 3, 4).

4. [INPUT] Indicate the final allocated frames for P3 as comma-separated frame numbers in allocation order (Example: 1, 2, 3, 4).

5. [INPUT] Indicate the final allocated frames for P4 as comma-separated frame numbers in allocation order (Example: 1, 2, 3, 4).

6. [INPUT] Indicate the final allocated frames for P5 as comma-separated frame numbers in allocation order (Example: 1, 2, 3, 4).

7. [BLANK] Complete the physical memory map and backing store state at time slice 6 (`t = 6`). Enter `P1`, `P2`, `P3`, `P4`, `P5`, or `Free` for each slot:

| Memory Slot | Allocated To | Memory Slot | Allocated To |
| :--- | :--- | :--- | :--- |
| Frame 0 | {{1}} | Frame 6 | {{7}} |
| Frame 1 | {{2}} | Frame 7 | {{8}} |
| Frame 2 | {{3}} | Frame 8 | {{9}} |
| Frame 3 | {{4}} | Frame 9 | {{10}} |
| Frame 4 | {{5}} | Frame 10 | {{11}} |
| Frame 5 | {{6}} | Frame 11 | {{12}} |
| Backing Store 0 | {{13}} | Backing Store 1 | {{14}} |

8. [MSQ] Which statements accurately describe the swapping and scheduling behavior in Exercise 6.3? (Select all that apply)
    - **A)** At `t = 4`, P2 is evicted because its load time of `1` is earlier than the last-used times of P1 and P3.
    - **B)** At `t = 5`, P4 is evicted instead of P1 because P4 has never executed on the CPU.
    - **C)** At `t = 6`, frames `8, 9, 10, 11` remain `Free` because SRTF dispatches resident process P5 rather than eagerly swapping P1 back in.
    - **D)** When P1 reloads at `t = 8`, it dequeues frames `8, 9, 10, 11` from the front of the free-frame queue ahead of the frames just freed by P5.

### Answer Key & Explanations

1. **B)** P2 has the largest CPU burst ($10$), is swapped out at $t = 4$ before ever executing, only swaps back in at $t = 17$ after all shorter jobs finish, and completes last at $t = 27$.
2. **[8, 9, 10, 11; 8,9,10,11]** P1 initially loads into `5, 6, 7, 0` at $t = 0$, gets evicted at $t = 5$, and swaps back in at $t = 8$ using the front four frames of the queue (`8, 9, 10, 11`, freed by P3 at $t = 6$).
3. **[5, 6, 7, 0; 5,6,7,0]** P2 initially loads into `1, 2, 3, 4` at $t = 1$, gets evicted at $t = 4$, and swaps back in at $t = 17$ using the front four frames of the queue (`5, 6, 7, 0`, freed by P5 at $t = 8$).
4. **[8, 9, 10, 11; 8,9,10,11]** P3 arrives at $t = 3$, takes the remaining four free frames `8, 9, 10, 11`, preempts P1 immediately, and runs to completion at $t = 6$ without being swapped out.
5. **[1, 2, 3, 4; 1,2,3,4]** P4 arrives at $t = 4$, receives the frames `1, 2, 3, 4` reclaimed from evicted process P2, stays resident in memory, and finishes at $t = 17$.
6. **[5, 6, 7, 0; 5,6,7,0]** P5 arrives at $t = 5$, receives the frames `5, 6, 7, 0` reclaimed from evicted process P1, runs during `[6, 8)`, and finishes at $t = 8$.
7. **[1: P5; 2: P4; 3: P4; 4: P4; 5: P4; 6: P5; 7: P5; 8: P5; 9: Free; 10: Free; 11: Free; 12: Free; 13: P2; 14: P1]** At $t = 6$, P5 holds `5, 6, 7, 0` (frames 0, 5, 6, 7), P4 holds `1, 2, 3, 4`, P3 has just terminated and released frames `8, 9, 10, 11` as `Free`, and both P2 (slot 0) and P1 (slot 1) remain in the backing store under on-demand swap-in.
8. **A, C, D)** Statement A is correct because P2's LRU timestamp is its load time (`1`), beating P1 (`2`) and P3 (`3`). Statement B is incorrect because at $t = 5$, P1's last-used time (`2`) is strictly older than P4's load time (`4`), so P1 is evicted. Statements C and D are correct because on-demand swap-in leaves `8, 9, 10, 11` free at $t = 6$ while P5 runs, and FIFO ordering places `8, 9, 10, 11` ahead of P5's freed `5, 6, 7, 0` when P1 reloads at $t = 8$.

## References & Navigation

- **Previous Topic:** [[[EX] Exercise 6 - Frame Allocation and Memory Swapping]]
- **Next Topic:** [[CSOPESY 09 - Virtual Memory]]
- **Related Notes:** [[CSOPESY 06 - CPU Scheduling]], [[CSOPESY 08 - Main Memory]], [[[EX] Exercise 5 - Paging and Address Translation]]
