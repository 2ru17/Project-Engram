---
id: csalgcm_comprehensive_finals_reviewer
type: reviewer
course: CSALGCM
topic: "CSALGCM Comprehensive Finals Reviewer"
status: completed
---

> [!info] Document Metadata
> - **Course:** `=this.course`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSALGCM]] #[[Algorithms]] #[[Complexity Theory]] #[[Reviewer]] #[[Finals]]

---

# CSALGCM Comprehensive Finals Reviewer

## Overview

This cover-to-cover reviewer consolidates **CSALGCM (Algorithms and Complexity)** across all five course modules: problem formulation and asymptotic analysis, recurrence solving and the Master Theorem, Divide and Conquer, Dynamic Programming, Greedy Algorithms (including Huffman coding and Minimum Spanning Trees), and Computational Intractability ($\mathbf{P}$, $\mathbf{NP}$, $\mathbf{NP\text{-Complete}}$, and $\mathbf{NP\text{-Hard}}$). Every formula, proof template, counterexample, and complexity bound below is calibrated to departmental pen-and-paper exam rigor and cross-referenced to the course lecture notes and Arcana problem sets.

### Course Paradigm & Complexity Map

```mermaid
flowchart TD
    Prob["Module 1: Computational Problems & RAM Model"] --> Asym["Asymptotic Analysis (O, Omega, Theta, o, omega)"]
    Asym --> Rec["Recurrence Toolkit (Substitution, Recursion Tree, Master Theorem)"]
    Rec --> Paradigms["Algorithm Design Paradigms"]
    Paradigms --> DC["Module 2: Divide & Conquer (Disjoint Subproblems)"]
    Paradigms --> DP["Module 3: Dynamic Programming (Overlapping Subproblems & DAGs)"]
    Paradigms --> GR["Module 4: Greedy Algorithms (Greedy Choice & Exchange Proofs)"]
    DC --> Graph["Graph & Combinatorial Algorithms (MST, Shortest Paths, Traversals)"]
    DP --> Graph
    GR --> Graph
    DP --> Pseudo["Pseudo-Polynomial Boundary: O(nW) vs. Bit-Length log W"]
    Graph --> Intract["Module 5: Intractability (P, NP, NP-Complete, NP-Hard)"]
    Pseudo --> Intract
    Intract --> Red["Polynomial-Time Reductions (Y <=_p X) & Coping Strategies"]
```

---

## 1. Master Formula & Complexity Matrix

### 1.1 Computational Problem Types, Pillars & RAM Model

| Dimension | Category / Rule | Formal Meaning & Exam Distinction |
| :--- | :--- | :--- |
| **Algorithm Pillars** | Correctness, Efficiency, Elegance | Correctness (proven via induction/loop invariants for *all* valid inputs), Efficiency (time and auxiliary space in RAM model), Elegance (Occam's Razor: simplest exact logic). |
| **Computing Model** | Random-Access Machine (RAM) | Sequential processor executing elementary arithmetic, logic, branching, and direct memory indexing in $O(1)$ time (unlike Turing tape access or parallel HPC/PRAM). |
| **Problem Taxonomy** | Decision / Search / Counting / Optimization / Function | **Decision**: YES/NO; **Search**: return a valid configuration; **Counting**: count all valid configurations; **Optimization**: maximize/minimize an objective; **Function**: compute a defined mapping. |
| **Constraints to Complexity** | $N \le 10 \to O(N!)/O(2^N)$; $N \le 100 \to O(N^3)$; $N \le 10^4 \to O(N^2)$; $N \le 10^5 \to O(N \log N)$; $N \le 10^7 \to O(N)$; $N \ge 10^9 \to O(1)/O(\log N)$ | Assuming $\sim 10^8$ elementary operations per second in a standard 1-second Online Judge limit. |

### 1.2 Asymptotic Notation, Growth Hierarchy & Essential Series

| Notation | Formal Quantifier Definition ($n \ge n_0$) | Limit Criterion $\lim_{n \to \infty} \frac{f(n)}{g(n)}$ | Analogy | Inclusive / Strict |
| :--- | :--- | :--- | :--- | :--- |
| $f(n) = O(g(n))$ | $\exists c > 0, n_0 \ge 1: 0 \le f(n) \le c\,g(n)$ | $< \infty$ (finite, $\ge 0$) | $f \le g$ | Inclusive upper bound |
| $f(n) = \Omega(g(n))$ | $\exists c > 0, n_0 \ge 1: 0 \le c\,g(n) \le f(n)$ | $> 0$ (positive or $\infty$) | $f \ge g$ | Inclusive lower bound |
| $f(n) = \Theta(g(n))$ | $\exists c_1, c_2 > 0, n_0 \ge 1: c_1 g(n) \le f(n) \le c_2 g(n)$ | $= c$ with $0 < c < \infty$ | $f = g$ | Tight bound ($O \cap \Omega$) |
| $f(n) = o(g(n))$ | $\forall c > 0, \exists n_0 \ge 1: 0 \le f(n) < c\,g(n)$ | $= 0$ | $f < g$ | Strict upper bound |
| $f(n) = \omega(g(n))$ | $\forall c > 0, \exists n_0 \ge 1: 0 \le c\,g(n) < f(n)$ | $= \infty$ | $f > g$ | Strict lower bound |

**Canonical Growth-Rate Hierarchy (Strictly Increasing, left $= o(\text{right})$):**

$$1 \prec \log \log n \prec \log n \prec (\log n)^k \prec n^{\epsilon} \prec n \prec n \log n \prec n^2 \prec n^3 \prec 2^n \prec n! \prec n^n \quad (k > 1,\; 0 < \epsilon < 1)$$

**Series, Logarithm & Stirling Identities:**

| Identity | Closed Form / Asymptotic Bound | Critical Exam Trap |
| :--- | :--- | :--- |
| **Arithmetic Series** | $\sum_{i=1}^{n} i = \frac{n(n+1)}{2} = \Theta(n^2)$ | Dependent nested loops (`for j = 1..i`) are still $\Theta(n^2)$, not $\Theta(n \log n)$. |
| **Power Sum** | $\sum_{i=1}^{n} i^k = \Theta(n^{k+1})$ for constant $k \ge 0$ | Constant factor $\frac{1}{k+1}$ drops out in $\Theta$. |
| **Harmonic Series** | $H_n = \sum_{i=1}^{n} \frac{1}{i} = \ln n + \gamma + O(1/n) = \Theta(\log n)$ | Appears in Quick Sort expected analysis and Sieve of Eratosthenes ($O(n \log \log n)$ for primes). |
| **Geometric Series ($0 < c < 1$)** | $\sum_{k=0}^{n} c^k = \frac{1 - c^{n+1}}{1 - c} = \Theta(1)$ | Bounded in $[1, \frac{1}{1-c})$; it is **NOT** $\Theta(c^n)$ because $c^n \to 0$. |
| **Geometric Series ($c = 1$)** | $\sum_{k=0}^{n} 1^k = n + 1 = \Theta(n)$ | Trap: $\Theta(c^n) = \Theta(1^n) = \Theta(1)$ is **FALSE** when $c = 1$. |
| **Geometric Series ($c > 1$)** | $\sum_{k=0}^{n} c^k = \frac{c^{n+1} - 1}{c - 1} = \Theta(c^n)$ | Dominated by the last term $c^n$ within constant factor $\frac{c}{c-1}$. |
| **Log Base Change & Power Swap** | $\log_a n = \frac{\log_b n}{\log_b a} = \Theta(\log_b n)$; $a^{\log_b n} = n^{\log_b a}$ | $\log_2 n = \Theta(\log_3 n)$ is TRUE, so $\log_2 n = o(\log_3 n)$ is FALSE; however $2^{\log_2 n} = n$ vs. $3^{\log_2 n} = n^{\log_2 3}$ differ polynomially! |
| **Stirling's Approximation** | $n! = \sqrt{2\pi n}\left(\frac{n}{e}\right)^n \left(1 + \Theta\left(\frac{1}{n}\right)\right) \implies \log(n!) = \Theta(n \log n)$ | Proves the $\Omega(n \log n)$ decision-tree lower bound for comparison sorting. |
| **Closure & Transpose Rules** | $f = O(h), g = O(h) \implies f + g = O(h)$; $f = O(g) \iff g = \Omega(f)$; $f = o(g) \iff g = \omega(f)$ | Asymptotic sum rule: $f + g = \Theta(\max(f, g))$ for nonnegative functions. |

### 1.3 Recurrence Solving Toolkit & Master Theorem

1. **Substitution Method (Strong Induction):** Guess the asymptotic bound, assume it holds for all smaller inputs $< n$, substitute into the recurrence, and verify the inequality holds with the **exact same constant** $c$ (never drop lower-order terms carelessly; subtract a lower-order term like $c n - d$ if the induction step overshoots by a constant).
2. **Recursion Tree Method (Exact Structure for $T(n) = aT(n/b) + c n^d$, $T(1) = O(1)$):**
   - **Number of nodes at Level $k$:** $a^k$ (Level $0$ is the root with $1$ node).
   - **Subproblem size at Level $k$:** $n / b^k$.
   - **Tree height (leaf depth):** $h = \log_b n$; **Total inclusive levels:** $\log_b n + 1$ (Levels $0, 1, \dots, \log_b n$).
   - **Total work at Level $k$:** $a^k \cdot c\left(\frac{n}{b^k}\right)^d = c n^d \left(\frac{a}{b^d}\right)^k$.
   - **Leaf count:** $a^{\log_b n} = n^{\log_b a}$.
   - **Total time:** $T(n) = c n^d \sum_{k=0}^{\log_b n} \left(\frac{a}{b^d}\right)^k$, governed by geometric ratio $r = a / b^d$.

**Master Theorem (General Form for $T(n) = aT(n/b) + f(n)$, constants $a \ge 1$, $b > 1$, $c_{\text{crit}} = \log_b a$):**

| Case | Condition Comparing $f(n)$ vs. $n^{\log_b a}$ | Geometric Ratio ($f(n) = \Theta(n^d)$) | Tight Solution $T(n)$ | Dominant Cost Region |
| :--- | :--- | :--- | :--- | :--- |
| **Case 1** | $f(n) = O\!\left(n^{\log_b a - \epsilon}\right)$ for some constant $\epsilon > 0$ | $a / b^d > 1$ ($d < \log_b a$) | $\Theta\!\left(n^{\log_b a}\right)$ | Leaves dominate |
| **Case 2** | $f(n) = \Theta\!\left(n^{\log_b a} \log^k n\right)$ for some constant $k \ge 0$ | $a / b^d = 1$ ($d = \log_b a$, $k=0$) | $\Theta\!\left(n^{\log_b a} \log^{k+1} n\right)$ | Balanced across all $\log_b n + 1$ levels |
| **Case 3** | $f(n) = \Omega\!\left(n^{\log_b a + \epsilon}\right)$ for some $\epsilon > 0$ **AND** regularity: $a f(n/b) \le c f(n)$ for some $c < 1$ and large $n$ | $a / b^d < 1$ ($d > \log_b a$) | $\Theta(f(n))$ | Root dominates |

**Exact Conditions Where the Master Theorem DOES NOT Apply:**

| Failure Mode | Counterexample Recurrence | Why Master Theorem Fails | True Tight Bound (Via Tree / Unrolling) |
| :--- | :--- | :--- | :--- |
| **Non-constant $a$ or invalid $a < 1, b \le 1$** | $T(n) = 2^n T(n/2) + n^n$ or $T(n) = 0.5 T(n/2) + n$ | $a$ must be a constant $\ge 1$ and $b$ a constant $> 1$. | Depends on unrolling |
| **Sub-polynomial Gap (Case 1–2 Gap)** | $T(n) = 2T(n/2) + \frac{n}{\log n}$ | $f(n) = n/\log n = o(n)$, but not $O(n^{1-\epsilon})$ for any $\epsilon > 0$; also $k = -1 < 0$. | $\Theta(n \log \log n)$ (Harmonic sum over $\log_2 n$ levels) |
| **Sub-polynomial Gap (Case 2–3 Gap)** | $T(n) = 2T(n/2) + n \log n$ fits Case 2 ($k=1$); $T(n) = 2T(n/2) + \frac{n}{\log^2 n}$ | For $f(n) = n / \log^2 n$, $k = -2 < 0$, not polynomially smaller than $n$. | $\Theta(n)$ (convergent $p$-series $\sum 1/j^2$) |
| **Regularity Violation (Case 3)** | $T(n) = T(n/2) + n(2 - \cos n)$ | $f(n) = \Omega(n^1)$ exceeds $n^0$, but oscillation violates $a f(n/b) \le c f(n)$. | Requires direct bounding |
| **Subtractive / Unequal Splits** | $T(n) = 2T(n-1) + c$ or $T(n) = T(n/3) + T(2n/3) + n$ | Input shrinks additively ($n-1$) or unevenly ($n/3$ vs. $2n/3$). | $\Theta(2^n)$ and $\Theta(n \log n)$ respectively |

### 1.4 Core Algorithm Time & Space Complexity Matrix

| Domain | Algorithm / Structure | Time Complexity | Auxiliary Space | Key Invariant / Caveat |
| :--- | :--- | :--- | :--- | :--- |
| **Graphs (Storage)** | Adjacency List ($n = |V|, m = |E|$) | Edge check $O(\deg(u))$; $\deg(v)$ scan $\Theta(\deg(v))$ | $\Theta(n + m) = O(n^2)$ | Optimal for sparse graphs ($m \ll n^2$); computing $\deg(v)$ is NOT $O(1)$ without a cached length field. |
| **Graphs (Storage)** | Adjacency Matrix ($n = |V|$) | Edge check $O(1)$; iterate neighbors $\Theta(n)$ | $\Theta(n^2)$ | Optimal for dense graphs; independent of $m$. |
| **Graphs (Traversal)** | BFS / DFS / Topological Sort (Kahn or DFS) | $\Theta(V + E)$ (adj. list) / $\Theta(V^2)$ (matrix) | $\Theta(V)$ | BFS finds unweighted shortest paths; Topological Sort exists iff graph is a DAG. |
| **Divide & Conquer** | Binary Search / Exponentiation (`ALGO2`) | $\Theta(\log n)$ | $O(1)$ iter. / $\Theta(\log n)$ rec. | $T(n) = T(n/2) + \Theta(1)$; calling `ALGO2(r, n/2)` twice degrades to $\Theta(n)$! |
| **Divide & Conquer** | Merge Sort / Inversion Counting | $\Theta(n \log n)$ (all cases) | $\Theta(n)$ | Stable; $T(n) = 2T(n/2) + \Theta(n)$ (Case 2, $k=0$). |
| **Divide & Conquer** | Quick Sort / Quickselect | QS: $\Theta(n \log n)$ avg, $\Theta(n^2)$ worst; QSel: $\Theta(n)$ avg, $\Theta(n^2)$ worst | $O(\log n)$ avg, $O(n)$ worst | Worst case hits on sorted input with endpoint pivot ($T(n) = T(n-1) + \Theta(n)$). Median-of-Medians guarantees $\Theta(n)$ worst-case selection. |
| **Divide & Conquer** | Karatsuba / Strassen | Karatsuba: $\Theta(n^{\log_2 3}) \approx \Theta(n^{1.585})$; Strassen: $\Theta(n^{\log_2 7}) \approx \Theta(n^{2.807})$ | $O(n)$ / $O(n^2)$ | Case 1 reductions: $a=4 \to 3$ (Karatsuba), $a=8 \to 7$ (Strassen). |
| **Divide & Conquer** | Closest Pair of Points (2D) | $\Theta(n \log n)$ | $\Theta(n)$ | Presort $P_y$ once; strip scan checks at most 7 subsequent points per point. |
| **Greedy** | Activity Selection / Fractional Knapsack | $\Theta(n \log n)$ (sorting) + $\Theta(n)$ scan | $O(1)$–$O(n)$ | Sort by earliest finish time $f_i$ (Activity) or descending $v_i / w_i$ (Fractional). |
| **Greedy** | Huffman Encoding (Binary Min-Heap) | $\Theta(n \log n)$ (or $\Theta(n)$ with 2 queues if presorted) | $\Theta(n)$ | Full binary tree with $n$ leaves, $n - 1$ internal nodes, $2n - 1$ total nodes. |
| **Greedy (MST)** | Kruskal's Algorithm (Union-Find) | $\Theta(E \log E) = \Theta(E \log V)$ | $\Theta(V + E)$ | Sort edges; Union-Find with path compression + union by rank runs in $O(\alpha(V))$ amortized per op. |
| **Greedy (MST)** | Prim's Algorithm | $O(E \log V)$ (binary heap); $O(V^2)$ (unsorted array); $O(E + V \log V)$ (Fib. heap) | $\Theta(V)$ | Unsorted array ($O(V^2)$) beats binary heap ($O(V^2 \log V)$) on dense/complete graphs! |
| **Greedy (SP)** | Dijkstra's Shortest Path (non-negative weights) | $O((V + E)\log V)$ (binary heap); $O(V^2)$ (array) | $\Theta(V)$ | Fails with negative edges; Bellman-Ford handles negative edges in $O(VE)$ and detects negative cycles. |
| **Dynamic Prog.** | 0/1 Knapsack / Partition / Subset Sum | $\Theta(nW)$ / $\Theta(nB)$ (pseudo-polynomial) | $\Theta(nW)$ full; $\Theta(W)$ rolling | Backward capacity loop for 0/1; forward capacity loop for Unbounded. |
| **Dynamic Prog.** | LCS / Levenshtein Edit Distance | $\Theta(mn)$ | $\Theta(mn)$ traceback; $\Theta(\min(m, n))$ length | Damerau-Levenshtein (with adjacent swaps) uses 3 rolling rows. |
| **Dynamic Prog.** | Longest Increasing Subsequence (LIS) | $\Theta(n^2)$ DP; $\Theta(n \log n)$ patience + binary search | $\Theta(n)$ | Binary search maintains minimum tail value per subsequence length. |
| **Dynamic Prog.** | Matrix Chain Multiplication (MCM) | $\Theta(n^3)$ ($\Theta(n^2)$ states $\times \Theta(n)$ splits) | $\Theta(n^2)$ | Fill table in increasing chain length $L = 2 \dots n$. |
| **Dynamic Prog.** | Coin Change (Min Coins / Counting) | $\Theta(kA)$ ($k$ denominations, target $A$) | $\Theta(A)$ | Outer loop over coins counts combinations; outer loop over target $a$ counts ordered permutations. |
| **Dynamic Prog.** | Held-Karp Bitmask TSP / Subset DP | $\Theta(n^2 2^n)$ | $\Theta(n 2^n)$ | State `(mask, last_vertex)` turns $O(n!)$ brute force into exact exponential DP. |

---

## 2. Paradigm Decision & Proof Playbooks

### 2.1 Divide & Conquer Playbook

**When to Choose D&C:** Subproblems are **structurally identical and disjoint** (no overlap), input size shrinks multiplicatively ($n/b$ with $b > 1$), and the combine cost $C(n)$ does not overwhelm the branching savings.

1. **Exponentiation Operation Counts (`ALGO1` vs. `ALGO2` — Classic CSALGCM Exam Pattern):**
   - **Iterative `ALGO1(r, n)`:** Initializes $x \leftarrow r$, multiplies $x \leftarrow x \cdot r$ for $i = 2 \dots n$. Performs exactly **$n - 1 = \Theta(n)$ multiplications** and $\Theta(1)$ space.
   - **Divide & Conquer `ALGO2(r, n)` ($n = 2^k$):** Computes $x \leftarrow \text{ALGO2}(r, n/2)$ **once**, then returns $x \cdot x$. Multiplication recurrence: $M(1) = 0$, $M(n) = M(n/2) + 1 \implies M(n) = \log_2 n = \Theta(\log n)$. For arbitrary $n$, odd exponents return $x \cdot x \cdot r$, keeping $\Theta(\log n)$ multiplications (at most $2\lfloor \log_2 n \rfloor$).
   - **The Redundant Call Trap:** Writing `return ALGO2(r, n/2) * ALGO2(r, n/2)` makes $a = 2$ calls instead of $a = 1$, changing the recurrence to $M(n) = 2M(n/2) + 1 \implies M(n) = n - 1 = \Theta(n)$, completely destroying the logarithmic speedup!
2. **Inversion Counting inside Merge Sort:** During the linear merge of sorted halves $L[\text{left} \dots \text{mid}]$ and $R[\text{mid}+1 \dots \text{right}]$, whenever $R[j] < L[i]$, element $R[j]$ forms an inversion with $L[i]$ and every remaining element in $L$, so add $(\text{mid} - i + 1)$ to the total in $O(1)$ time.
3. **Quick Sort & Quickselect:** Partition runs in $\Theta(n)$ with $\Theta(1)$ combine. Randomized pivot selection gives expected $\Theta(n \log n)$ for Quick Sort ($E[C(n)] = \sum_{i < j} \frac{2}{j - i + 1}$) and expected $\Theta(n)$ for Quickselect ($T(n) = T(\alpha n) + \Theta(n)$ for $\alpha < 1$, Case 3). Deterministic endpoint pivots hit $\Theta(n^2)$ on sorted inputs.
4. **Algebraic & Geometric Speedups:**
   - **Karatsuba:** Replace 4 half-size products with $z_2 = x_1 y_1$, $z_0 = x_0 y_0$, $z_1 = (x_1 + x_0)(y_1 + y_0) - z_2 - z_0 \implies T(n) = 3T(n/2) + \Theta(n) = \Theta(n^{\log_2 3})$.
   - **Strassen:** Replace 8 $(n/2) \times (n/2)$ block multiplications with 7 products $M_1 \dots M_7$ and 18 block additions $\implies T(n) = 7T(n/2) + \Theta(n^2) = \Theta(n^{\log_2 7})$.
   - **Closest Pair of Points:** Maintain $P_y$ presorted; split $P_y$ in $O(n)$ per level (re-sorting inside each call degrades to $\Theta(n \log^2 n)$). Inside the $2\delta$-wide vertical strip, pack eight $(\delta/2) \times (\delta/2)$ squares (diagonal $\delta/\sqrt{2} < \delta$, at most 1 point per square), proving each point only compares against the next **7** points in $S_y$.
   - **Binary Search on Answer:** Whenever feasibility predicate $P(k)$ is monotonic (`false, ..., false, true, ..., true`), find optimal $k^*$ in $O(T_{\text{check}} \log R)$ (used in `[[[PS] Empress Arcana]]` and `[[[PS] Lovers Arcana]]`).

### 2.2 Greedy Algorithms Playbook

**Two Required Invariants:** (1) **Greedy Choice Property** (some globally optimal solution starts with the locally best choice—no need to solve inner subproblems first) and (2) **Optimal Substructure** (combining the greedy choice with an optimal solution to the residual subproblem yields a global optimum).

**Two Standard Proof Templates:**
1. **Exchange Argument:** Fix an arbitrary optimal solution $O \neq G$. Identify the first position where $O$ and $G$ diverge, swap $O$'s choice for $G$'s choice, prove feasibility is preserved and objective cost does not worsen ($\text{cost}(O') \le \text{cost}(O)$), and repeat finitely many times until $O$ transforms into $G$.
2. **Greedy Stays Ahead:** Prove by induction on step $k$ that greedy's partial state $g_k$ is at least as advantageous as $O$'s $k$-th step $o_k$ (e.g., $f(g_k) \le f(o_k)$ in Activity Selection), preventing $O$ from ever fitting more elements than $G$.

**Core Greedy Algorithms & Classic Counterexamples:**

- **Huffman Encoding (Optimal Prefix-Free Codes):**
  - Fixed-length encoding of alphabet $\Sigma$ requires $\lceil \log_2 |\Sigma| \rceil$ bits/character (e.g., $|\Sigma| = 29 \implies 5$ bits).
  - Variable-length code $C$ is **prefix-free** iff no codeword is a prefix of another, equivalently all symbols reside exclusively at **leaves** of a binary tree.
  - Huffman's algorithm builds a **full** (every internal node has degree 2, NOT necessarily complete) binary tree with $|\Sigma|$ leaves, $|\Sigma| - 1$ internal nodes, height at most $|\Sigma| - 1$, minimizing total weighted path length:
    $$B(T) = \sum_{c \in \Sigma} f(c) \cdot d_T(c) = \sum_{u \in \text{Internal}(T)} \text{weight}(u)$$
  - **Crucial Exam Trap (Tie-Breaking vs. Non-Huffman Optimal Trees):** Ties among equal minimum weights in the priority queue can produce **multiple valid Huffman trees** with the same minimum $B(T)$. However, a tree that attains the same $B(T)$ while failing to pair the two strictly smallest weights as siblings in Step 1 is **NOT** a possible output of Huffman's algorithm!
  - **$K$-ary Huffman Generalization (`[[[PS] Chariot Arcana]]`, `[[[PS] Hermit Arcana]]`):** To ensure every subsequent merge combines exactly $K$ nodes without leaving a stunted root, the initial merge takes $((N - 1) \bmod (K - 1)) + 1$ nodes (or pads with zero-frequency dummy symbols until $(N - 1) \equiv 0 \pmod{K - 1}$).
- **Minimum Spanning Tree (Prim's & Kruskal's):**
  - Any spanning tree of a connected graph $G = (V, E)$ has exactly $|V| - 1$ edges.
  - **Cut Property:** For any nontrivial cut $(S, V \setminus S)$, a minimum-weight edge crossing the cut is **safe** (belongs to some MST; unique lightest edge belongs to *every* MST).
  - **Cycle Property:** In any cycle $C$ of $G$, the strictly heaviest edge on $C$ belongs to **no** MST.
  - **Prim's Algorithm:** Grows a single tree $S$ from start vertex $r$, always picking the lightest edge $(u, v)$ with $u \in S$ and $v \notin S$. Cannot pick globally short edges whose endpoints are both outside $S$! Key update is `w(u, v) < v.key` (whereas **Dijkstra's** compares cumulative distance `u.d + w(u, v) < v.d` and fails on negative edges; Prim's works on negative edges!).
  - **Kruskal's Algorithm:** Sorts all edges ascending and adds $(u, v)$ iff `FIND-SET(u) != FIND-SET(v)`. Works on disconnected graphs (produces a Minimum Spanning Forest).
- **Canonical Greedy Counterexamples:**
  - **0/1 Knapsack:** Capacity $W = 50$, items $(w=10, v=60, r=6)$, $(w=20, v=100, r=5)$, $(w=30, v=120, r=4)$. Greedy-by-ratio takes $10 + 20$ (value $160$), whereas optimal takes $20 + 30$ (value $220$). Fractional Knapsack succeeds greedily by taking $2/3$ of the third item (value $240$).
  - **Coin Change:** Denominations $\{1, 3, 4\}$, target $A = 6$. Greedy picks $4 + 1 + 1$ (3 coins); DP optimal is $3 + 3$ (2 coins).
  - **Activity Selection:** Earliest start time fails on $[0, 100], [1, 2], [3, 4]$; shortest duration fails on $[0, 5], [4, 7], [6, 11]$. Only **earliest finish time** is universally optimal.

### 2.3 Dynamic Programming Playbook

**Four-Step DP Design Checklist (Pen-and-Paper Exam Template):**
1. **State Definition:** Name the exact subproblem meaning (e.g., $t(i, j)$ = truth value of whether a subset of $\{a_1, \dots, a_i\}$ sums to $j$; $DP[i][w]$ = max value using first $i$ items within capacity $w$).
2. **Base Cases:** Identify all in-degree-$0$ nodes of the subproblem DAG (e.g., $t(i, 0) = \text{TRUE}$ via empty set $\emptyset$; $t(1, j) = \text{TRUE} \iff j = s(a_1)$ for $j \ge 1$).
3. **Recurrence & Acyclicity:** Express each state strictly in terms of smaller/preceding states so the dependency graph is a **Directed Acyclic Graph (DAG)**. If a cycle exists, no topological evaluation order exists.
4. **Table Dimensions, Topological Fill Order & Complexity:** Total time $= \Theta(\text{number of states}) \times \Theta(\text{work per state}) = \Theta(f \cdot g)$ (always a product, never a sum $f + g$!).

**Memoization vs. Tabulation & Rolling-Array Space Compression:**
- **Top-Down Memoization:** Recursive DFS over the DAG with cache; lazy (only computes reachable states), but incurs call-stack overhead and cannot easily drop old rows.
- **Bottom-Up Tabulation:** Iterative evaluation along a topological sort of the DAG; eager, cache-friendly, and supports **rolling-array compression**.
- **Critical 1D Loop-Direction Rule (Knapsack):**
  - **0/1 Knapsack (each item used $\le 1$ time):** Loop $w$ **backwards** from $W$ down to $w_i$ so `dp[w - w_i]` still holds layer $i - 1$.
  - **Unbounded Knapsack (unlimited item reuse):** Loop $w$ **forwards** from $w_i$ up to $W$ so `dp[w - w_i]` reflects layer $i$.
- **Why Optimal Substructure Fails in Longest Simple Path:** Splitting a longest simple path $u \leadsto v$ at intermediate vertex $w$ can yield optimal simple subpaths $u \leadsto w$ and $w \leadsto v$ that **share vertices**, violating simplicity when concatenated.
- **Pseudo-Polynomial vs. Polynomial Time (Critical Exam Trap):**
  - The Partition Problem DP fills $n \times (B/2 + 1) = \Theta(nB)$ cells in $\Theta(nB)$ time; 0/1 Knapsack runs in $\Theta(nW)$ time.
  - Complexity is measured in the **input encoding bit-length**. Encoding integer $W$ (or $B$) in binary uses $b = \lceil \log_2(W + 1) \rceil$ bits, so $W = \Theta(2^b)$.
  - Therefore $\Theta(nW) = \Theta(n \cdot 2^b)$ is **exponential in the input bit-length**—classified as **pseudo-polynomial**, NOT true polynomial time! This reconciles why weakly $\mathbf{NP\text{-Complete}}$ problems (Partition, Subset Sum, 0/1 Knapsack) admit DP algorithms without proving $\mathbf{P} = \mathbf{NP}$.

### 2.4 Intractability, Complexity Classes & Reductions Playbook

**Complexity Class Hierarchy & Verifier Definition:**

$$\mathbf{P} \subseteq \mathbf{NP} \subseteq \mathbf{EXP}, \qquad \mathbf{P} \subseteq \mathbf{co\text{-}NP} \subseteq \mathbf{EXP}, \qquad \mathbf{NPC} = \mathbf{NP} \cap \mathbf{NP\text{-Hard}}$$

- **Decision vs. Optimization:** $\mathbf{P}$ and $\mathbf{NP}$ contain only **decision problems** (YES/NO languages). Every optimization problem has a decision counterpart with threshold $k$ (e.g., `TSP-DEC`: tour weight $\le k$). If the decision problem is $\mathbf{NP\text{-Complete}}$, the optimization problem is $\mathbf{NP\text{-Hard}}$ (at least as hard).
- **Verifier Definition of $\mathbf{NP}$:** $L \in \mathbf{NP}$ iff there exists a deterministic polynomial-time verifier $V(x, y)$ and constant $c$ such that $x \in L \iff \exists y$ with $|y| = O(|x|^c)$ and $V(x, y) = \text{ACCEPT}$. Note: $\mathbf{NP}$ means **Non-deterministic Polynomial**, NEVER "Non-Polynomial" (every problem in $\mathbf{P}$ is also in $\mathbf{NP}$).

```mermaid
flowchart LR
    subgraph World1["If P != NP (Widely Conjectured)"]
        direction TB
        P1["P (e.g., PRIMES, 2-SAT, MST-DEC)"] --> NP1["NP-Intermediate (candidates outside P & NPC)"]
        NP1 --> NPC1["NP-Complete (SAT, 3-SAT, CLIQUE, VC, HC, TSP-DEC)"]
        NPC1 --> NPH1["NP-Hard Outside NP (TSP-Opt, Halting Problem)"]
    end
    subgraph World2["If P = NP (Collapse)"]
        direction TB
        All["P = NP = co-NP = NPC (all nontrivial languages in P become NP-Complete)"] --> NPH2["NP-Hard Outside NP (e.g., Halting Problem stays undecidable)"]
    end
```

**Polynomial-Time Reduction ($Y \le_p X$) & The Direction Trap:**
- $Y \le_p X$ means there exists a polynomial-time computable function $f$ such that for all instances $y$, $y \in Y \iff f(y) \in X$. Read as "$Y$ is **no harder than** $X$."
- **Valid Inferences:**
  - $Y \le_p X$ and $X \in \mathbf{P} \implies Y \in \mathbf{P}$ (tractability flows **leftward / downward**).
  - $Y \le_p X$ and $Y$ is $\mathbf{NP\text{-Hard}} \implies X$ is $\mathbf{NP\text{-Hard}}$ (hardness flows **rightward / upward**).
- **Classic Exam Traps:**
  - Reducing $X \le_p \text{3-SAT}$ for a new problem $X \in \mathbf{NP}$ proves **NOTHING** about $X$'s hardness (every problem in $\mathbf{NP}$ reduces to `3-SAT` by definition!).
  - Proving $X \in \mathbf{P}$ (e.g., Maximum Spanning Tree decision) does **NOT** prove "$X$ is not $\mathbf{NP\text{-Complete}}$"—that claim is formally **unresolved** because if $\mathbf{P} = \mathbf{NP}$, every nontrivial language in $\mathbf{P}$ is $\mathbf{NP\text{-Complete}}$!
  - Finding a polynomial-time algorithm for **any single** $\mathbf{NP\text{-Complete}}$ problem immediately proves $\mathbf{P} = \mathbf{NP}$ (collapsing all of $\mathbf{NP}$ into $\mathbf{P}$).

**Two-Step $\mathbf{NP\text{-Completeness}}$ Proof Template (for Target Decision Problem $X$):**
1. **Step 1 — Membership ($X \in \mathbf{NP}$):** Define a polynomial-size certificate $y$ for any YES-instance $x$, and show a deterministic verifier checks validity in time polynomial in $|x|$.
2. **Step 2 — Hardness ($Y \le_p X$):** Pick a **known** $\mathbf{NP\text{-Complete}}$ problem $Y$, define a polynomial-time transformation $f(y)$ into an instance of $X$, prove $f$ runs in polynomial time, and prove **both directions** of the equivalence: ($y \in Y \implies f(y) \in X$) AND ($f(y) \in X \implies y \in Y$).

**Canonical Reduction Chain & Key Gadgets:**

| Reduction | Core Transformation & Equivalence |
| :--- | :--- |
| **Cook-Levin $\to \text{SAT} \le_p \text{3-SAT}$** | Encode NDTM tableau into CNF (`SAT`); split clauses of length $> 3$ using fresh auxiliary variables (`3-SAT`). Contrast: `2-SAT` $\in \mathbf{P}$ in $O(V + E)$ via SCCs. |
| **$\text{3-SAT} \le_p \text{CLIQUE}$** | $k$ clauses $\to$ $k$ triples of vertices; connect vertices in different triples unless they are complementary literals ($x_i$ vs. $\neg x_i$). Satisfiable $\iff$ $k$-clique exists. |
| **$\text{CLIQUE} \le_p \text{INDEPENDENT-SET}$** | Take complement graph $\overline{G} = (V, \overline{E})$. $G$ has a $k$-clique $\iff \overline{G}$ has a $k$-independent set. |
| **$\text{INDEPENDENT-SET} \le_p \text{VERTEX-COVER}$** | $S \subseteq V$ is an independent set iff $V \setminus S$ is a vertex cover. $G$ has an independent set of size $k \iff G$ has a vertex cover of size $|V| - k$. |
| **$\text{HAMILTONIAN-CYCLE} \le_p \text{TSP-DEC}$** | Complete graph $K_n$ with edge weight $0$ (or $1$) if $(u,v) \in E$ and $1$ (or $2$) otherwise; budget $k = 0$ (or $k = n$). |
| **$\text{3-SAT} \le_p \text{SUBSET-SUM} \le_p \text{PARTITION}$** | Base-10 digit gadgets encode variable assignments and clause satisfaction into integers; `SUBSET-SUM` $(S, t)$ reduces to `PARTITION` by adding padding elements so half-sum forces target $t$. |

**Practical Coping Strategies:** Special-case restrictions (`2-SAT`, Vertex Cover on trees/bipartite graphs via Kőnig's Theorem), pseudo-polynomial DP (weakly $\mathbf{NP\text{-Complete}}$ problems with small numeric bounds), approximation algorithms (Vertex Cover 2-approximation via maximal matching; Metric TSP 1.5-approximation via Christofides), and exact pruning/parameterization (Branch-and-Bound, FPT $O(f(k) \cdot n^c)$).

---

## 3. Paradigm Selection Decision Table

| Problem Signal / Constraint | Recommended Paradigm | Why Alternatives Fail |
| :--- | :--- | :--- |
| Subproblems are disjoint halves; need $O(n \log n)$ or $O(n^{\log_b a})$ | **Divide & Conquer** | DP adds unnecessary table storage when no states overlap. |
| Monotonic feasibility predicate $P(k)$ over huge domain $[0, 10^9]$ | **Binary Search on Answer (D&C)** | Linear scan or DP over $10^9$ causes TLE/MLE. |
| Optimal substructure + overlapping subproblems; state DAG is acyclic | **Dynamic Programming** | Naive recursion blows up exponentially; greedy lacks exchange property. |
| Greedy Choice Property provable via Exchange Argument or Cut Property | **Greedy** | Faster ($O(n \log n)$ / $O(E \log V)$) and lower memory than DP. |
| General graph with negative cycles + simple path, or $k$-Clique/TSP | **Intractable ($\mathbf{NP\text{-Hard}}$)** | No known poly-time exact algorithm; use approximation, FPT, or bitmask DP ($n \le 20$). |

---

## 4. High-Yield Exam Checklist

- [ ] Can I distinguish all 5 asymptotic notations ($O, \Omega, \Theta, o, \omega$) via both quantifier definitions and limits, and explain why $\log_2 n = \Theta(\log_3 n)$ makes $\log_2 n = o(\log_3 n)$ false?
- [ ] Can I evaluate $\sum_{k=0}^{n} c^k$ for $0 < c < 1$, $c = 1$, and $c > 1$, without falling for the trap $\sum_{k=0}^n 1^k = \Theta(c^n)$?
- [ ] For $T(n) = aT(n/b) + c n^d$, can I immediately write node count at level $k$ ($a^k$), subproblem size ($n/b^k$), total inclusive levels ($\log_b n + 1$), level-$k$ work ($a^k c (n/b^k)^d$), and leaf count ($n^{\log_b a}$)?
- [ ] Can I identify when the Master Theorem fails (e.g., $T(n) = 2T(n/2) + n/\log n$, regularity violations, or unequal/subtractive splits) and fall back to a recursion tree or unrolling?
- [ ] Can I prove why `ALGO2` performs $\log_2 n$ multiplications vs. `ALGO1`'s $n - 1$, and why calling `ALGO2(r, n/2) * ALGO2(r, n/2)` degrades back to $\Theta(n)$?
- [ ] Can I trace adjacency list space $\Theta(n + m) = O(n^2)$ and explain why computing $\deg(v)$ in a standard linked-list adjacency list is $\Theta(\deg(v))$, not $O(1)$?
- [ ] Can I construct a valid Huffman tree, compute exact weighted path length $B(T) = \sum f(c) d_T(c)$, identify all tie-breaking Huffman trees, and reject non-Huffman trees that fail Step 1's minimum pair merge?
- [ ] Can I trace Prim's algorithm step-by-step respecting the cut $(S, V \setminus S)$, contrast its key update against Dijkstra's, and explain why unsorted-array Prim ($O(V^2)$) beats binary-heap Prim ($O(V^2 \log V)$) on complete graphs?
- [ ] Can I construct concrete counterexamples proving greedy failure on 0/1 Knapsack, non-canonical Coin Change ($\{1, 3, 4\}, A = 6$), and Activity Selection by earliest start or shortest duration?
- [ ] Can I prove why a DP dependency graph must be a DAG, why DP runtime is $\Theta(f \cdot g)$ (not $\Theta(f + g)$), and why 1D 0/1 Knapsack loops capacity backwards while Unbounded Knapsack loops forwards?
- [ ] Can I write the Partition Problem base cases ($t(1, 0) = \text{TRUE}$, $t(1, j) \iff j = s(a_1)$), recurrence, table cell count $n(B/2 + 1) = \Theta(nB)$, and explain why $\Theta(nB)$ is pseudo-polynomial rather than polynomial?
- [ ] Can I execute the 2-step $\mathbf{NP\text{-Completeness}}$ proof ($X \in \mathbf{NP}$ and $Y \le_p X$) without reversing the reduction direction, and explain why "Maximum Spanning Tree $\in \mathbf{P}$" does NOT prove it is not $\mathbf{NP\text{-Complete}}$?
- [ ] Can I trace the exact parameter transformations in $\text{3-SAT} \le_p \text{CLIQUE} \le_p \text{INDEPENDENT-SET} \le_p \text{VERTEX-COVER}$ (where $|V_{\text{VC}}| = |V| - k$) and $\text{HAMILTONIAN-CYCLE} \le_p \text{TSP-DEC}$?

---

## 5. Comprehensive Practice Exam

1. Consider the recurrence $T(n) = 3T(n/2) + n \log_2 n$ with $T(1) = 1$, and a Divide-and-Conquer exponentiation routine `POW(r, n)` that mistakenly evaluates `return POW(r, n/2) * POW(r, n/2)` instead of caching `x = POW(r, n/2)`. Which statement accurately gives the tight asymptotic bounds of BOTH $T(n)$ and `POW(r, n)`?
    - **A)** $T(n) = \Theta(n \log^2 n)$ and `POW` runs in $\Theta(\log n)$
    - **B)** $T(n) = \Theta(n^{\log_2 3})$ and `POW` runs in $\Theta(n)$
    - **C)** $T(n) = \Theta(n^{\log_2 3} \log n)$ and `POW` runs in $\Theta(n \log n)$
    - **D)** $T(n) = \Theta(n \log n)$ and `POW` runs in $\Theta(n)$

2. [MSQ] Which of the following statements about algorithm paradigms and complexity classes are unconditionally TRUE (without assuming $\mathbf{P} \neq \mathbf{NP}$)? (Select all that apply)
    - **A)** If $Y \le_p X$ and $X \in \mathbf{P}$, then $Y \in \mathbf{P}$
    - **B)** Every $\mathbf{NP\text{-Complete}}$ problem is also $\mathbf{NP\text{-Hard}}$
    - **C)** Because Minimum Spanning Tree decision is in $\mathbf{P}$, it is unconditionally proven NOT to be $\mathbf{NP\text{-Complete}}$
    - **D)** The $\Theta(nW)$ Dynamic Programming algorithm for 0/1 Knapsack runs in pseudo-polynomial time because $W$ is exponential in its binary encoding length $\lceil \log_2 W \rceil$

3. [INPUT] A connected weighted graph has $5$ symbols for Huffman coding with frequencies $A: 4$, $B: 5$, $C: 7$, $D: 10$, and $E: 14$. What is the minimum total weighted bit count $B(T) = \sum f(c) \cdot d_T(c)$ of an optimal Huffman encoding? (Enter an integer only.)

4. [BLANK] Complete the following cross-module invariance table by filling in the exact canonical values (`T` or `F` for truth values, or exact integer expressions):

| Property / Query | Answer |
| :--- | :--- |
| In a DP dependency DAG where edge $(u, v)$ means $v$ depends on $u$, base cases have in-degree equal to | {{1}} |
| For an undirected graph with $|V| = 15$ vertices and maximum independent set size $6$, the minimum vertex cover size is | {{2}} |
| True (`T`) or False (`F`): For $f(n) = \log_2 n$ and $g(n) = \log_5 n$, the relation $f(n) = o(g(n))$ holds | {{3}} |
| True (`T`) or False (`F`): Calling `dp[w] = max(dp[w], dp[w - w_i] + v_i)` with $w$ looping **forwards** from $w_i$ to $W$ solves 0/1 Knapsack | {{4}} |

5. Suppose an undirected graph $G = (V, E)$ has $|V| = n$ vertices and $|E| = \Theta(n^2)$ edges (a dense complete graph), and you need to compute its Minimum Spanning Tree and also decide whether $G$ contains a vertex cover of size at most $k$. Which pairing of algorithmic complexity facts is correct?
    - **A)** Binary-heap Prim's takes $O(n^2)$ time (beating array Prim's), and Vertex Cover decision is in $\mathbf{P}$ via Kruskal's Cut Property
    - **B)** Unsorted-array Prim's takes $\Theta(n^2)$ time (beating binary-heap Prim's $O(n^2 \log n)$), while general Vertex Cover decision is $\mathbf{NP\text{-Complete}}$ and admits a polynomial-time $2$-approximation via maximal matching
    - **C)** Kruskal's algorithm takes $\Theta(n)$ time on complete graphs, and Vertex Cover reduces from `2-SAT` to prove $\mathbf{NP\text{-Hardness}}$
    - **D)** Prim's algorithm fails whenever edge weights are negative, and Vertex Cover is outside $\mathbf{NP}$ because certificates have exponential size

### Answer Key & Explanations

1. **B)** For $T(n) = 3T(n/2) + n \log_2 n$, we have $a = 3, b = 2$, so $n^{\log_2 3} \approx n^{1.585}$. Since $f(n) = n \log_2 n = O(n^{1.585 - \epsilon})$ (e.g., $\epsilon = 0.5$), Master Theorem Case 1 applies and leaves dominate: $T(n) = \Theta(n^{\log_2 3})$. For `POW`, calling `POW(r, n/2)` twice yields $M(n) = 2M(n/2) + 1$, where $n^{\log_2 2} = n$ dominates $1$ by Case 1, giving $\Theta(n)$. A misapplies Case 2 and forgets the doubled call; C erroneously adds a $\log n$ factor to Case 1; D misidentifies Case 3.
2. **A, B, D)** A holds because composing a poly-time reduction $f$ with a poly-time decider for $X$ yields a poly-time decider for $Y$. B holds by definition ($\mathbf{NPC} = \mathbf{NP} \cap \mathbf{NP\text{-Hard}}$). D holds because binary input length for $W$ is $b = \lceil \log_2 W \rceil$, making $W = \Theta(2^b)$ exponential in $b$. C is false because if $\mathbf{P} = \mathbf{NP}$ (which remains open), every nontrivial language in $\mathbf{P}$ is $\mathbf{NP\text{-Complete}}$.
3. **[89; 89 bits]** Step-by-step Huffman merges on $\{4, 5, 7, 10, 14\}$: (1) merge $4 + 5 = 9$ leaving $\{7, 9, 10, 14\}$; (2) merge $7 + 9 = 16$ leaving $\{10, 14, 16\}$; (3) merge $10 + 14 = 24$ leaving $\{16, 24\}$; (4) merge $16 + 24 = 40$. The root ($40$) splits into left child $16$ ($7$ at depth $2$, and $9$ splitting into $4, 5$ at depth $3$) and right child $24$ ($10, 14$ at depth $2$). Verifying via both formulas: leaf-depth sum $B(T) = 4(3) + 5(3) + 7(2) + 10(2) + 14(2) = 12 + 15 + 14 + 20 + 28 = 89$, matching the internal-node weight sum $9 + 16 + 24 + 40 = 89$.
4. **[1: 0/zero; 2: 9; 3: F/false; 4: F/false]** (1) Base cases depend on no smaller subproblems, so they have in-degree $0$. (2) By the complement theorem, minimum vertex cover size is $|V| - \alpha(G) = 15 - 6 = 9$. (3) $\log_2 n = (\log_2 5)\log_5 n = \Theta(\log_5 n)$, so the limit ratio is $\log_2 5 \neq 0$ and little-$o$ is False. (4) Iterating $w$ forwards allows item $i$ to be reused multiple times, solving Unbounded Knapsack rather than 0/1 Knapsack (which requires backward iteration).
5. **B)** On a dense graph with $|E| = \Theta(n^2)$, unsorted-array Prim performs $n$ extractions in $O(n^2)$ and $O(n^2)$ `DECREASE-KEY` updates in $O(1)$ each, totaling $\Theta(n^2)$, whereas a binary heap incurs $O(E \log V) = O(n^2 \log n)$. General Vertex Cover is $\mathbf{NP\text{-Complete}}$, and picking both endpoints of every edge in a maximal matching yields an $O(V + E)$ $2$-approximation. A swaps heap vs. array costs and falsely puts Vertex Cover in $\mathbf{P}$; C misstates Kruskal's cost ($O(n^2 \log n)$) and `2-SAT` is in $\mathbf{P}$; D is false because Prim's handles negative weights and Vertex Cover certificates have size $\le |V|$.

## References & Navigation

- **Previous Topic:** [[[REV] CCDSALG Comprehensive Finals Reviewer]], [[[REV] CCDSTRU Comprehensive Finals Reviewer]]
- **Next Topic:** None
- **CSALGCM Core Modules:** [[Problems, Problem Types, and Algorithms]], [[Complexity Analysis]], [[Computational Thinking in Problem Solving]], [[Divide and Conquer Introduction]], [[Dynamic Programming Introduction]], [[Greedy Algorithms Introduction]], [[Intractability and NP-Completeness]]
- **CSALGCM Assessments & Practice:** [[[QZ] CSALGCM Comprehensive Finals Mock Exam]], [[[QZ] Evaluation of Algorithms]], [[[QZ] Recurrence Relations]], [[[QZ] Master Theorem]], [[[QZ] Divide and Conquer]], [[[QZ] Dynamic Programming Basics]], [[[QZ] Dynamic Programming Problem 1]], [[[QZ] Huffman Encoding]], [[[QZ] Minimum Spanning Tree]]
- **CSALGCM Competitive Programming Problem Sets:** [[[PS] Fool Arcana]], [[[PS] Magician Arcana]], [[[PS] Priestess Arcana]], [[[PS] Empress Arcana]], [[[PS] Emperor Arcana]], [[[PS] Hierophant Arcana]], [[[PS] Lovers Arcana]], [[[PS] Justice Arcana]], [[[PS] Chariot Arcana]], [[[PS] Hermit Arcana]]
- **Cross-Curricular Connections:** [[Asymptotic Bounds]], [[Graphs]], [[Graphs Traversals]], [[MST]], [[[REV] CSINTSY Comprehensive Finals Reviewer]]
