---
id: csalgcm_comprehensive_finals_mock_exam
type: note
course: CSALGCM
topic: "CSALGCM Comprehensive Finals Mock Exam"
status: completed
---

> [!info] Document Metadata
> - **Course:** `=this.course`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSALGCM]] #[[Algorithms]] #[[Complexity Theory]] #[[Quiz]] #[[Finals]]

---

# [QZ] CSALGCM Comprehensive Finals Mock Exam

## Overview

This departmental-rigor **100-item comprehensive mock exam** covers the entire **CSALGCM (Algorithms and Complexity)** syllabus from Module 1 through Module 5. It combines all four interactive assessment formats supported by Project Engram—single-choice MCQs, multi-select (`[MSQ]`), exact numerical/trace computations (`[INPUT]`), and structured fill-in-the-blanks (`[BLANK]`)—with step-by-step mathematical derivations and distractor rationales for every item.

### Exam Blueprint & Coverage Matrix

| Part | Items | Core Syllabus Modules & Exam Focus | MCQ | MSQ | INPUT | BLANK |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Part I** | 1–25 | Computational Problems, RAM Model, Asymptotics, Series, Recurrences & Master Theorem | 12 | 5 | 5 | 3 |
| **Part II** | 26–50 | Divide & Conquer (Exponentiation, Merge/Quick Sort, Karatsuba, Strassen, Closest Pair) & Greedy (Activity Selection, Knapsack, Huffman, Prim/Kruskal MST) | 12 | 5 | 5 | 3 |
| **Part III** | 51–75 | Dynamic Programming (DAGs, Memoization vs. Tabulation, Rolling Arrays, Partition, 0/1 & Unbounded Knapsack, Coin Change, LCS, Edit Distance, MCM, LIS, Bitmask DP, Pseudo-Polynomial Time) | 12 | 5 | 5 | 3 |
| **Part IV** | 76–100 | Intractability ($\mathbf{P}$, $\mathbf{NP}$, $\mathbf{co\text{-}NP}$, $\mathbf{NPC}$, $\mathbf{NP\text{-Hard}}$, Reductions, Gadgets, Approximation) & Cross-Paradigm Synthesis | 12 | 5 | 5 | 3 |
| **Total** | **1–100** | **Full Cover-to-Cover CSALGCM Finals Scope** | **48** | **20** | **20** | **12** |

## Multiple Choice Questions

1. Given a Directed Acyclic Graph $G = (V, E)$ and two vertices $s, t \in V$, an algorithm must output the exact number of distinct directed paths from $s$ to $t$. How is this computational problem classified?
    - **A)** Decision problem
    - **B)** Counting problem
    - **C)** Optimization problem
    - **D)** Search problem

2. Why is the Random-Access Machine (RAM) model used as the standard baseline for analyzing the running time of sequential algorithms?
    - **A)** It models massively parallel GPU cores executing $O(n)$ instructions per clock cycle
    - **B)** It enforces sequential tape-head traversal where accessing index $k$ takes $\Theta(k)$ steps
    - **C)** It eliminates space complexity by assuming all auxiliary arrays consume $O(1)$ bits
    - **D)** It assumes sequential execution of primitive arithmetic, control, and direct memory-access operations in $O(1)$ time each

3. An Online Judge problem specifies an input size constraint of $N \le 2 \times 10^5$ with a $1.0$-second time limit ($\approx 10^8$ basic operations per second). Which worst-case time complexity is expected to achieve an Accepted (AC) verdict without triggering Time Limit Exceeded (TLE)?
    - **A)** $O(N \log N)$
    - **B)** $O(N^2)$
    - **C)** $O(N^2 \log N)$
    - **D)** $O(2^N)$

4. Consider a standard linked-list adjacency list $A$ (without cached list lengths) representing a simple undirected graph $G = (V, E)$ with $n = |V|$ vertices and $m = |E|$ edges. Which statement about $A$ is TRUE?
    - **A)** Its space complexity is strictly $\Theta(n^2)$ even when $m = n - 1$
    - **B)** Testing whether edge $(u, v)$ exists takes $O(1)$ worst-case time
    - **C)** Computing the degree $\deg(v)$ of vertex $v$ requires $\Theta(\deg(v))$ traversal time, not $O(1)$
    - **D)** Its space complexity $\Theta(n + m)$ cannot be bounded by $O(n^2)$

5. Let $f(n) = 5n^2 \log_2 n + 10^9 n^2$ and $g(n) = n^2 \log_3 n$. Using the limit definition of asymptotic notation, which relationship holds?
    - **A)** $f(n) = \Theta(g(n))$
    - **B)** $f(n) = o(g(n))$
    - **C)** $f(n) = \omega(g(n))$
    - **D)** $f(n) = O(n^2)$

6. Which sequence orders the five functions from strictly slowest-growing to strictly fastest-growing as $n \to \infty$?
    - **A)** $n^{0.5},\; (\log_2 n)^3,\; n \log_2 n,\; 1.5^n,\; n!$
    - **B)** $(\log_2 n)^3,\; n^{0.5},\; n \log_2 n,\; 1.5^n,\; n!$
    - **C)** $(\log_2 n)^3,\; n^{0.5},\; n \log_2 n,\; n!,\; 1.5^n$
    - **D)** $(\log_2 n)^3,\; n \log_2 n,\; n^{0.5},\; 1.5^n,\; n!$

7. What is the tight worst-case time complexity of the following C loop?

```c
long long count = 0;
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j *= 2) {
        count++;
    }
}
```
    - **A)** $\Theta(n)$
    - **B)** $\Theta(\log^2 n)$
    - **C)** $\Theta(n^2)$
    - **D)** $\Theta(n \log n)$

8. Consider the finite geometric sum $h(n) = \sum_{k=0}^{n} \left(\frac{3}{4}\right)^k$. Which tight asymptotic bound correctly characterizes $h(n)$?
    - **A)** $\Theta(n)$
    - **B)** $\Theta\!\left((3/4)^n\right)$
    - **C)** $\Theta(1)$
    - **D)** $\Theta(\log n)$

9. Using the Master Theorem, what is the tight asymptotic bound of $T(n) = 9T(n/3) + n \log^4 n$?
    - **A)** $\Theta(n^2)$
    - **B)** $\Theta(n^2 \log^5 n)$
    - **C)** $\Theta(n \log^5 n)$
    - **D)** $\Theta(n^3)$

10. Using the Master Theorem, what is the tight asymptotic bound of $T(n) = 8T(n/2) + n^3 \log^2 n$?
    - **A)** $\Theta(n^3 \log^2 n)$
    - **B)** $\Theta(n^3 \log^3 n)$
    - **C)** $\Theta(n^3)$
    - **D)** $\Theta(n^3 \log n)$

11. Why does the standard Master Theorem NOT apply to the recurrence $T(n) = 4T(n/2) + \frac{n^2}{\log_2 n}$?
    - **A)** Because $a = 4$ and $b = 2$ violate the constraint $a \ge 1, b > 1$
    - **B)** Because $f(n) = n^2 / \log_2 n$ grows strictly faster than $n^{\log_2 4} = n^2$
    - **C)** Because the regularity condition fails for $a = 4, b = 2$
    - **D)** Because $f(n)$ is smaller than $n^{\log_2 4} = n^2$ only by a logarithmic factor rather than a polynomial factor $n^\epsilon$ (and $k = -1 < 0$ violates Case 2)

12. A student attempts to prove $T(n) = 2T(\lfloor n/2 \rfloor) + 1 = O(n)$ by induction using the hypothesis $T(k) \le ck$, obtaining $T(n) \le 2c\lfloor n/2 \rfloor + 1 \le cn + 1$. Why does this step fail, and how is it fixed in the Substitution Method?
    - **A)** The step is already valid because $+1$ is a lower-order term that can be dropped inside an inductive inequality
    - **B)** It fails because the true bound is $\Theta(n \log n)$, so the guess must be raised to $T(k) \le ck \log k$
    - **C)** It fails because $cn + 1 \not\le cn$; strengthen the inductive hypothesis to $T(k) \le ck - d$ (with constant $d \ge 1$) so $2(c(n/2) - d) + 1 = cn - 2d + 1 \le cn - d$
    - **D)** It fails because floors cannot appear in substitution proofs; replace $\lfloor n/2 \rfloor$ with $n - 1$

13. [MSQ] Let $f(n) = \log_5 n$ and $g(n) = \log_7 n$. Which asymptotic statements are TRUE? (Select all that apply)
    - **A)** $f(n) = O(g(n))$
    - **B)** $f(n) = \Theta(g(n))$
    - **C)** $f(n) = o(g(n))$
    - **D)** $g(n) = \Omega(f(n))$

14. [MSQ] Which general asymptotic properties are ALWAYS TRUE for positive functions $f, g, h$? (Select all that apply)
    - **A)** If $f = O(h)$ and $g = O(h)$, then $f + g = O(h)$
    - **B)** $2^{2n} = O(2^n)$
    - **C)** $f = o(g)$ if and only if $g = \omega(f)$
    - **D)** If $f = \Theta(g)$, then both $f = O(g)$ and $f = \Omega(g)$ hold

15. [MSQ] Consider the recurrence $T(n) = 5T(n/2) + n^2$ with $T(1) = 1$. Which asymptotic bounds are TRUE? (Select all that apply)
    - **A)** $T(n) = \Theta(n^2)$
    - **B)** $T(n) = o(n^3)$
    - **C)** $T(n) = \omega(n^2)$
    - **D)** $T(n) = \Omega(n^3)$

16. [MSQ] In the recursion tree for $T(n) = aT(n/b) + c n^d$ with $T(1) = O(1)$ (assuming $n$ is a power of $b$), which formulas are TRUE? (Select all that apply)
    - **A)** Level $k$ contains exactly $a^k$ subproblem nodes
    - **B)** Each subproblem at Level $k$ has input size $n / b^k$
    - **C)** The leaf level contains $n^{\log_b a}$ leaves
    - **D)** The total number of inclusive tree levels is $\log_a n$

17. [MSQ] For which of the following recurrences does the standard Master Theorem NOT apply? (Select all that apply)
    - **A)** $T(n) = 3T(n - 1) + n$
    - **B)** $T(n) = 7T(n/2) + n^2$
    - **C)** $T(n) = 2T(n/4) + n$
    - **D)** $T(n) = 2T(n/2) + \frac{n}{\log_2 n}$

18. [INPUT] Consider the recursion tree of $T(n) = 5T(n/3) + 2n$ with base case $T(1) = 1$ and input size $n = 243$. Counting Level $0$ through the leaf level inclusively, how many total levels does the tree have? (Enter an integer only.)

19. [INPUT] For the recursion tree of $T(n) = 3T(n/2) + 4n$ with $n = 32$, each node of size $m$ performs exactly $4m$ non-recursive work. What is the exact total non-recursive work summed across all nodes at Level $k = 3$? (Enter an integer only.)

20. [INPUT] Given the recurrence $T(1) = 3$ and $T(n) = 2T(n - 1) + 3$ for $n > 1$, compute the exact value of $T(6)$. (Enter an integer only.)

21. [INPUT] For $T(n) = 16T(n/4) + n^2$, what is the exact exponent $p$ in the leaf-count expression $n^{\log_b a} = n^p$? (Enter an integer only.)

22. [INPUT] For $T(n) = 27T(n/3) + n^2 \log_2 n$, the tight asymptotic bound has the form $\Theta(n^p)$. What is the exact integer value of $p$? (Enter an integer only.)

23. [BLANK] Evaluate $g(n) = 1 + c + c^2 + \dots + c^n$ for each value of $c$ below (enter `T` for True or `F` for False):

| Statement | Truth Value |
| :--- | :--- |
| When $c = 1$, $g(n) = \Theta(c^n)$ | {{1}} |
| When $c = 1$, $g(n) = \Theta(n)$ | {{2}} |
| When $c = 0.5$, $g(n) = \Theta(1)$ | {{3}} |
| When $c = 3$, $g(n) = \Theta(3^n)$ | {{4}} |

24. [BLANK] Fill in the three exact canonical Master Theorem terms for $T(n) = aT(n/b) + f(n)$:

When $f(n) = \Theta(n^d)$ and geometric ratio $a / b^d > 1$, total runtime is dominated by the {{1}} of the recursion tree. When $a / b^d < 1$ and the extra Case 3 {{2}} condition $a f(n/b) \le c f(n)$ holds for some $c < 1$, total runtime is dominated by the {{3}} of the recursion tree.

25. [BLANK] Given $T(n) = 4T(n/2) + n^3$ for $n > 1$ with $T(1) = 1$, classify each asymptotic statement as `T` (True) or `F` (False):

| Statement | Truth Value |
| :--- | :--- |
| $T(n) = O(n^4)$ | {{1}} |
| $T(n) = \Theta(n^3 \log n)$ | {{2}} |
| $T(n) = \Omega(n^2)$ | {{3}} |
| $T(n) = o(n^3)$ | {{4}} |

26. Consider the recursive exponentiation routine `POW(r, n)` for power-of-two $n > 1$ written with a bug: instead of saving `x = POW(r, n/2)` and returning `x * x`, it executes `return POW(r, n/2) * POW(r, n/2)`. What is the tight asymptotic multiplication count $M(n)$ of this buggy version?
    - **A)** $\Theta(n)$
    - **B)** $\Theta(\log n)$
    - **C)** $\Theta(n \log n)$
    - **D)** $\Theta(2^n)$

27. When augmenting Merge Sort to count inversions ($i < j$ with $A[i] > A[j]$) in $\Theta(n \log n)$ time, suppose sorted left half $L[\text{left} \dots \text{mid}]$ and sorted right half $R[\text{mid}+1 \dots \text{right}]$ are being merged at pointers $i$ and $j$. When $R[j] < L[i]$, how many cross-half inversions are immediately added?
    - **A)** $1$
    - **B)** $\text{mid} - i + 1$
    - **C)** $\text{right} - j + 1$
    - **D)** $j - i$

28. Which statement accurately contrasts the partition behavior of Quick Sort under a constant $90\%\text{–}10\%$ split versus a maximally unbalanced $(n - 1, 0)$ split?
    - **A)** Both the $90\%\text{–}10\%$ split and the $(n - 1, 0)$ split degrade to $\Theta(n^2)$
    - **B)** A $90\%\text{–}10\%$ split runs in $\Theta(n)$ while $(n - 1, 0)$ runs in $\Theta(n \log n)$
    - **C)** A constant $90\%\text{–}10\%$ split still yields $\Theta(n \log n)$ via a recursion tree of height $\log_{10/9} n$, whereas repeated $(n - 1, 0)$ splits yield $T(n) = T(n - 1) + \Theta(n) = \Theta(n^2)$
    - **D)** Quick Sort achieves $\Theta(n \log n)$ only when every split is an exact $50\%\text{–}50\%$ median split

29. Strassen's matrix multiplication replaces $8$ recursive $(n/2) \times (n/2)$ block multiplications with $7$ block multiplications and $18$ block additions/subtractions. What recurrence and tight bound does this produce?
    - **A)** $T(n) = 7T(n/2) + \Theta(n) = \Theta(n^{\log_2 7})$
    - **B)** $T(n) = 7T(n/2) + \Theta(n^3) = \Theta(n^3)$
    - **C)** $T(n) = 8T(n/2) + \Theta(n^2) = \Theta(n^3)$
    - **D)** $T(n) = 7T(n/2) + \Theta(n^2) = \Theta(n^{\log_2 7}) \approx \Theta(n^{2.807})$

30. In the $\Theta(n \log n)$ 2D Closest Pair of Points algorithm, why does each point $p_i$ in the $y$-sorted vertical strip $S_y$ (width $2\delta$) need to be compared against at most the next $7$ points?
    - **A)** Any candidate within distance $\delta$ lies in a $\delta \times 2\delta$ rectangle partitioned into eight $(\delta/2) \times (\delta/2)$ squares (diagonal $\delta/\sqrt{2} < \delta$), each holding at most $1$ point
    - **B)** The dividing line contains at most $8$ points across the entire input plane
    - **C)** Re-sorting $S_y$ by $y$-coordinate inside every recursive call restricts the strip to $7$ total points
    - **D)** Euclidean distance satisfies the triangle inequality only for up to $7$ neighbors

31. An optimization problem asks for the minimum integer capacity $X \in [1, 10^9]$ such that a feasibility check `canDistribute(X)` (running in $O(N)$ time) returns `true`, and `canDistribute(X)` is monotonically non-decreasing (`false, ..., false, true, ..., true`). What is the optimal algorithm and time complexity?
    - **A)** Linear scan over $X$ in $O(N \cdot 10^9)$ time
    - **B)** Binary Search on Answer over $[1, 10^9]$ in $O(N \log(10^9))$ time
    - **C)** 2D Dynamic Programming over $(N, X)$ in $O(N \cdot 10^9)$ time
    - **D)** Greedy Kruskal's algorithm in $O(N \log N)$ time

32. Why does the greedy heuristic "select the available activity with the **shortest duration** $(f_i - s_i)$ first" FAIL to solve the Activity Selection Problem optimally?
    - **A)** Sorting activities by duration takes $\Theta(n^2)$ time
    - **B)** Shortest-duration selection fails because intervals cannot share an endpoint
    - **C)** On intervals $[0, 6]$, $[5, 8]$, and $[7, 13]$, picking the shortest interval $[5, 8]$ (length $3$) blocks both $[0, 6]$ and $[7, 13]$, yielding $1$ activity instead of the optimal $2$
    - **D)** Shortest-duration selection violates the prefix-free property

33. Consider a knapsack of capacity $W = 50$ with three items: Item 1 $(w=10, v=60)$, Item 2 $(w=20, v=100)$, and Item 3 $(w=30, v=120)$. What values do Greedy-by-ratio ($v_i/w_i$) on **0/1 Knapsack**, optimal **0/1 Knapsack**, and optimal **Fractional Knapsack** achieve, respectively?
    - **A)** $220$, $220$, $240$
    - **B)** $160$, $180$, $220$
    - **C)** $180$, $220$, $240$
    - **D)** $160$, $220$, $240$

34. A variable-length binary code over $\{a, b, c, d\}$ assigns $C(a) = 0$, $C(b) = 01$, $C(c) = 10$, and $C(d) = 11$. Why is this code invalid as a Huffman prefix code?
    - **A)** $C(a) = 0$ is a prefix of $C(b) = 01$, causing ambiguous decoding (e.g., `010` decodes as both `ac` and `ba`)
    - **B)** Every symbol must have length $\lceil \log_2 4 \rceil = 2$ in a Huffman code
    - **C)** Encoding a string of length $L$ with $C$ takes $\Theta(L^2)$ time
    - **D)** No binary tree can store four distinct bitstrings

35. Consider symbol probabilities $p(a) = 6/15$, $p(b) = 3/15$, $p(c) = 3/15$, $p(d) = 2/15$, and $p(e) = 1/15$. Why can a binary tree that pairs $e$ and $b$ as siblings NEVER be produced by Huffman's algorithm?
    - **A)** Because $p(b) = 3/15$ is equal to $p(c) = 3/15$
    - **B)** Because $e\,(1/15)$ and $d\,(2/15)$ are the unique two strictly smallest probabilities in Step 1, so Huffman's algorithm must merge $(e, d)$ first
    - **C)** Because $a\,(6/15)$ must always sit at depth $2$
    - **D)** Because Huffman trees are unique whenever all denominators equal $15$

36. For a complete weighted undirected graph $K_n$ with $|V| = n$ vertices and $|E| = \binom{n}{2} = \Theta(n^2)$ edges, which MST implementation achieves the asymptotically fastest running time?
    - **A)** Kruskal's algorithm with Union-Find in $\Theta(n^2 \log n)$
    - **B)** Prim's algorithm with a binary min-heap in $\Theta(n^2 \log n)$
    - **C)** Prim's algorithm using an unsorted array for `key[]` in $\Theta(n^2)$
    - **D)** BFS traversal from an arbitrary root in $\Theta(n)$

37. How do Prim's MST algorithm and Dijkstra's single-source shortest-path algorithm differ in their priority-queue key update and behavior on graphs with negative edge weights (and no negative cycles)?
    - **A)** Prim's updates `d[u] + w(u, v) < d[v]` and fails on negative edges; Dijkstra's updates `w(u, v) < key[v]` and handles negative edges
    - **B)** Both algorithms fail whenever any edge weight is negative
    - **C)** Both algorithms compute identical trees on every weighted graph
    - **D)** Prim's updates `w(u, v) < key[v]` (lightest crossing edge) and remains exact with negative edges, whereas Dijkstra's updates `d[u] + w(u, v) < d[v]` (cumulative path cost) and can fail with negative edges

38. [MSQ] Let $T_1(n) = \Theta(n)$ be the runtime of iterative exponentiation `ALGO1(r, n)` and $T_2(n) = \Theta(\log n)$ be the runtime of divide-and-conquer `ALGO2(r, n)`. Which asymptotic relations hold? (Select all that apply)
    - **A)** $T_2 = o(T_1)$
    - **B)** $T_1 = \omega(T_2)$
    - **C)** $T_2 = \Theta(T_1)$
    - **D)** $T_2 = O(T_1)$

39. [MSQ] Which of the following Divide and Conquer algorithms guarantee a worst-case time complexity of $\Theta(n \log n)$? (Select all that apply)
    - **A)** Merge Sort
    - **B)** Deterministic Quick Sort using the last element as pivot
    - **C)** 2D Closest Pair of Points maintaining a presorted $P_y$ array
    - **D)** Karatsuba $n$-digit integer multiplication

40. [MSQ] Which structural properties ALWAYS hold for every binary Huffman tree constructed for an alphabet $\Sigma$ with $|\Sigma| = n \ge 2$? (Select all that apply)
    - **A)** It is always a complete binary tree
    - **B)** It is a full binary tree (every internal node has exactly $2$ children)
    - **C)** It has exactly $n$ leaves and $n - 1$ internal nodes
    - **D)** Its height is always strictly equal to $n$

41. [MSQ] Which statements about Minimum Spanning Trees (MSTs) of a connected, weighted, undirected graph $G = (V, E)$ are ALWAYS TRUE? (Select all that apply)
    - **A)** Cut Property: the strictly lightest edge crossing any nontrivial cut $(S, V \setminus S)$ belongs to every MST
    - **B)** An MST always contains the shortest path between every pair of vertices $u, v \in V$
    - **C)** Cycle Property: the strictly heaviest edge on any cycle $C$ belongs to no MST
    - **D)** If all edge weights in $G$ are distinct, then $G$ has a unique MST

42. [MSQ] For which of the following optimization problems does a standard greedy algorithm PROVABLY guarantee a globally optimal solution on all valid instances? (Select all that apply)
    - **A)** Fractional Knapsack (sorting by descending $v_i / w_i$)
    - **B)** 0/1 Knapsack (sorting by descending $v_i / w_i$)
    - **C)** Minimum Coin Change on arbitrary positive integer coin sets (selecting largest coin $\le$ remainder)
    - **D)** Optimal Prefix-Free Binary Coding via Huffman's algorithm (merging two lowest-frequency trees)

43. [INPUT] How many fewer multiplications does divide-and-conquer `ALGO2(r, 128)` perform compared to iterative `ALGO1(r, 128)`? (Enter an integer only.)

44. [INPUT] Count the exact number of inversions ($i < j$ with $A[i] > A[j]$) in the array $A = [7, 3, 8, 2, 5]$. (Enter an integer only.)

45. [INPUT] What is the minimum number of bits per symbol required by a fixed-length binary code for an alphabet containing $45$ distinct characters? (Enter an integer only.)

46. [INPUT] Six symbols have frequencies $3, 6, 8, 12, 16, 20$. Compute the exact minimum total weighted bit length $B(T) = \sum f(c) \cdot d_T(c)$ of an optimal binary Huffman code for these symbols. (Enter an integer only.)

47. [INPUT] Consider the connected undirected graph $G$ on vertices $\{A, B, C, D, E, F\}$ with weighted edges: $(A, B) = 4$, $(A, C) = 2$, $(B, C) = 5$, $(B, D) = 10$, $(C, D) = 3$, $(C, E) = 8$, $(D, E) = 1$, $(D, F) = 7$, and $(E, F) = 6$. What is the exact total weight of its Minimum Spanning Tree? (Enter an integer only.)

48. [BLANK] Fill in the exact canonical greedy algorithm terminology below:

A variable-length binary code in which no codeword is a prefix of any other codeword is called a {{1}} code. The theorem guaranteeing that the minimum-weight edge crossing any cut $(S, V \setminus S)$ is safe for an MST is the {{2}}. Proving greedy optimality by iteratively swapping elements of an arbitrary optimal solution $O$ into greedy solution $G$ without worsening cost is called an {{3}}.

49. [BLANK] Determine whether each greedy strategy guarantees a globally optimal solution on ALL valid inputs (enter `T` for True or `F` for False):

| Problem & Greedy Rule | Always Optimal? |
| :--- | :--- |
| Activity Selection sorted by earliest finish time | {{1}} |
| Activity Selection sorted by earliest start time | {{2}} |
| Fractional Knapsack sorted by descending $v_i / w_i$ | {{3}} |
| Minimum Coin Change (largest coin first) on $\{1, 3, 4\}$ | {{4}} |

50. [BLANK] Trace Prim's MST algorithm starting from vertex $A$ on the graph from Question 47: $(A, B) = 4$, $(A, C) = 2$, $(B, C) = 5$, $(B, D) = 10$, $(C, D) = 3$, $(C, E) = 8$, $(D, E) = 1$, $(D, F) = 7$, $(E, F) = 6$. Enter the exact **integer edge weight** selected at each of the first four iterations:

| Prim Iteration | Selected Edge Weight |
| :--- | :--- |
| Step 1 | {{1}} |
| Step 2 | {{2}} |
| Step 3 | {{3}} |
| Step 4 | {{4}} |

51. Why does the Longest Simple Path problem on a general directed graph with cycles FAIL the optimal substructure requirement needed for standard polynomial-time Dynamic Programming?
    - **A)** Combining independently optimal simple subpaths $u \leadsto w$ and $w \leadsto v$ can share intermediate vertices, creating a cycle and violating simplicity
    - **B)** Graphs with cycles cannot be represented using adjacency lists or matrices
    - **C)** Longest simple path subproblems never overlap in any directed graph
    - **D)** Standard DFS already computes the longest simple path in $O(V + E)$ time

52. In a Dynamic Programming state-dependency DAG $G = (V, E)$ where a directed edge $(u, v)$ indicates that computing state $v$ depends directly on state $u$, which vertices represent the base cases and in what order does bottom-up tabulation evaluate the table?
    - **A)** Base cases have out-degree $0$; tabulation evaluates in reverse topological order
    - **B)** Base cases have in-degree $0$; tabulation evaluates states along a valid topological sort of $G$
    - **C)** Base cases have maximum in-degree; tabulation evaluates in BFS depth order only
    - **D)** Base cases lie on a directed cycle; tabulation breaks ties arbitrarily

53. What is the key operational trade-off between Top-Down Memoization and Bottom-Up Tabulation on a deep sequential DP recurrence with $n = 10^6$ states?
    - **A)** Top-down memoization cannot reuse overlapping subproblem solutions
    - **B)** Bottom-up tabulation does not require optimal substructure
    - **C)** Top-down memoization lazily evaluates only reachable states but risks call-stack overflow and resists rolling-array space compression, whereas bottom-up tabulation avoids recursion overhead and supports rolling arrays
    - **D)** Top-down memoization always has strictly worse asymptotic time complexity than bottom-up tabulation

54. In a 1D space-optimized Knapsack routine using a single array `dp[0..W]`, what happens when the inner capacity loop iterates **forwards** (`for w = w_i to W`) instead of **backwards** (`for w = W down to w_i`)?
    - **A)** It triggers an out-of-bounds array index error at `w = W`
    - **B)** It still solves 0/1 Knapsack, just with worse CPU cache locality
    - **C)** It solves Fractional Knapsack by allowing decimal weights
    - **D)** Because `dp[w - w_i]` has already been updated in iteration $i$, item $i$ can be selected multiple times, solving **Unbounded Knapsack** instead of 0/1 Knapsack

55. When counting the number of ways to make change for target $A$ using unlimited coins from $C = \{c_1, \dots, c_k\}$, how does placing the coin loop on the **outside** (`for c in C: for a = c..A: dp[a] += dp[a - c]`) differ from placing the amount loop on the **outside** (`for a = 1..A: for c in C: dp[a] += dp[a - c]`)?
    - **A)** Coin-outer counts unordered **combinations** (where $1 + 2$ and $2 + 1$ are counted once), whereas amount-outer counts ordered **permutations** (counting $1 + 2$ and $2 + 1$ separately)
    - **B)** Coin-outer computes minimum coins, whereas amount-outer computes maximum coins
    - **C)** Both loop orders always produce identical counts for every coin set
    - **D)** Amount-outer solves 0/1 coin selection, whereas coin-outer allows negative coin values

56. In the Partition Problem DP formulation where $t(i, j)$ denotes whether a subset of $\{a_1, \dots, a_i\}$ (with positive integer sizes $s(a_k)$) sums to $j$, which statement accurately describes the first-row base cases?
    - **A)** $t(1, 0) = \text{FALSE}$, and $t(1, j) = \text{TRUE}$ iff $s(a_j) = 1$
    - **B)** $t(1, 0) = \text{TRUE}$ (via the empty subset $\emptyset$), and for $j \ge 1$, $t(1, j) = \text{TRUE}$ iff $j = s(a_1)$
    - **C)** $t(1, j) = \text{TRUE}$ for all $0 \le j \le s(a_1)$
    - **D)** $t(1, j) = \text{TRUE}$ iff $j$ is a multiple of $s(a_1)$

57. Why does the $\Theta(nW)$ Dynamic Programming algorithm for 0/1 Knapsack (and $\Theta(nB)$ for Partition) NOT prove that these problems belong to complexity class $\mathbf{P}$?
    - **A)** Because $\Theta(nW)$ is quadratic when $W = n$
    - **B)** Because the DP table uses boolean or integer values rather than floating-point numbers
    - **C)** Because input size is measured in encoding bit-length $b = \lceil \log_2 W \rceil$, making $W = \Theta(2^b)$ exponential in input bit-length (pseudo-polynomial time)
    - **D)** Because bottom-up tabulation cannot be simulated on a deterministic Turing machine

58. For Longest Common Subsequence (LCS) on strings $X$ of length $m$ and $Y$ of length $n$, what is the tightest auxiliary space complexity needed if only the **length** of the LCS is required (without reconstructing the string)?
    - **A)** $\Theta(1)$ regardless of $m$ and $n$
    - **B)** $\Theta(mn)$ even without reconstruction
    - **C)** $\Theta(m + n)$ only when $m = n$
    - **D)** $\Theta(\min(m, n))$ using rolling-row compression over the shorter string

59. In Levenshtein Edit Distance between strings $A[1 \dots m]$ and $B[1 \dots n]$, what is the exact recurrence for $E[i][j]$ when $A[i] \neq B[j]$?
    - **A)** $E[i][j] = 1 + \min\!\big(E[i - 1][j],\; E[i][j - 1],\; E[i - 1][j - 1]\big)$
    - **B)** $E[i][j] = 1 + \max\!\big(E[i - 1][j],\; E[i][j - 1]\big)$
    - **C)** $E[i][j] = E[i - 1][j - 1]$
    - **D)** $E[i][j] = \min\!\big(E[i - 1][j],\; E[i][j - 1]\big)$

60. In Matrix Chain Multiplication (MCM) over $n$ matrices, what is the valid bottom-up fill order and total running time of computing $m[i, j] = \min_{i \le k < j} \big(m[i, k] + m[k + 1, j] + p_{i - 1} p_k p_j\big)$?
    - **A)** Decreasing chain length $L = n$ down to $2$ in $\Theta(n^2)$ time
    - **B)** Increasing chain length $L = 2$ up to $n$ across $\Theta(n^2)$ states and $O(n)$ splits per state, totaling $\Theta(n^3)$ time
    - **C)** Row-major order from $i = 1 \dots n$ and $j = 1 \dots n$ in $\Theta(n^2 \log n)$ time
    - **D)** Arbitrary order using greedy smallest-dimension pairing in $\Theta(n \log n)$ time

61. How can the standard $\Theta(n^2)$ Dynamic Programming algorithm for Longest Increasing Subsequence (LIS) be accelerated to $\Theta(n \log n)$ time?
    - **A)** By sorting the input array first in $\Theta(n \log n)$ and returning $n$
    - **B)** By applying Master Theorem Case 2 directly to the $\Theta(n^2)$ recurrence
    - **C)** By maintaining an array `tails[]` storing the smallest possible tail value of an increasing subsequence of each length and updating it via binary search for each element
    - **D)** By replacing the inner loop with a greedy selection of adjacent increasing pairs

62. In Held-Karp Bitmask Dynamic Programming for the exact Traveling Salesperson Problem (TSP) on $n$ vertices, what does state $DP[\text{mask}][u]$ represent, and what are its time and space complexities?
    - **A)** Number of edges in subset `mask`; $\Theta(n 2^n)$ time and $\Theta(2^n)$ space
    - **B)** Shortest spanning tree over `mask`; $\Theta(n^3)$ time and $\Theta(n^2)$ space
    - **C)** Maximum tour weight over `mask`; $\Theta(n!)$ time and $\Theta(n!)$ space
    - **D)** Minimum path cost starting at vertex $0$, visiting exactly the vertices in bitmask `mask`, and ending at $u$; $\Theta(n^2 2^n)$ time and $\Theta(n 2^n)$ space

63. [MSQ] Which properties MUST hold for a valid Dynamic Programming subproblem dependency graph $G = (V, E)$? (Select all that apply)
    - **A)** It is a directed graph
    - **B)** It is acyclic (contains zero directed cycles)
    - **C)** Every vertex must have in-degree at most $1$ and out-degree at most $1$
    - **D)** Its vertices admit a topological ordering such that $u$ precedes $v$ for every dependency edge $(u, v)$

64. [MSQ] Suppose a Dynamic Programming formulation defines $\Theta(f)$ distinct states, and computing each state from already-computed prerequisites takes $\Theta(g)$ time. Which asymptotic bounds accurately describe the algorithm's total running time? (Select all that apply)
    - **A)** $\Theta(f + g)$
    - **B)** $\Theta(f \cdot g)$
    - **C)** $O(f \cdot g)$
    - **D)** $O(f + g)$

65. [MSQ] Which of the following Dynamic Programming algorithms run in **pseudo-polynomial** time (polynomial in a numeric parameter value, exponential in its binary input length) rather than truly polynomial time? (Select all that apply)
    - **A)** 0/1 Knapsack DP in $\Theta(nW)$
    - **B)** Longest Common Subsequence DP in $\Theta(mn)$
    - **C)** Partition Problem DP in $\Theta(nB)$
    - **D)** Subset Sum DP in $\Theta(nT)$

66. [MSQ] Which statements accurately characterize Dynamic Programming theory? (Select all that apply)
    - **A)** Optimal substructure means an optimal solution contains optimal solutions to smaller subproblems, inducing a recurrence relation
    - **B)** Merge Sort requires Dynamic Programming because its left and right subarrays heavily overlap
    - **C)** Optimal substructure allows combining sub-optimal subproblem solutions to produce a globally optimal solution
    - **D)** Plain unmemoized recursion fails efficiently on DP problems because overlapping subproblems are recomputed repeatedly

67. [MSQ] Which statements are TRUE regarding the Partition Problem DP table $t(i, j)$ ($1 \le i \le n$, $0 \le j \le B/2$) for positive integer sizes $s(a_1), \dots, s(a_n)$ with total sum $B$? (Select all that apply)
    - **A)** The final YES/NO answer is always read from cell $t(n, B)$
    - **B)** If $B$ is odd, the algorithm can immediately return NO without building the table
    - **C)** The table contains $n \cdot (B/2 + 1) = \Theta(nB)$ cells
    - **D)** Whenever $j < s(a_i)$ ($i > 1$), the recurrence reduces to $t(i, j) = t(i - 1, j)$

68. [INPUT] Consider a **0/1 Knapsack** instance with capacity $W = 7$ and four items: $(w_1 = 2, v_1 = 3)$, $(w_2 = 3, v_2 = 5)$, $(w_3 = 4, v_3 = 7)$, and $(w_4 = 5, v_4 = 8)$. Compute the exact maximum achievable total value. (Enter an integer only.)

69. [INPUT] Given coin denominations $C = \{1, 4, 5\}$ (unlimited supply of each) and target amount $A = 8$, compute the exact minimum number of coins required to form $8$. (Enter an integer only.)

70. [INPUT] Compute the exact length of the Longest Common Subsequence (LCS) of strings $X = \texttt{AGGTAB}$ and $Y = \texttt{GXTXAYB}$. (Enter an integer only.)

71. [INPUT] Compute the exact minimum Levenshtein Edit Distance (single-character insertions, deletions, or substitutions, each costing $1$) to transform `spark` into `parked`. (Enter an integer only.)

72. [INPUT] Four matrices $A_1, A_2, A_3, A_4$ have dimensions $A_1: 5 \times 10$, $A_2: 10 \times 3$, $A_3: 3 \times 12$, and $A_4: 12 \times 5$ (dimension vector $p = [5, 10, 3, 12, 5]$). Compute the exact minimum number of scalar multiplications needed to evaluate $A_1 A_2 A_3 A_4$. (Enter an integer only.)

73. [BLANK] Fill in the exact canonical Dynamic Programming terminology below:

The property that an optimal solution to a problem incorporates optimal solutions to its subproblems is called {{1}}. An algorithm whose time complexity is polynomial in the numeric magnitude of an input integer $W$ but exponential in its bit-length $\log_2 W$ runs in {{2}} time. Retaining only the previous row(s) of a 2D DP table to reduce auxiliary memory from $\Theta(nW)$ to $\Theta(W)$ is known as the {{3}} optimization.

74. [BLANK] Complete the selected Partition DP table entries $t(i, j)$ for $A = \{a_1, a_2, a_3, a_4\}$ with sizes $s = (2, 4, 1, 5)$ ($B = 12$, $B/2 = 6$) by entering `T` (TRUE) or `F` (FALSE):

| Cell | Subproblem Query | Truth Value |
| :--- | :--- | :--- |
| $t(1, 0)$ | Subset of $\{2\}$ summing to $0$ | {{1}} |
| $t(2, 5)$ | Subset of $\{2, 4\}$ summing to $5$ | {{2}} |
| $t(3, 5)$ | Subset of $\{2, 4, 1\}$ summing to $5$ | {{3}} |
| $t(4, 6)$ | Subset of $\{2, 4, 1, 5\}$ summing to $6$ | {{4}} |

75. [BLANK] Complete the DP implementation and table-sizing table below:

| DP Design Specification | Exact Answer |
| :--- | :--- |
| Inner capacity loop direction (`backwards` or `forwards`) for 1D 0/1 Knapsack | {{1}} |
| Inner capacity loop direction (`backwards` or `forwards`) for 1D Unbounded Knapsack | {{2}} |
| Exact total cell count in the Partition DP table $t(i, j)$ ($1 \le i \le n$, $0 \le j \le B/2$) when $n = 6$ and $B = 20$ | {{3}} |

76. What does the complexity class $\mathbf{NP}$ formally denote, and how is membership in $\mathbf{NP}$ characterized?
    - **A)** Non-deterministic Polynomial time: the class of decision problems whose YES-instances can be verified by a deterministic Turing machine in polynomial time given a polynomial-size certificate
    - **B)** Non-Polynomial time: the class of all computational problems requiring strictly super-polynomial time
    - **C)** Nearly Polynomial time: the class of optimization problems solvable within a $2$-approximation factor
    - **D)** Nested Polynomial time: the class of problems solvable only by nested dynamic programming tables

77. How are the decision version `TSP-DEC` ("Does $G$ contain a Hamiltonian cycle of total weight $\le k$?") and the optimization version `TSP-OPT` ("Find a minimum-weight Hamiltonian cycle in $G$") formally related?
    - **A)** `TSP-OPT` belongs to $\mathbf{P}$ while `TSP-DEC` is undecidable
    - **B)** If `TSP-OPT` is solvable in polynomial time, then `TSP-DEC` is immediately in $\mathbf{P}$ (compute optimal cost and compare to $k$); hence `TSP-DEC` being $\mathbf{NP\text{-Complete}}$ implies `TSP-OPT` is $\mathbf{NP\text{-Hard}}$
    - **C)** Both `TSP-DEC` and `TSP-OPT` belong to $\mathbf{NP}$ because $\mathbf{NP}$ includes optimization problems
    - **D)** `TSP-DEC` is strictly harder than `TSP-OPT` because $k$ increases the input bit-length

78. Suppose problem $X \in \mathbf{NP}$ and problem $Y$ is known to be $\mathbf{NP\text{-Complete}}$. A student constructs a valid polynomial-time reduction $X \le_p Y$. What new conclusion can be drawn about $X$?
    - **A)** $X$ is proven to be $\mathbf{NP\text{-Complete}}$
    - **B)** $X$ is proven to belong to $\mathbf{P}$
    - **C)** Nothing new beyond $X \in \mathbf{NP}$, because by definition every problem in $\mathbf{NP}$ already reduces in polynomial time to any $\mathbf{NP\text{-Complete}}$ problem $Y$
    - **D)** $X$ is proven to be $\mathbf{NP\text{-Hard}}$ but outside $\mathbf{NP}$

79. Which two-step proof structure is BOTH necessary and sufficient to prove that a new decision problem $X$ is $\mathbf{NP\text{-Complete}}$?
    - **A)** Prove $X \in \mathbf{P}$ and construct a polynomial-time reduction $X \le_p \text{3-SAT}$
    - **B)** Prove $X \notin \mathbf{P}$ and construct a polynomial-time reduction $X \le_p \text{SAT}$
    - **C)** Show that brute-force search on $X$ takes $O(2^n)$ time and reduce $X \le_p \text{CLIQUE}$
    - **D)** (1) Show $X \in \mathbf{NP}$ via a polynomial-size certificate and polynomial-time verifier; (2) construct a polynomial-time reduction $Y \le_p X$ from a known $\mathbf{NP\text{-Complete}}$ problem $Y$, proving both polynomial runtime and the if-and-only-if equivalence

80. Suppose a researcher discovers a deterministic $O(n^{12})$ algorithm that solves `VERTEX-COVER` (a known $\mathbf{NP\text{-Complete}}$ problem) exactly on all graphs. What is the immediate mathematical consequence?
    - **A)** $\mathbf{P} = \mathbf{NP}$, meaning every problem in $\mathbf{NP}$ becomes solvable in polynomial time (and $\mathbf{NP} = \mathbf{co\text{-}NP}$), while undecidable problems like the Halting Problem remain undecidable
    - **B)** Only `VERTEX-COVER` moves into $\mathbf{P}$, while `3-SAT` remains outside $\mathbf{P}$
    - **C)** Every $\mathbf{NP\text{-Hard}}$ problem, including the Halting Problem, becomes solvable in polynomial time
    - **D)** $O(n^{12})$ is too large to be considered polynomial, so $\mathbf{P} \neq \mathbf{NP}$ is proven

81. Why is the statement "Deciding whether a weighted undirected graph has a spanning tree of total weight $> k$ (Maximum Spanning Tree decision) is NOT $\mathbf{NP\text{-Complete}}$" considered formally **unresolved** rather than unconditionally true?
    - **A)** Because no polynomial-time algorithm exists for Maximum Spanning Tree
    - **B)** Because Maximum Spanning Tree decision is a nontrivial problem in $\mathbf{P}$; if $\mathbf{P} = \mathbf{NP}$ holds, every nontrivial language in $\mathbf{P}$ is $\mathbf{NP\text{-Complete}}$, so proving it is not $\mathbf{NP\text{-Complete}}$ would prove $\mathbf{P} \neq \mathbf{NP}$
    - **C)** Because spanning tree weights can be negative, making verification exponential
    - **D)** Because Prim's algorithm fails when maximizing instead of minimizing edge weights

82. How do `SAT`, `3-SAT`, and `2-SAT` compare in the $\mathbf{NP\text{-Completeness}}$ hierarchy?
    - **A)** All three (`SAT`, `3-SAT`, `2-SAT`) are $\mathbf{NP\text{-Complete}}$ by the Cook-Levin Theorem
    - **B)** `SAT` is $\mathbf{NP\text{-Complete}}$, while both `3-SAT` and `2-SAT` are solvable in polynomial time
    - **C)** Cook-Levin proved `SAT` is $\mathbf{NP\text{-Complete}}$ directly from Turing machine tableaus, `3-SAT` remains $\mathbf{NP\text{-Complete}}$ via clause splitting, and `2-SAT` is in $\mathbf{P}$ in $O(V + E)$ time via implication-graph strongly connected components
    - **D)** `2-SAT` is $\mathbf{NP\text{-Hard}}$ only when clauses contain negated literals

83. In the canonical polynomial-time reduction $\text{3-SAT} \le_p \text{CLIQUE}$ on a 3-CNF formula with $k$ clauses, each clause creates a triple of $3$ vertices. Between which pairs of vertices are edges **omitted**?
    - **A)** Edges are omitted only between identical literals $x_i$ and $x_i$ across distinct clauses
    - **B)** Edges are omitted between vertices in distinct clauses that share no variable
    - **C)** Edges are omitted only between negated literals $\neg x_i$ and $\neg x_j$
    - **D)** Edges are omitted between vertices inside the same clause triple AND between complementary literals ($x_i$ and $\neg x_i$) across distinct triples, ensuring a $k$-clique selects one consistent true literal per clause

84. In the canonical polynomial-time reduction $\text{HAMILTONIAN-CYCLE} \le_p \text{TSP-DEC}$ given an unweighted graph $G = (V, E)$ with $|V| = n$, how is the weighted complete graph $K_n$ and cost threshold $k$ constructed?
    - **A)** Assign weight $0$ to edges in $E$ and weight $1$ to non-edges in $\overline{E}$, with threshold $k = 0$ (equivalently weights $1$ and $2$ with $k = n$)
    - **B)** Assign weight $1$ to edges in $E$ and weight $0$ to non-edges in $\overline{E}$, with threshold $k = n$
    - **C)** Keep only the edges in $E$ with weight $1$ and leave non-edges missing, with threshold $k = n - 1$
    - **D)** Negate all edge weights and run Dijkstra's algorithm with threshold $k = 0$

85. Why is the Shortest **Simple** Path problem in general directed graphs with negative-weight cycles classified as $\mathbf{NP\text{-Hard}}$, even though Bellman-Ford runs in $O(VE)$ time?
    - **A)** Bellman-Ford requires exponential space whenever edge weights are negative
    - **B)** Bellman-Ford finds shortest paths only when no negative cycles are reachable; in graphs with negative cycles, enforcing simplicity (no repeated vertices) lets `HAMILTONIAN-PATH` reduce to finding a shortest simple path of weight $-(|V| - 1)$ when all edges have weight $-1$
    - **C)** Dijkstra's algorithm solves Shortest Simple Path with negative cycles in $O(V^2)$ only on dense graphs
    - **D)** Simple paths in graphs with negative cycles cannot be verified in polynomial time

86. Which polynomial-time approximation guarantee holds for `VERTEX-COVER` by repeatedly picking an uncovered edge $(u, v)$, adding **both** endpoints $u$ and $v$ to the cover, and deleting all incident edges (maximal matching)?
    - **A)** Exact optimal solution on all general undirected graphs
    - **B)** A $1.5$-approximation in $O(V^3)$ time
    - **C)** A $2$-approximation in $O(V + E)$ time, because any optimal vertex cover must include at least one endpoint from every disjoint matching edge
    - **D)** A $\log |V|$-approximation requiring exponential memory

87. An engineering problem models a complete weighted graph on $N = 18$ delivery hubs and requires an **exact** minimum-cost Hamiltonian tour within a $1.0$-second time limit ($\approx 10^8$ operations). Which algorithmic choice is best?
    - **A)** Brute-force permutation search in $O(N!)$ time
    - **B)** Greedy Nearest-Neighbor heuristic because it guarantees exact optimality on all graphs
    - **C)** Prim's MST algorithm in $O(N^2)$ time because every MST is a Hamiltonian tour
    - **D)** Held-Karp Bitmask Dynamic Programming in $\Theta(N^2 2^N)$ time ($\approx 18^2 \cdot 2^{18} \approx 8.5 \times 10^7$ operations), achieving exact optimality within the time limit

88. [MSQ] Which complexity theory statements are unconditionally TRUE (without assuming $\mathbf{P} \neq \mathbf{NP}$)? (Select all that apply)
    - **A)** $\mathbf{P} \subseteq \mathbf{NP}$
    - **B)** $\mathbf{NPC} = \mathbf{NP} \cap \mathbf{NP\text{-Hard}}$
    - **C)** Every $\mathbf{NP\text{-Hard}}$ problem belongs to $\mathbf{NP}$
    - **D)** Deciding primality (`PRIMES`) belongs to $\mathbf{P}$ (proven by the AKS algorithm)

89. [MSQ] Suppose there exists a polynomial-time reduction $A \le_p B$. Which inferences are ALWAYS valid? (Select all that apply)
    - **A)** If $B \in \mathbf{P}$, then $A \in \mathbf{P}$
    - **B)** If $A \in \mathbf{P}$, then $B \in \mathbf{P}$
    - **C)** If $A$ is $\mathbf{NP\text{-Hard}}$, then $B$ is $\mathbf{NP\text{-Hard}}$
    - **D)** If $B$ is $\mathbf{NP\text{-Complete}}$ and $A \in \mathbf{NP}$, then $A$ is $\mathbf{NP\text{-Complete}}$

90. [MSQ] Which of the following decision problems are proven to be $\mathbf{NP\text{-Complete}}$? (Select all that apply)
    - **A)** `3-SAT`
    - **B)** `VERTEX-COVER`
    - **C)** `SUBSET-SUM`
    - **D)** `2-SAT`

91. [MSQ] Which strategies are sound, mathematically grounded ways to cope with an $\mathbf{NP\text{-Hard}}$ problem in practice? (Select all that apply)
    - **A)** Always apply a greedy heuristic, since greedy guarantees exact global optimality on $\mathbf{NP\text{-Complete}}$ problems
    - **B)** Restrict inputs to structured special cases where polynomial-time exact algorithms exist (such as `VERTEX-COVER` on trees or bipartite graphs)
    - **C)** Run the $\Theta(nW)$ 0/1 Knapsack DP to prove 0/1 Knapsack is in $\mathbf{P}$
    - **D)** Design a Fixed-Parameter Tractable (FPT) algorithm of complexity $O(f(k) \cdot n^c)$ isolating exponential growth strictly to a small parameter $k$

92. [MSQ] Which problem-to-paradigm pairings accurately match each task to its exact optimal paradigm and complexity? (Select all that apply)
    - **A)** Counting array inversions in $\Theta(n \log n)$ via Divide and Conquer (augmented Merge Sort)
    - **B)** Computing an exact minimum Vertex Cover on an arbitrary $500$-vertex general graph in polynomial time via greedy highest-degree selection
    - **C)** Solving Fractional Knapsack in $\Theta(n \log n)$ via Greedy density sorting ($v_i / w_i$)
    - **D)** Solving 0/1 Knapsack exactly in $\Theta(nW)$ via Dynamic Programming

93. [INPUT] In the canonical $\text{3-SAT} \le_p \text{CLIQUE}$ reduction, a 3-CNF formula has exactly $m = 9$ clauses, each containing $3$ literals. How many total vertices are created in the constructed graph $G$? (Enter an integer only.)

94. [INPUT] An undirected graph $G = (V, E)$ with $|V| = 23$ vertices has a maximum independent set of size $8$. Using the complement relationship between `INDEPENDENT-SET` and `VERTEX-COVER`, what is the exact size of its minimum vertex cover? (Enter an integer only.)

95. [INPUT] Using the $\text{HAMILTONIAN-CYCLE} \le_p \text{TSP-DEC}$ reduction where edges in $E$ receive weight $1$ and non-edges receive weight $2$ on an input graph with $|V| = 12$ vertices, what is the exact integer tour-cost threshold $k$ passed to `TSP-DEC`? (Enter an integer only.)

96. [INPUT] In the $O(V + E)$ $2$-approximation algorithm for `VERTEX-COVER` that selects both endpoints of every edge in a maximal matching, suppose the constructed maximal matching contains $7$ disjoint edges. How many vertices does the algorithm output? (Enter an integer only.)

97. [INPUT] A connected weighted undirected graph $G$ has $10$ vertices and $25$ edges, and an alphabet $\Sigma$ has $10$ distinct symbols. Let $e_{\text{MST}}$ be the number of edges in any MST of $G$, and let $i_{\text{Huff}}$ be the number of internal nodes in any binary Huffman tree for $\Sigma$. Compute the exact integer value of $e_{\text{MST}} + i_{\text{Huff}}$. (Enter an integer only.)

98. [BLANK] Fill in the three exact canonical complexity theory terms below:

The complexity class of decision problems whose NO-instances admit polynomial-time verifiable counterexamples (such as `TAUTOLOGY` and `UNSAT`) is {{1}}. A problem $H$ to which every problem in $\mathbf{NP}$ reduces in polynomial time—even if $H$ is undecidable like the Halting Problem—is classified as {{2}}. The landmark theorem proving `SAT` is $\mathbf{NP\text{-Complete}}$ directly from nondeterministic Turing machine tableaus is the {{3}} theorem.

99. [BLANK] Classify each complexity statement as `T` (unconditionally True), `F` (unconditionally False), or `O` (Open / unresolved because it depends on $\mathbf{P}$ vs. $\mathbf{NP}$):

| Complexity Statement | Classification (`T`, `F`, or `O`) |
| :--- | :--- |
| `PRIMES` $\in \mathbf{P}$ | {{1}} |
| `3-SAT` $\in \mathbf{P}$ | {{2}} |
| The Halting Problem belongs to $\mathbf{NP}$ | {{3}} |
| Maximum Spanning Tree decision is $\mathbf{NP\text{-Complete}}$ | {{4}} |

100. [BLANK] Complete the cross-paradigm synthesis matrix by entering the exact primary classification (`D&C`, `Greedy`, `DP`, or `NP-hard`) for each algorithmic problem:

| Algorithmic Scenario | Classification |
| :--- | :--- |
| Multiplying two $n$-digit integers in $\Theta(n^{\log_2 3})$ via Karatsuba's 3-product identity | {{1}} |
| Building an optimal prefix-free binary tree from symbol frequencies in $O(n \log n)$ | {{2}} |
| Computing the exact Levenshtein Edit Distance of two strings in $\Theta(mn)$ | {{3}} |
| Deciding whether an arbitrary undirected graph contains a Hamiltonian cycle | {{4}} |

### Answer Key & Explanations

1. **B)** Asking for the *total number* of valid solutions (distinct paths) is the exact definition of a Counting problem. A asks YES/NO, C seeks a min/max objective value, and D asks to return one valid configuration/path.
2. **D)** The RAM model defines a sequential machine where elementary arithmetic, branching, and random memory accesses take $O(1)$ time. A describes PRAM/HPC, B describes a Turing tape, and C is false because space complexity is explicitly tracked.
3. **A)** For $N = 2 \times 10^5$, $N \log_2 N \approx 3.5 \times 10^6 \ll 10^8$ operations, easily passing in $1.0\text{ s}$. B ($4 \times 10^{10}$), C ($\approx 7 \times 10^{11}$), and D ($2^{200000}$) all exceed $10^8$ and trigger TLE.
4. **C)** Without stored lengths, computing $\deg(v)$ scans all $\deg(v)$ nodes in $A[v]$, taking $\Theta(\deg(v))$ time. A describes an adjacency matrix (adj. list uses $\Theta(n + m)$), B is $O(\deg(u))$, and D is false since $m \le \binom{n}{2} \implies \Theta(n + m) = O(n^2)$.
5. **A)** Since $\log_2 n = (\log_2 3)\log_3 n$, we compute $\lim_{n\to\infty} \frac{5n^2 \log_2 n + 10^9 n^2}{n^2 \log_3 n} = 5\log_2 3 + 0 \approx 7.925 \in (0, \infty)$, proving $f(n) = \Theta(g(n))$. Thus B ($=0$) and C ($=\infty$) fail, and D misses the $\log n$ factor.
6. **B)** Polylogarithmic $(\log_2 n)^3 = o(n^{0.5})$, fractional polynomial $n^{0.5} = o(n \log_2 n)$, polynomial/linearithmic $n \log_2 n = o(1.5^n)$, and exponential $1.5^n = o(n!)$. A swaps polylog and $n^{0.5}$; C swaps $n!$ and $1.5^n$; D places $n \log_2 n$ before $n^{0.5}$.
7. **D)** For each $i \in \{1, \dots, n\}$, the inner loop doubles $j$ from $1$ up to $i$, running $\lfloor \log_2 i \rfloor + 1$ times. Summing yields $\sum_{i=1}^n (\lfloor \log_2 i \rfloor + 1) = \Theta(\log_2(n!)) = \Theta(n \log n)$ by Stirling's approximation. A and B underestimate; C ignores exponential doubling of $j$.
8. **C)** Since $0 < 3/4 < 1$, the geometric sum satisfies $1 \le h(n) = \frac{1 - (3/4)^{n+1}}{1 - 3/4} < 4$, bounding it tightly between positive constants $1$ and $4$, so $h(n) = \Theta(1)$. A requires $c = 1$; B fails because $(3/4)^n \to 0$; D is unbounded.
9. **A)** Here $a = 9, b = 3 \implies c_{\text{crit}} = \log_3 9 = 2$. Since $f(n) = n \log^4 n = O(n^{2 - \epsilon})$ (e.g., $\epsilon = 0.5$), Master Theorem Case 1 applies and leaves dominate: $T(n) = \Theta(n^2)$. B misapplies Case 2; C drops $n^{\log_3 9}$; D miscomputes $\log_3 9$.
10. **B)** Here $a = 8, b = 2 \implies c_{\text{crit}} = \log_2 8 = 3$. Since $f(n) = n^3 \log^2 n = \Theta(n^{c_{\text{crit}}} \log^k n)$ with $k = 2 \ge 0$, Master Theorem Case 2 yields $\Theta(n^3 \log^{k+1} n) = \Theta(n^3 \log^3 n)$. A omits the $+1$ log exponent; C and D drop log factors.
11. **D)** Here $n^{\log_2 4} = n^2$. Although $n^2/\log_2 n = o(n^2)$, the ratio $1/\log_2 n$ is not bounded by $O(n^{-\epsilon})$ for any $\epsilon > 0$ (failing Case 1), and $k = -1 < 0$ violates Case 2 ($k \ge 0$). A, B, and C misstate the conditions.
12. **C)** An inductive proof must show $T(n) \le cn$ with the *exact* same constant $c$; $cn + 1 \le cn$ is false for every $c$. Subtracting a constant $d \ge 1$ ($T(k) \le ck - d$) gives $2(c(n/2) - d) + 1 = cn - 2d + 1 \le cn - d$. A is the classic illegal drop of $+1$; B guesses too high; D alters the recurrence.
13. **A, B, D)** By change of base, $\log_5 n = (\log_5 7)\log_7 n$, where $\log_5 7 \approx 1.209$ is a positive constant. Thus $f = \Theta(g)$ (B), which implies $f = O(g)$ (A) and $g = \Omega(f)$ (D). C is false because $\lim f/g = \log_5 7 \neq 0$.
14. **A, C, D)** A holds by taking $c = c_1 + c_2$ and $n_0 = \max(n_1, n_2)$; C is exact transpose symmetry ($\lim f/g = 0 \iff \lim g/f = \infty$); D is the definition $\Theta = O \cap \Omega$. B is false because $2^{2n} / 2^n = 2^n \to \infty$, so $2^{2n} = \omega(2^n)$.
15. **B, C)** With $a = 5, b = 2$, $c_{\text{crit}} = \log_2 5 \approx 2.322 > 2$, so Master Theorem Case 1 gives $T(n) = \Theta(n^{\log_2 5})$. Because $2 < \log_2 5 < 3$, $T(n) = \omega(n^2)$ (C) and $T(n) = o(n^3)$ (B). A understates the exponent and D overstates it.
16. **A, B, C)** At depth $k$, branching $a$ times per level gives $a^k$ nodes (A), dividing by $b$ per level gives size $n/b^k$ (B), and leaf depth $\log_b n$ yields $a^{\log_b n} = n^{\log_b a}$ leaves (C). D is false because inclusive levels equal $\log_b n + 1$, using base $b$, not $a$.
17. **A, D)** A has a subtractive argument $n - 1$ rather than $n/b$; D falls in the sub-polynomial Case 1–2 gap ($n/\log_2 n$ vs. $n$). B fits Case 1 ($\log_2 7 > 2$) and C fits Case 3 ($\log_4 2 = 0.5 < 1$, regularity $2(n/4) = 0.5n \le cn$).
18. **[6; 6 levels]** With $b = 3$ and $n = 243 = 3^5$, leaf depth is $\log_3 243 = 5$. Counting Levels $0, 1, 2, 3, 4, 5$ inclusively gives $\log_b n + 1 = 5 + 1 = 6$ levels.
19. **[432]** At Level $k = 3$ with $a = 3, b = 2, n = 32$, there are $a^3 = 3^3 = 27$ nodes, each of size $n / b^3 = 32 / 8 = 4$ doing $4 \times 4 = 16$ work. Total Level-3 work $= 27 \times 16 = 432$.
20. **[189]** Unrolling $T(n) = 2T(n - 1) + 3$ with $T(1) = 3$ yields $T(n) = 3(2^n - 1)$. Verifying iteratively: $T(1) = 3$, $T(2) = 9$, $T(3) = 21$, $T(4) = 45$, $T(5) = 93$, $T(6) = 2(93) + 3 = 189 = 3(64 - 1)$.
21. **[2]** Here $a = 16$ and $b = 4$, so the leaf-count exponent is $p = \log_b a = \log_4 16 = 2$ (since $4^2 = 16$), giving $n^2$ leaves.
22. **[3]** Here $a = 27$ and $b = 3$, so $c_{\text{crit}} = \log_3 27 = 3$. Since $f(n) = n^2 \log_2 n = O(n^{3 - \epsilon})$ for $\epsilon = 0.5 > 0$, Master Theorem Case 1 applies and $T(n) = \Theta(n^3)$, giving $p = 3$.
23. **[1: F/false; 2: T/true; 3: T/true; 4: T/true]** For $c = 1$, $g(n) = n + 1 = \Theta(n)$, whereas $c^n = 1^n = 1$ makes $\Theta(c^n) = \Theta(1)$ false. For $c = 0.5 \in (0, 1)$, $1 \le g(n) < 2$, so $g(n) = \Theta(1)$. For $c = 3 > 1$, $g(n) = \frac{3^{n+1} - 1}{2} = \Theta(3^n)$.
24. **[1: leaves/leaf level; 2: regularity; 3: root/root level]** When $a/b^d > 1$, level costs grow geometrically toward the leaves (Case 1). When $a/b^d < 1$ and the regularity condition $a f(n/b) \le c f(n)$ holds, level costs decay geometrically from the root (Case 3).
25. **[1: T/true; 2: F/false; 3: T/true; 4: F/false]** Here $c_{\text{crit}} = \log_2 4 = 2 < 3$ and regularity holds ($4(n/2)^3 = \frac{1}{2}n^3 \le cn^3$), so Case 3 gives $T(n) = \Theta(n^3)$. Hence $O(n^4)$ and $\Omega(n^2)$ are true, while $\Theta(n^3 \log n)$ and $o(n^3)$ are false.
26. **A)** Evaluating `POW(r, n/2)` twice changes the recurrence from $M(n) = M(n/2) + 1$ to $M(n) = 2M(n/2) + 1$ ($M(1) = 0$). By Master Theorem Case 1 ($a = 2, b = 2 \implies n^{\log_2 2} = n$ dominates $1$), $M(n) = n - 1 = \Theta(n)$. B applies only when `x` is cached; C assumes $\Theta(n)$ combine work; D corresponds to $2M(n - 1)$.
27. **B)** Because $L[\text{left} \dots \text{mid}]$ is already sorted, $R[j] < L[i]$ implies $R[j] < L[i] \le L[i+1] \le \dots \le L[\text{mid}]$, forming exactly $\text{mid} - i + 1$ inversions at once. A misses all elements after $L[i]$; C counts remaining right elements instead of left; D uses raw array offsets.
28. **C)** With a $90\%\text{–}10\%$ split, $T(n) = T(0.9n) + T(0.1n) + \Theta(n)$ has $\Theta(n)$ work per full level and maximum depth $\log_{10/9} n = \Theta(\log n)$, yielding $\Theta(n \log n)$. Repeated $(n - 1, 0)$ splits yield $\sum_{k=1}^n k = \Theta(n^2)$. A, B, and D contradict recursion-tree analysis.
29. **D)** Strassen solves $a = 7$ subproblems of size $n/2$ with $f(n) = \Theta(n^2)$ block additions. Since $\log_2 7 \approx 2.807 > 2$, Master Theorem Case 1 yields $\Theta(n^{\log_2 7})$. A understates matrix addition as $\Theta(n)$; B overstates it as $\Theta(n^3)$; C is naive 8-block multiplication.
30. **A)** Within the $\delta \times 2\delta$ box above $p_i$ straddling the dividing line, partitioning into eight $(\delta/2) \times (\delta/2)$ squares (each with diagonal $\delta/\sqrt{2} < \delta$) ensures at most $1$ point per square because same-side points are at least $\delta$ apart—leaving at most $8 - 1 = 7$ subsequent strip points to check. B, C, and D are false.
31. **B)** Because `canDistribute(X)` is monotonic, binary search halves $[1, 10^9]$ in $\lceil \log_2(10^9) \rceil = 30$ probes, each taking $O(N)$, totaling $O(N \log(10^9))$. A and C run $10^9 N$ steps (TLE/MLE), and D solves MSTs, not monotonic feasibility.
32. **C)** Picking $[5, 8]$ (duration $3$) overlaps both $[0, 6]$ (duration $6$) and $[7, 13]$ (duration $6$), capping the schedule at $1$ interval, whereas earliest-finish picks $[0, 6]$ then $[7, 13]$ ($2$ intervals). A, B, and D are false.
33. **D)** Ratios are $r_1 = 6$, $r_2 = 5$, $r_3 = 4$. Greedy 0/1 takes Items $1$ and $2$ (weight $30$, value $60 + 100 = 160$; Item $3$ of weight $30$ no longer fits). Optimal 0/1 takes Items $2$ and $3$ (weight $50$, value $100 + 120 = 220$). Optimal Fractional takes Item $1$, Item $2$, and $20/30 = 2/3$ of Item $3$: $60 + 100 + \frac{2}{3}(120) = 240$.
34. **A)** Because $C(a) = 0$ is a prefix of $C(b) = 01$, left-to-right decoding is ambiguous: `010` parses as `0` + `10` (`ac`) or `01` + `0` (`ba`). B describes fixed-length codes, not Huffman; C is false (encoding is $O(L)$); D is false (complete depth-2 tree holds 4 bitstrings).
35. **B)** Huffman's algorithm greedily extracts the two strictly smallest weights first. Since $1/15$ and $2/15$ are uniquely smaller than all other probabilities ($\ge 3/15$), $e$ and $d$ MUST be merged in Step 1, making them siblings. A, C, and D do not prohibit valid Huffman merges.
36. **C)** On $K_n$ with $|E| = \Theta(n^2)$, unsorted-array Prim performs $n$ linear `EXTRACT-MIN` scans ($O(n^2)$) and $O(n^2)$ `DECREASE-KEY` updates in $O(1)$ each, totaling $\Theta(n^2)$, beating both binary-heap Prim and Kruskal at $\Theta(n^2 \log n)$ (A, B). D ignores edge weights.
37. **D)** Prim's evaluates only the single crossing edge weight `w(u, v) < key[v]`, and adding a constant or allowing negative weights preserves cut ordering. Dijkstra's compares cumulative distance `d[u] + w(u, v) < d[v]`, assuming popped distances are final, which breaks when a later negative edge reduces an already-settled vertex's distance. A swaps the two; B and C are false.
38. **A, B, D)** Since $\lim_{n\to\infty} \frac{\log n}{n} = 0$, $T_2 = o(T_1)$ (A), which implies $T_2 = O(T_1)$ (D) and by transpose symmetry $T_1 = \omega(T_2)$ (B). C is false because $\log n$ grows strictly slower than $n$.
39. **A, C)** Merge Sort always splits evenly into $2T(n/2) + \Theta(n) = \Theta(n \log n)$, and 2D Closest Pair with presorted $P_y$ does $O(n)$ strip work per level for $\Theta(n \log n)$ worst-case time. B degrades to $\Theta(n^2)$ on sorted inputs; D runs in $\Theta(n^{\log_2 3})$.
40. **B, C)** Every merge joins $2$ subtrees into $1$ internal node, so every internal node has degree $2$ (full binary tree, B) and $n - 1$ merges yield $n$ leaves and $n - 1$ internal nodes (C). Skewed frequencies produce non-complete trees (A false), and max height is $n - 1 < n$ (D false).
41. **A, C, D)** A is the Cut Property, C is the Cycle Property, and D follows because the Cut Property uniquely forces every edge choice when weights are distinct. B is false: e.g., a triangle with edges $(u, v) = 5$, $(u, w) = 3$, $(w, v) = 3$ has MST edges $3, 3$ (path length $6 > 5$), missing the direct shortest path $(u, v)$.
42. **A, D)** Fractional Knapsack satisfies the exchange property via divisibility (A), and Huffman's algorithm is proven optimal by leaf-exchange on minimum frequencies (D). B fails on $W = 50$ with $(10, 60), (20, 100), (30, 120)$; C fails on $\{1, 3, 4\}$ with target $6$ ($4+1+1$ vs. $3+3$).
43. **[120; 120 multiplications]** Iterative `ALGO1(r, 128)` runs $i = 2 \dots 128$, executing $128 - 1 = 127$ multiplications. Recursive `ALGO2(r, 128)` executes $\log_2 128 = 7$ multiplications. Difference: $127 - 7 = 120$.
44. **[6; 6 inversions]** Listing every pair $(i, j)$ with $i < j$ and $A[i] > A[j]$ in $[7, 3, 8, 2, 5]$: $(7, 3)$, $(7, 2)$, $(7, 5)$, $(3, 2)$, $(8, 2)$, $(8, 5)$ — totaling $6$ inversions.
45. **[6; 6 bits]** We need the smallest integer $k$ satisfying $2^k \ge 45$. Since $2^5 = 32 < 45 \le 64 = 2^6$, $k = \lceil \log_2 45 \rceil = 6$ bits per symbol.
46. **[156; 156 bits]** Step-by-step Huffman merges on $\{3, 6, 8, 12, 16, 20\}$: (1) $3 + 6 = 9 \to \{8, 9, 12, 16, 20\}$; (2) $8 + 9 = 17 \to \{12, 16, 17, 20\}$; (3) $12 + 16 = 28 \to \{17, 20, 28\}$; (4) $17 + 20 = 37 \to \{28, 37\}$; (5) $28 + 37 = 65$. Internal node sum: $9 + 17 + 28 + 37 + 65 = 156$. Verifying leaf depths: $3, 6$ at depth $4$; $8$ at depth $3$; $12, 16, 20$ at depth $2$: $3(4) + 6(4) + 8(3) + 12(2) + 16(2) + 20(2) = 12 + 24 + 24 + 24 + 32 + 40 = 156$.
47. **[16]** Sorting edges ascending (Kruskal): $(D, E) = 1$ (add), $(A, C) = 2$ (add), $(C, D) = 3$ (add), $(A, B) = 4$ (add), $(B, C) = 5$ (skip: cycle $A\text{–}B\text{–}C$), $(E, F) = 6$ (add; $5 = |V| - 1$ edges complete). Total MST weight $= 1 + 2 + 3 + 4 + 6 = 16$.
48. **[1: prefix-free/prefix; 2: cut property; 3: exchange argument]** No codeword prefixing another defines a prefix-free (or prefix) code; the Cut Property proves lightest crossing edges are MST-safe; iteratively transforming $O$ into $G$ without worsening cost is an exchange argument.
49. **[1: T/true; 2: F/false; 3: T/true; 4: F/false]** Earliest finish time is optimal by Greedy Stays Ahead; earliest start time fails on $[0, 100], [1, 2], [3, 4]$; Fractional Knapsack is optimal by descending $v_i / w_i$; greedy Coin Change fails on $\{1, 3, 4\}$ for target $6$ ($4+1+1 = 3$ coins vs. $3+3 = 2$).
50. **[1: 2; 2: 3; 3: 1; 4: 4]** Starting at $S = \{A\}$: Step 1 picks lightest edge crossing cut from $\{A\}$, which is $(A, C) = 2$ ($S = \{A, C\}$). Step 2 compares $(C, D) = 3$, $(A, B) = 4$, $(C, E) = 8$, picking $(C, D) = 3$ ($S = \{A, C, D\}$). Step 3 unlocks $(D, E) = 1$, picking $1$ ($S = \{A, C, D, E\}$). Step 4 compares $(A, B) = 4$, $(E, F) = 6$, $(D, F) = 7$, picking $(A, B) = 4$. Note $(D, E) = 1$ cannot be picked in Step 1 because neither endpoint is in $S = \{A\}$.
51. **A)** Simple paths forbid repeated vertices. Two independently optimal simple subpaths $u \leadsto w$ and $w \leadsto v$ may share an intermediate vertex $z \neq w$, so concatenating them violates simplicity and breaks subproblem independence. B, C, and D are false.
52. **B)** Because edge $u \to v$ means $v$ depends on $u$, a base case has no prerequisites and therefore in-degree $0$. Bottom-up tabulation visits vertices in topological order so every prerequisite $u$ is finalized before $v$ reads it. A reverses direction; C and D are false.
53. **C)** Memoization evaluates only reachable states lazily via recursion, incurring call-stack depth $O(n)$ (stack overflow risk at $n = 10^6$) and keeping visited states in memory. Tabulation runs iteratively in topological order with zero stack overhead and enables rolling-array space reduction. A, B, and D are false.
54. **D)** Updating `dp[w]` from smaller $w$ up to $W$ means `dp[w - w_i]` has already been updated for item $i$ during the same outer iteration, allowing item $i$ to be added repeatedly—the exact Unbounded Knapsack transition. A, B, and C are false.
55. **A)** Iterating over coins in the outer loop enforces a canonical coin order, so each multiset (combination) is counted once. Iterating over target amount $a$ in the outer loop allows any coin to be appended last at every step, counting distinct ordered sequences (permutations). B, C, and D are false.
56. **B)** The set $\{a_1\}$ has only two subsets: $\emptyset$ (sum $0 \implies t(1, 0) = \text{TRUE}$) and $\{a_1\}$ (sum $s(a_1) \implies t(1, j) = \text{TRUE}$ iff $j = s(a_1)$ for $j \ge 1$). A misuses $j$ as an element index; C and D include unreachable sums.
57. **C)** Formal complexity is measured in input encoding bit-length. Integer $W$ occupies $b = \lceil \log_2(W + 1) \rceil$ bits, so $W = \Theta(2^b)$, making $\Theta(nW) = \Theta(n \cdot 2^b)$ exponential in bit-length (pseudo-polynomial), consistent with $\mathbf{NP\text{-Completeness}}$. A, B, and D are false.
58. **D)** Row $i$ of the LCS table depends only on row $i - 1$ and the previous column. Orienting the shorter string along the columns and keeping two rows (or one row plus a diagonal scalar) achieves $\Theta(\min(m, n))$ auxiliary space. A is too small; B and C overstate space.
59. **A)** When $A[i] \neq B[j]$, we incur cost $1$ plus the minimum of deleting $A[i]$ ($E[i - 1][j]$), inserting $B[j]$ ($E[i][j - 1]$), or substituting $A[i] \to B[j]$ ($E[i - 1][j - 1]$). B maximizes instead of minimizing; C applies only when $A[i] = B[j]$; D omits the $+1$ cost and substitution.
60. **B)** Because computing $m[i, j]$ requires all strictly shorter subchains $m[i, k]$ and $m[k + 1, j]$, filling by increasing chain length $L = 2 \dots n$ respects the DAG order. There are $\binom{n}{2} = \Theta(n^2)$ pairs $(i, j)$ and $L - 1 = O(n)$ split points $k$, yielding $\Theta(n^3)$ total time. A reverses order; C violates dependencies; D fails optimally.
61. **C)** Maintaining `tails[len]` as the minimum possible last element of an increasing subsequence of length `len` keeps `tails` strictly sorted, so each of the $n$ input elements updates its position via `lower_bound` binary search in $O(\log n)$, yielding $\Theta(n \log n)$ total time. A, B, and D are invalid.
62. **D)** Held-Karp indexes states by `(mask, u)` over $2^n$ subsets and $n$ endpoints ($\Theta(n 2^n)$ space), transitioning over $O(n)$ next vertices $v \notin \text{mask}$ per state for $\Theta(n^2 2^n)$ time. A, B, and C misstate the definition and bounds.
63. **A, B, D)** Dependencies have direction (A), cannot contain cycles without circular definitions (B), and every finite DAG admits a topological sort (D). C is false because overlapping subproblems explicitly cause vertices to have out-degree $> 1$ and transitions depend on multiple prior states (in-degree $> 1$).
64. **B, C)** Evaluating $\Theta(f)$ distinct subproblems once each at $\Theta(g)$ work per state takes $\Theta(f \cdot g)$ time (B), which automatically implies the upper bound $O(f \cdot g)$ (C). Additive bounds $\Theta(f + g)$ (A) and $O(f + g)$ (D) underestimate the product.
65. **A, C, D)** In 0/1 Knapsack ($\Theta(nW)$), Partition ($\Theta(nB)$), and Subset Sum ($\Theta(nT)$), the factors $W, B, T$ are numeric values exponential in their bit lengths ($\log W, \log B, \log T$). B is false because $m$ and $n$ are actual input string lengths, making LCS genuinely polynomial.
66. **A, D)** A is the formal definition of optimal substructure, and D explains why memoization/tabulation replaces plain recursion. B is false because Merge Sort partitions into disjoint halves; C is false because optimal substructure requires optimal, not sub-optimal, sub-solutions.
67. **B, C, D)** An odd integer $B$ cannot split into two equal integer sums (B); $n$ rows by $B/2 + 1$ columns gives $n(B/2 + 1) = \Theta(nB)$ cells (C); when $j < s(a_i)$, $a_i$ cannot be included so only exclusion $t(i - 1, j)$ remains (D). A is false because the final answer is $t(n, B/2)$, not $t(n, B)$.
68. **[12]** Tabulating 0/1 Knapsack for $W = 7$: Row 1 $(2, 3)$: `[0, 0, 3, 3, 3, 3, 3, 3]`; Row 2 $(3, 5)$: `[0, 0, 3, 5, 5, 8, 8, 8]`; Row 3 $(4, 7)$: `[0, 0, 3, 5, 7, 8, 10, 12]` (at $w = 7$: $\max(8, DP[2][3] + 7) = 5 + 7 = 12$); Row 4 $(5, 8)$: at $w = 7$: $\max(12, DP[3][2] + 8) = \max(12, 3 + 8) = 12$. Optimal items are $(3, 5)$ and $(4, 7)$ for value $12$.
69. **[2; 2 coins]** DP array `dp[0..8]` for $C = \{1, 4, 5\}$: `dp[0] = 0`, `dp[1] = 1`, `dp[2] = 2`, `dp[3] = 3`, `dp[4] = 1`, `dp[5] = 1`, `dp[6] = 2` ($5 + 1$), `dp[7] = 3` ($5 + 1 + 1$), `dp[8] = min(dp[7], dp[4], dp[3]) + 1 = min(3, 1, 3) + 1 = 2$ ($4 + 4$). Greedy would pick $5 + 1 + 1 + 1 = 4$ coins.
70. **[4]** Computing the LCS table for $X = \texttt{AGGTAB}$ ($m = 6$) and $Y = \texttt{GXTXAYB}$ ($n = 7$): matching characters `G` ($X_2, Y_1$), `T` ($X_4, Y_3$), `A` ($X_5, Y_5$), and `B` ($X_6, Y_7$) form `GTAB` of length $4$. No common subsequence of length $5$ exists because `A` at $X_1$ precedes `G` whereas `A` in $Y$ follows `G` and both `T`s.
71. **[3]** Transforming `spark` $\to$ `parked`: delete `'s'` (`park`, cost $1$), insert `'e'` (`parke`, cost $2$), insert `'d'` (`parked`, cost $3$). Because `'p','a','r','k'` is a length-4 common subsequence and the target has $2$ extra trailing characters while the source has $1$ unmatched leading character, $3$ edits is minimum.
72. **[405]** Computing MCM table $m[i, j]$ for $p = [5, 10, 3, 12, 5]$: length-2 chains give $m[1, 2] = 5 \cdot 10 \cdot 3 = 150$, $m[2, 3] = 10 \cdot 3 \cdot 12 = 360$, $m[3, 4] = 3 \cdot 12 \cdot 5 = 180$. Length-3 chains give $m[1, 3] = \min(0 + 360 + 5 \cdot 10 \cdot 12,\; 150 + 0 + 5 \cdot 3 \cdot 12) = \min(960, 330) = 330$ and $m[2, 4] = \min(0 + 180 + 10 \cdot 3 \cdot 5,\; 360 + 0 + 10 \cdot 12 \cdot 5) = \min(330, 960) = 330$. Length-4 chain gives $m[1, 4] = \min(0 + 330 + 5 \cdot 10 \cdot 5,\; 150 + 180 + 5 \cdot 3 \cdot 5,\; 330 + 0 + 5 \cdot 12 \cdot 5) = \min(580, 405, 630) = 405$ (split $(A_1 A_2)(A_3 A_4)$).
73. **[1: optimal substructure; 2: pseudo-polynomial/pseudopolynomial; 3: rolling array/rolling-array]** Optimal substructure induces the recurrence; runtime polynomial in numeric $W$ but exponential in $\log_2 W$ is pseudo-polynomial; keeping only the active previous layer(s) is the rolling array optimization.
74. **[1: T/true; 2: F/false; 3: T/true; 4: T/true]** Empty set sums to $0$, so $t(1, 0) = \text{T}$. Subsets of $\{2, 4\}$ produce sums $\{0, 2, 4, 6\}$, so $t(2, 5) = \text{F}$. Adding $a_3 = 1$ gives $4 + 1 = 5$, so $t(3, 5) = \text{T}$. Using $\{2, 4\}$ (or $\{1, 5\}$) achieves $6$, so $t(4, 6) = \text{T}$.
75. **[1: backwards/backward/descending; 2: forwards/forward/ascending; 3: 66]** 1D 0/1 Knapsack loops backwards ($W \to w_i$) to read layer $i - 1$; Unbounded Knapsack loops forwards ($w_i \to W$) to allow reuse; Partition table has $n = 6$ rows ($i = 1 \dots 6$) and $B/2 + 1 = 10 + 1 = 11$ columns ($j = 0 \dots 10$), totaling $6 \times 11 = 66$ cells.
76. **A)** $\mathbf{NP}$ stands for Non-deterministic Polynomial time, equivalently the class of decision problems with polynomial-size certificates verifiable deterministically in polynomial time. B is the classic "Non-Polynomial" misconception ($\mathbf{P} \subseteq \mathbf{NP}$); C and D are fabricated.
77. **B)** Solving `TSP-OPT` in poly-time lets us compare the minimum tour weight against $k$ in $O(1)$ to decide `TSP-DEC`; contrapositively, `TSP-DEC` being $\mathbf{NP\text{-Complete}}$ forces `TSP-OPT` to be $\mathbf{NP\text{-Hard}}$. A is false; C fails because $\mathbf{NP}$ contains only decision problems; D reverses the hardness comparison.
78. **C)** Every problem in $\mathbf{NP}$ reduces to every $\mathbf{NP\text{-Complete}}$ problem $Y$ by definition, so $X \le_p Y$ reveals zero new hardness or tractability information about $X$. To prove $X$ is $\mathbf{NP\text{-Hard}}$, one must reduce in the opposite direction ($Y \le_p X$). A, B, and D are invalid inferences.
79. **D)** Proving $X$ is $\mathbf{NP\text{-Complete}}$ requires both $X \in \mathbf{NP}$ (verifier + poly-size certificate) and $\mathbf{NP\text{-Hardness}}$ via a poly-time reduction $Y \le_p X$ from a known $\mathbf{NP\text{-Complete}}$ problem $Y$ with both directions of the iff proven. A, B, and C reverse the reduction or assume unprovable lower bounds.
80. **A)** Because every problem $L \in \mathbf{NP}$ reduces in polynomial time to `VERTEX-COVER`, composing $L \le_p \text{VERTEX-COVER}$ with an $O(n^{12})$ solver puts every $L \in \mathbf{NP}$ into $\mathbf{P}$, proving $\mathbf{P} = \mathbf{NP} = \mathbf{co\text{-}NP}$. Undecidable problems outside $\mathbf{NP}$ (Halting Problem) remain undecidable (ruling out C). B and D are false ($n^{12}$ is polynomial).
81. **B)** Maximum Spanning Tree decision is in $\mathbf{P}$ (negate weights and run Prim/Kruskal), ruling out A, C, and D. However, if $\mathbf{P} = \mathbf{NP}$, every nontrivial language in $\mathbf{P}$ is $\mathbf{NP\text{-Complete}}$; thus proving it is *not* $\mathbf{NP\text{-Complete}}$ is equivalent to proving $\mathbf{P} \neq \mathbf{NP}$, which remains open.
82. **C)** Cook-Levin directly encoded NDTM tableaus into `SAT`, splitting long clauses preserves $\mathbf{NP\text{-Completeness}}$ for `3-SAT`, whereas `2-SAT` reduces to implication-graph SCC reachability in linear $O(V + E)$ time ($\in \mathbf{P}$). A, B, and D misclassify `2-SAT` and `3-SAT`.
83. **D)** Omitting intra-clause edges guarantees a $k$-clique picks at most one literal per clause (hence exactly one per clause across $k$ clauses), and omitting edges between $x_i$ and $\neg x_i$ guarantees no variable is assigned both true and false simultaneously. A, B, and C break consistency or clause coverage.
84. **A)** Assigning weight $0$ to original edges $E$ and $1$ to non-edges $\overline{E}$ means $K_n$ has a Hamiltonian tour of weight $\le 0$ iff every tour edge lies in $E$ (equivalently weights $1$ and $2$ with threshold $k = n$). B rewards non-edges; C fails to form a complete TSP instance; D is invalid.
85. **B)** Assigning weight $-1$ to every edge in an unweighted graph gives a simple path of weight $-(|V| - 1)$ iff a Hamiltonian path exists, proving Shortest Simple Path with negative cycles is $\mathbf{NP\text{-Hard}}$. Bellman-Ford detects negative cycles rather than avoiding repeated vertices. A, C, and D are false.
86. **C)** Every edge in a maximal matching $M$ must have at least one endpoint in any valid vertex cover, so $|M| \le \text{OPT}$. Outputting both endpoints of every edge in $M$ yields a valid cover of size $2|M| \le 2 \cdot \text{OPT}$ in $O(V + E)$ time. A overclaims exactness; B describes Christofides (Metric TSP); D misstates the bound.
87. **D)** For $N = 18$, Held-Karp Bitmask DP executes $\approx 18^2 \cdot 2^{18} = 324 \cdot 262{,}144 \approx 8.49 \times 10^7$ operations (exact and feasible in $\sim 1\text{ s}$). A ($18! \approx 6.4 \times 10^{15}$) triggers TLE; B is heuristic and non-exact; C is false because an MST is not a Hamiltonian cycle.
88. **A, B, D)** Every poly-time solvable problem is trivially poly-time verifiable ($\mathbf{P} \subseteq \mathbf{NP}$, A); $\mathbf{NPC} = \mathbf{NP} \cap \mathbf{NP\text{-Hard}}$ by definition (B); AKS (2002) proved `PRIMES` $\in \mathbf{P}$ (D). C is false because the Halting Problem is $\mathbf{NP\text{-Hard}}$ yet undecidable (outside $\mathbf{NP}$).
89. **A, C)** Read $A \le_p B$ as "$A$ is no harder than $B$." Tractability transfers leftward ($B \in \mathbf{P} \implies A \in \mathbf{P}$, A) and hardness transfers rightward ($A$ is $\mathbf{NP\text{-Hard}} \implies B$ is $\mathbf{NP\text{-Hard}}$, C). B and D invert the direction illegally.
90. **A, B, C)** `3-SAT`, `VERTEX-COVER`, and `SUBSET-SUM` are classic Karp/Cook-Levin $\mathbf{NP\text{-Complete}}$ decision problems. D (`2-SAT`) is solvable in linear $O(V + E)$ time and belongs to $\mathbf{P}$.
91. **B, D)** Special-case restrictions (like Kőnig's theorem on bipartite Vertex Cover, B) and FPT parameterization ($O(f(k) \cdot n^c)$, D) are established coping strategies. A is false (greedy heuristics are generally non-exact on $\mathbf{NP\text{-Hard}}$ problems); C is false because $\Theta(nW)$ is pseudo-polynomial, not polynomial.
92. **A, C, D)** Augmented Merge Sort counts inversions in $\Theta(n \log n)$ (A), Greedy density sort solves Fractional Knapsack in $\Theta(n \log n)$ (C), and DP solves 0/1 Knapsack in $\Theta(nW)$ (D). B is false because Vertex Cover is $\mathbf{NP\text{-Complete}}$ and highest-degree greedy is not exact (nor even a constant-factor approximation).
93. **[27; 27 vertices]** The reduction creates one triple of $3$ vertices for each of the $m = 9$ clauses, yielding $3 \times 9 = 27$ vertices (with target clique size $k = 9$).
94. **[15; 15 vertices]** Because $S \subseteq V$ is an independent set iff $V \setminus S$ is a vertex cover, minimum vertex cover size equals $|V| - \alpha(G) = 23 - 8 = 15$.
95. **[12]** A Hamiltonian cycle visits all $12$ vertices using $12$ edges. When edges in $E$ have weight $1$ and non-edges have weight $2$, a tour of total weight $\le 12$ exists iff all $12$ edges belong to $E$, so $k = 12$.
96. **[14; 14 vertices]** The maximal-matching $2$-approximation includes both endpoints of each disjoint edge in the matching: $2 \times 7 = 14$ vertices.
97. **[18]** Any MST of a connected graph with $10$ vertices has $e_{\text{MST}} = |V| - 1 = 10 - 1 = 9$ edges (independent of $|E| = 25$), and any binary Huffman tree over $10$ symbols has $i_{\text{Huff}} = |\Sigma| - 1 = 10 - 1 = 9$ internal nodes. Thus $e_{\text{MST}} + i_{\text{Huff}} = 9 + 9 = 18$.
98. **[1: co-NP/coNP; 2: NP-hard/NP hard; 3: Cook-Levin/Cook Levin]** `co-NP` contains languages whose complements are in $\mathbf{NP}$ (poly-time verifiable NO certificates); `NP-hard` covers all problems at least as hard as $\mathbf{NP}$ regardless of membership in $\mathbf{NP}$; the Cook-Levin theorem proved `SAT` is $\mathbf{NP\text{-Complete}}$.
99. **[1: T/true; 2: O/open; 3: F/false; 4: O/open]** `PRIMES` $\in \mathbf{P}$ is unconditionally True (AKS); `3-SAT` $\in \mathbf{P}$ is Open ($\mathbf{P} = \mathbf{NP}$); the Halting Problem is undecidable so membership in $\mathbf{NP}$ is unconditionally False; Maximum Spanning Tree decision is a nontrivial problem in $\mathbf{P}$, so whether it is $\mathbf{NP\text{-Complete}}$ is Open (True iff $\mathbf{P} = \mathbf{NP}$).
100. **[1: D&C/Divide and Conquer/Divide & Conquer; 2: Greedy; 3: DP/Dynamic Programming; 4: NP-hard/NP-complete/NPC]** Karatsuba is Divide and Conquer; Huffman coding is Greedy; Edit Distance is Dynamic Programming; Hamiltonian Cycle is $\mathbf{NP\text{-Complete}}$ (and $\mathbf{NP\text{-Hard}}$).

## References & Navigation

- **Companion Reviewer:** [[[REV] CSALGCM Comprehensive Finals Reviewer]]
- **CSALGCM Core Modules:** [[Problems, Problem Types, and Algorithms]], [[Complexity Analysis]], [[Computational Thinking in Problem Solving]], [[Divide and Conquer Introduction]], [[Dynamic Programming Introduction]], [[Greedy Algorithms Introduction]], [[Intractability and NP-Completeness]]
- **Module Quizzes:** [[[QZ] Evaluation of Algorithms]], [[[QZ] Recurrence Relations]], [[[QZ] Master Theorem]], [[[QZ] Divide and Conquer]], [[[QZ] Dynamic Programming Basics]], [[[QZ] Dynamic Programming Problem 1]], [[[QZ] Huffman Encoding]], [[[QZ] Minimum Spanning Tree]]
- **Related Courses:** [[[REV] CCDSALG Comprehensive Finals Reviewer]], [[[REV] CCDSTRU Comprehensive Finals Reviewer]]
