---
id: csalgcm_m5_intractability_and_np_completeness
type: note
course: CSALGCM
topic: Intractability and NP-Completeness
status: completed
---

# Intractability and NP-Completeness

> [!info] Document Metadata
> **Course:** `=this.course` | **Topic:** `=this.topic` | **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CSALGCM]] #[[Algorithms]] #[[Complexity Theory]] #[[Intractability]] #[[NP-Completeness]]

---

## Overview

Intractability studies computational problems that cannot be solved efficiently as input size grows, separating tractable problems solvable in polynomial time from those believed to require super-polynomial time. Complexity theory classifies decision problems into classes such as $\mathcal{P}$, $\mathcal{NP}$, $\text{co-}\mathcal{NP}$, $\mathcal{NP}$-hard, and $\mathcal{NP}$-complete using polynomial-time reductions ($\le_p$), connecting canonical problems such as `SAT`, `CLIQUE`, `VERTEX-COVER`, and `TSP` into an equivalence hierarchy. Understanding these boundaries prevents wasted effort attempting to design exact polynomial-time algorithms for likely intractable problems, guiding engineers toward approximation algorithms, parameterization, heuristics, or special-case restrictions instead.

---

## Decision Problems vs. Optimization Problems

Complexity classes $\mathcal{P}$ and $\mathcal{NP}$ are formally defined over **decision problems** — formal languages $L \subseteq \{0, 1\}^*$ whose output is strictly YES or NO (accept or reject).

- **Optimization problem:** Find a solution that minimizes or maximizes an objective value (e.g., "Find the shortest simple path between $u$ and $v$" or "Find a minimum-weight Hamiltonian cycle in weighted graph $G$").
- **Decision version:** Introduce a numerical bound $k$ and ask whether a valid solution meets that bound (e.g., "Does there exist a simple path between $u$ and $v$ of weight at most $k$?" or `TSP-DEC`: "Given $(G, k)$, does $G$ contain a Hamiltonian cycle of total weight $\le k$?").
- **Relationship:** If the optimization problem can be solved in polynomial time, its decision version can also be solved in polynomial time by computing the optimal value and comparing it against $k$. Conversely, optimization can typically be reduced to a sequence of decision queries via binary search on $k$, so if the decision version is intractable, the optimization version is at least as hard.

---

## Core Complexity Classes

| Class | Full Name | Formal Definition | Key Example |
| :--- | :--- | :--- | :--- |
| **$\mathcal{P}$** | Polynomial Time | Decision problems solvable by a deterministic Turing machine (or RAM algorithm) in $O(n^k)$ time for some constant $k \ge 0$, where $n$ is the input bit-length. | `PRIMES`, `MST` decision, `BFS`/`DFS` reachability, `2-SAT` |
| **$\mathcal{NP}$** | Non-Deterministic Polynomial Time | Decision problems whose YES-instances can be **verified** by a deterministic Turing machine in polynomial time given a polynomial-size certificate $y$ ($|y| = O(n^c)$). | All problems in $\mathcal{P}$, `SAT`, `3-SAT`, `CLIQUE`, `TSP-DEC` |
| **$\text{co-}\mathcal{NP}$** | Complement of $\mathcal{NP}$ | Decision problems whose complements belong to $\mathcal{NP}$ — every **NO**-instance admits a polynomial-size counterexample verifiable in polynomial time. | `TAUTOLOGY` (falsifying assignment proves NO), `UNSAT` |
| **$\mathcal{NP}$-Hard** | NP-Hard | Problems $H$ (not necessarily decision problems or in $\mathcal{NP}$) such that every problem $L \in \mathcal{NP}$ reduces to $H$ in polynomial time ($L \le_p H$). | `SAT`, `TSP` optimization, Halting Problem |
| **$\mathcal{NP}$-Complete** | NP-Complete ($\mathcal{NPC}$) | Decision problems $X$ such that (1) $X \in \mathcal{NP}$ and (2) $X$ is $\mathcal{NP}$-hard. | `SAT`, `3-SAT`, `VERTEX-COVER`, `HAMILTONIAN-CYCLE` |

```mermaid
flowchart TD
    A["Decision Problem L"] --> B{"Solvable in Polynomial Time?"}
    B -->|"Yes"| C["In P (and NP)"]
    B -->|"No or Unknown"| D{"Verifiable in Polynomial Time?"}
    D -->|"Yes"| E["In NP"]
    D -->|"No"| F["Outside NP"]
    E --> G{"All NP Problems Reduce to L?"}
    G -->|"Yes"| H["NP-Complete (and NP-Hard)"]
    G -->|"No or Unknown"| I["In NP (Not Proven NP-Complete)"]
    F --> J{"All NP Problems Reduce to L?"}
    J -->|"Yes"| K["NP-Hard Only (e.g., Halting Problem)"]
```

### Inclusion Relationships

- **$\mathcal{P} \subseteq \mathcal{NP}$:** Every problem solvable in polynomial time is trivially verifiable in polynomial time (ignore the certificate and re-solve from scratch).
- **$\mathcal{NPC} = \mathcal{NP} \cap \mathcal{NP}\text{-Hard}$:** Every $\mathcal{NP}$-complete problem is $\mathcal{NP}$-hard, but not every $\mathcal{NP}$-hard problem is $\mathcal{NP}$-complete (for example, the Halting Problem is $\mathcal{NP}$-hard yet undecidable, so it cannot belong to $\mathcal{NP}$).
- **The $\mathcal{P}$ vs. $\mathcal{NP}$ Question:** Whether $\mathcal{P} = \mathcal{NP}$ or $\mathcal{P} \neq \mathcal{NP}$ remains unresolved. If any single $\mathcal{NP}$-complete problem is solved in polynomial time, then $\mathcal{P} = \mathcal{NP}$. Conversely, if $\mathcal{P} \neq \mathcal{NP}$, then no $\mathcal{NP}$-complete problem admits a polynomial-time algorithm.

---

## Polynomial-Time Reductions ($\le_p$)

A decision problem $Y$ is **polynomial-time many-one reducible** to a decision problem $X$, written:

$$Y \le_p X$$

if there exists a polynomial-time computable function $f$ that maps every instance $y$ of $Y$ to an instance $f(y)$ of $X$ such that:

$$y \in Y \iff f(y) \in X$$

where $y \in Y$ denotes that $y$ is a YES-instance of $Y$, $f(y) \in X$ denotes that the transformed instance is a YES-instance of $X$, and computing $f(y)$ takes time $O(|y|^k)$ for some constant $k$.

**Use case:** Reductions transfer upper bounds downward (proving tractability) and lower bounds upward (proving hardness).

```python
# Conceptual template for deciding problem Y using a solver for X via reduction Y <=_p X
# Time Complexity: O(T_f(n) + T_X(poly(n))) where T_f(n) is polynomial in n = |y|
# Space Complexity: O(poly(n)) to store the transformed instance x
def decide_Y(instance_y):
    # Step 1: Transform instance of Y into an equivalent instance of X in polynomial time
    instance_x = polynomial_transform_f(instance_y)

    # Step 2: Delegate to a decision algorithm for X
    # Correctness relies on: y is YES for Y <==> instance_x is YES for X
    return decide_X(instance_x)
```

### Implications of Reduction Direction

Read $Y \le_p X$ as "$Y$ is no harder than $X$" (up to polynomial overhead).

| Given Fact | Valid Conclusion | Invalid Conclusion (Trap) |
| :--- | :--- | :--- |
| $Y \le_p X$ and $X \in \mathcal{P}$ | $Y \in \mathcal{P}$ | — |
| $Y \le_p X$ and $Y$ is $\mathcal{NP}$-hard | $X$ is $\mathcal{NP}$-hard | — |
| $Y \le_p X$, $Y \in \mathcal{P}$, $X \in \mathcal{NP}$ | None about $X \in \mathcal{P}$ | Assuming $X \in \mathcal{P}$ (direction is backwards) |
| $Y \le_p X$, $Y \in \mathcal{NP}$, $X$ is $\mathcal{NP}$-complete | Nothing new about $Y$ (already holds for every $Y \in \mathcal{NP}$ by definition) | Assuming $Y$ is $\mathcal{NP}$-complete or $Y \in \mathcal{P}$ |

### Two-Step Recipe to Prove a Problem $X$ is $\mathcal{NP}$-Complete

1. **Show $X \in \mathcal{NP}$:** Specify a polynomial-size certificate for any YES-instance and describe a polynomial-time verification algorithm.
2. **Show $X$ is $\mathcal{NP}$-hard:** Select a known $\mathcal{NP}$-complete problem $Y$ (such as `3-SAT`) and construct a polynomial-time reduction $Y \le_p X$ (proving both polynomial runtime and the "if and only if" equivalence condition).

---

## Canonical Reduction Chains & Classic $\mathcal{NP}$-Complete Problems

### 1. The Cook-Levin Theorem (Origin of $\mathcal{NP}$-Completeness)

Stephen Cook (1971) and Leonid Levin (1973) proved directly that `SAT` (Boolean Satisfiability of an arbitrary propositional formula $\phi$) is $\mathcal{NP}$-complete by encoding the execution tableau of any nondeterministic polynomial-time Turing machine as a polynomial-size Boolean CNF formula. Restricting clauses to at most 3 literals gives `3-SAT`, which remains $\mathcal{NP}$-complete, whereas `2-SAT` is solvable in linear $O(V + E)$ time via implication graphs and strongly connected components (SCCs).

### 2. Graph Reductions Showcase

- **$\text{3-SAT} \le_p \text{CLIQUE}$:** For each clause $C_r = (\ell_{r,1} \lor \ell_{r,2} \lor \ell_{r,3})$, create 3 vertices in group $V_r$. Connect vertices in distinct clause groups unless one is the negation of the other ($x_i$ vs. $\neg x_i$). The formula has a satisfying assignment if and only if the graph has a clique of size $k$ (the number of clauses).
- **$\text{CLIQUE} \le_p \text{INDEPENDENT-SET}$:** An undirected graph $G$ has a clique of size $k$ if and only if its complement graph $\overline{G}$ (containing edges absent in $G$) has an independent set of size $k$.
- **$\text{INDEPENDENT-SET} \le_p \text{VERTEX-COVER}$:** In any graph $G = (V, E)$, a subset $S \subseteq V$ is an independent set if and only if $V \setminus S$ is a vertex cover — hence $G$ has an independent set of size $k$ if and only if $G$ has a vertex cover of size $|V| - k$.

```mermaid
flowchart TD
    SAT["Cook-Levin Theorem: SAT and 3-SAT"] --> CLIQUE["CLIQUE via Clause Gadgets"]
    CLIQUE --> IND["INDEPENDENT-SET via Complement Graph"]
    IND --> VC["VERTEX-COVER via Complement Vertices"]
    SAT --> SUBSET["SUBSET-SUM via Base-10 Digits"]
    VC --> HC["HAMILTONIAN-CYCLE via Edge Selectors"]
    HC --> TSP["TSP-DEC via Complete Weighted Graph"]
```

---

## Key Problems and Resolved vs. Open Status

| Problem | Known Status | Notes |
| :--- | :--- | :--- |
| **PRIMES** (Deciding if an integer $n$ is prime) | In $\mathcal{P}$ (Resolved: True) | Proven in 2002 by the AKS primality test in time polynomial in $\log n$ (the bit-length of $n$). |
| **SAT / 3-SAT** (Boolean satisfiability) | $\mathcal{NP}$-Complete; in $\mathcal{P}$ is **Not resolved yet** | Cook-Levin Theorem proved `SAT` is $\mathcal{NP}$-complete; polynomial-time solvability is equivalent to $\mathcal{P} = \mathcal{NP}$. |
| **Maximum Spanning Tree Decision** (Spanning tree of weight $> k$) | In $\mathcal{P}$; whether $\mathcal{NP}$-complete is **Not resolved yet** | Solvable in polynomial time by negating edge weights and running Prim's or Kruskal's. However, if $\mathcal{P} = \mathcal{NP}$, every nontrivial problem in $\mathcal{P}$ is $\mathcal{NP}$-complete. |
| **Shortest Simple Path (General Graphs)** | **Not resolved yet** whether in $\mathcal{P}$ | With non-negative weights, Dijkstra runs in polynomial time; with negative weights and no negative cycles, Bellman-Ford runs in polynomial time. In general graphs with negative cycles, finding a shortest *simple* path is $\mathcal{NP}$-hard (reducible from Hamiltonian Path). |
| **Halting Problem** | $\mathcal{NP}$-Hard, not $\mathcal{NP}$-Complete | Undecidable, so it does not belong to $\mathcal{NP}$. |

---

## Algorithmic Coping Strategies for Intractable Problems

When encountering an $\mathcal{NP}$-complete or $\mathcal{NP}$-hard problem in practice, engineers rely on four principal strategies:

1. **Special-Case Restriction:** Restrict the input structure so the problem falls into $\mathcal{P}$ (e.g., `2-SAT` in $O(V + E)$ via SCCs; `VERTEX-COVER` on trees or bipartite graphs in polynomial time by Kőnig's theorem).
2. **Pseudo-Polynomial Time & Bit-Length Awareness:** 0/1 Knapsack runs in $O(nW)$, which is polynomial in the numeric capacity $W$ but exponential in its bit-encoding length $b = \lceil \log_2 W \rceil$ (**weakly $\mathcal{NP}$-complete**), unlike **strongly $\mathcal{NP}$-complete** problems such as `TSP`.
3. **Approximation Algorithms:** Compute a provably near-optimal solution in polynomial time — for example, `VERTEX-COVER` admits an $O(V + E)$ **2-approximation** by taking both endpoints of every edge in a maximal matching, and Metric `TSP` admits a $1.5$-approximation via Christofides' algorithm.
4. **Exact Pruning & Parameterization:** **Branch-and-Bound**, **Backtracking with constraint propagation**, and **Fixed-Parameter Tractable (FPT)** algorithms isolate exponential growth strictly to a small parameter $k$ (e.g., $O(2^k \cdot n)$).

---

## Common Pitfalls

- **Misreading $\mathcal{NP}$ as "Non-Polynomial":** $\mathcal{NP}$ stands for **Non-Deterministic Polynomial** time. Every problem in $\mathcal{P}$ is also in $\mathcal{NP}$.
- **Equating $\mathcal{NP}$-hard with $\mathcal{NP}$-complete:** An $\mathcal{NP}$-hard problem does not have to belong to $\mathcal{NP}$. Only problems in both $\mathcal{NP}$ and $\mathcal{NP}$-hard are $\mathcal{NP}$-complete.
- **Assuming "in $\mathcal{P}$" proves "not $\mathcal{NP}$-complete":** Under the unresolved hypothesis $\mathcal{P} = \mathcal{NP}$, every nontrivial language in $\mathcal{P}$ is $\mathcal{NP}$-complete. Until $\mathcal{P} \neq \mathcal{NP}$ is proven, claiming a nontrivial problem in $\mathcal{P}$ is not $\mathcal{NP}$-complete is formally open.
- **Reversing the reduction direction:** To prove $X$ is $\mathcal{NP}$-hard, you must reduce a **known** $\mathcal{NP}$-complete problem $Y$ to $X$ ($Y \le_p X$), never $X \le_p Y$.

---

## Multiple Choice Questions

1. What does the complexity class name $\mathcal{NP}$ stand for?
    - **A)** Non-polynomial time
    - **B)** Non-deterministic polynomial time
    - **C)** Nearly polynomial time
    - **D)** Nested polynomial time

2. Suppose problem $X$ is $\mathcal{NP}$-complete and problem $Y \in \mathcal{NP}$. If there exists a polynomial-time reduction from $Y$ to $X$ ($Y \le_p X$), what can be concluded about $Y$?
    - **A)** $Y$ is also $\mathcal{NP}$-complete
    - **B)** $Y$ belongs to $\mathcal{P}$
    - **C)** Nothing new beyond $Y \in \mathcal{NP}$
    - **D)** $Y$ is undecidable

3. Which of the following statements about $\mathcal{NP}$-complete and $\mathcal{NP}$-hard problems is ALWAYS true?
    - **A)** Every $\mathcal{NP}$-complete problem is also $\mathcal{NP}$-hard
    - **B)** Every $\mathcal{NP}$-hard problem is also $\mathcal{NP}$-complete
    - **C)** Every $\mathcal{NP}$-hard problem belongs to $\mathcal{NP}$
    - **D)** No $\mathcal{NP}$-complete problem can ever belong to $\mathcal{P}$

4. Suppose $Y \in \mathcal{P}$, $X \in \mathcal{NP}$, and there is a polynomial-time reduction $X \le_p Y$. Which conclusion follows directly?
    - **A)** $Y$ is $\mathcal{NP}$-complete
    - **B)** $\mathcal{P} \neq \mathcal{NP}$
    - **C)** $X$ is $\mathcal{NP}$-hard
    - **D)** $X \in \mathcal{P}$

5. Why is the statement "Deciding whether a weighted graph has a spanning tree of weight larger than $k$ is $\mathcal{NP}$-complete" formally unresolved rather than unconditionally false?
    - **A)** No polynomial-time algorithm is known for finding a maximum spanning tree
    - **B)** The problem is a nontrivial problem in $\mathcal{P}$, which would be $\mathcal{NP}$-complete if $\mathcal{P} = \mathcal{NP}$
    - **C)** Spanning tree problems are optimization problems and cannot be converted to decision problems
    - **D)** Negating edge weights causes Kruskal's algorithm to run in exponential time

6. To prove that a new decision problem $X$ is $\mathcal{NP}$-complete, which two steps are required?
    - **A)** Show $X \in \mathcal{P}$ and reduce $X \le_p \text{3-SAT}$
    - **B)** Show $X \notin \mathcal{P}$ and reduce $\text{3-SAT} \le_p X$
    - **C)** Show $X \in \mathcal{NP}$ and reduce a known $\mathcal{NP}$-complete problem $Y \le_p X$
    - **D)** Show $X \in \mathcal{NP}$ and reduce $X \le_p Y$ for a known $\mathcal{NP}$-complete problem $Y$

7. [MSQ] Which of the following statements accurately contrast `2-SAT` and `3-SAT`, and explain the role of the Cook-Levin Theorem? (Select all that apply)
    - **A)** The Cook-Levin Theorem proved directly from Turing machine computation tableaus that `SAT` is $\mathcal{NP}$-complete
    - **B)** `2-SAT` is solvable in linear $O(V + E)$ time via implication graphs and strongly connected components
    - **C)** Both `2-SAT` and `3-SAT` are $\mathcal{NP}$-complete, while `1-SAT` is in $\mathcal{P}$
    - **D)** `3-SAT` remains $\mathcal{NP}$-complete even though each clause is restricted to at most three literals

8. [INPUT] An undirected graph $G = (V, E)$ with $|V| = 14$ vertices has a maximum independent set of size $5$. Using the complement relationship between `INDEPENDENT-SET` and `VERTEX-COVER`, what is the size of its minimum vertex cover?

9. Why is the $\Theta(nW)$ Dynamic Programming algorithm for 0/1 Knapsack classified as pseudo-polynomial rather than truly polynomial?
    - **A)** Sorting item weights requires $O(n^2)$ preprocessing time
    - **B)** The capacity $W$ can be exponential in the number of bits $b = \lceil \log_2 W \rceil$ needed to encode $W$ in the input
    - **C)** The recurrence depends on floating-point rounding over item densities
    - **D)** The state space collapses to $O(1)$ whenever $W$ is odd

10. Which polynomial-time approximation guarantee holds for `VERTEX-COVER` by selecting both endpoints of every edge in an arbitrary maximal matching?
    - **A)** An exact optimal solution in $O(V + E)$ time on all general graphs
    - **B)** A $2$-approximation in $O(V + E)$ time
    - **C)** A $\log |V|$-approximation requiring exponential space
    - **D)** A $1.5$-approximation via Christofides' matching tour

### Answer Key & Explanations

1. **B)** $\mathcal{NP}$ stands for Non-deterministic Polynomial time — decision problems solvable in polynomial time by a non-deterministic Turing machine (equivalently, verifiable in polynomial time deterministically). A is the most common misconception; $\mathcal{P} \subseteq \mathcal{NP}$, so $\mathcal{NP}$ contains polynomial-time problems. C and D are fabricated terms.

2. **C)** By definition of $\mathcal{NP}$-completeness, every problem in $\mathcal{NP}$ already has a polynomial-time reduction to any $\mathcal{NP}$-complete problem $X$. Therefore, knowing $Y \le_p X$ gives no new information about whether $Y$ is $\mathcal{NP}$-complete (A) or in $\mathcal{P}$ (B), and since $Y \in \mathcal{NP}$, $Y$ is decidable (ruling out D).

3. **A)** By definition, $\mathcal{NP}$-complete means both in $\mathcal{NP}$ and $\mathcal{NP}$-hard, so every $\mathcal{NP}$-complete problem is necessarily $\mathcal{NP}$-hard. B and C are false because problems like the Halting Problem are $\mathcal{NP}$-hard without being in $\mathcal{NP}$. D is false because it is unresolved whether $\mathcal{P} = \mathcal{NP}$; if they are equal, all $\mathcal{NP}$-complete problems are in $\mathcal{P}$.

4. **D)** Since $X \le_p Y$, we can solve any instance of $X$ by transforming it in polynomial time into an instance of $Y$ and running $Y$'s polynomial-time algorithm, placing $X \in \mathcal{P}$. Reducing $X$ to $Y$ does not make $Y$ $\mathcal{NP}$-complete (A) or $X$ $\mathcal{NP}$-hard (C), and it does not resolve $\mathcal{P}$ vs. $\mathcal{NP}$ (B).

5. **B)** Maximum Spanning Tree is solvable in polynomial time (negate edge weights and apply Prim's or Kruskal's), so A and D are false, and the prompt already states the decision version, so C is false. Because any nontrivial language in $\mathcal{P}$ becomes $\mathcal{NP}$-complete if $\mathcal{P} = \mathcal{NP}$, proving it is *not* $\mathcal{NP}$-complete is equivalent to proving $\mathcal{P} \neq \mathcal{NP}$.

6. **C)** Proving $\mathcal{NP}$-completeness requires showing both membership in $\mathcal{NP}$ and $\mathcal{NP}$-hardness via a polynomial-time reduction from a known $\mathcal{NP}$-complete problem $Y$ to $X$ ($Y \le_p X$). A and D reverse the reduction direction (showing $X \le_p Y$ only proves $X$ is no harder than $Y$), and B replaces $X \in \mathcal{NP}$ with $X \notin \mathcal{P}$, which cannot be proven without solving $\mathcal{P} \neq \mathcal{NP}$.

7. **A, B, D)** Cook and Levin proved `SAT` is $\mathcal{NP}$-complete directly from Turing machine computation tableaus (A), `3-SAT` preserves $\mathcal{NP}$-completeness (D), and `2-SAT` reduces to implication-graph SCC reachability in $O(V + E)$ time (B). C is false because `2-SAT` is in $\mathcal{P}$, not $\mathcal{NP}$-complete.

8. **[9; 9 vertices]** In any graph $G = (V, E)$, $S$ is an independent set of size $k$ if and only if $V \setminus S$ is a vertex cover of size $|V| - k$. Hence the minimum vertex cover has size $14 - 5 = 9$.

9. **B)** Algorithmic complexity is measured with respect to input encoding bit-length. Since a capacity $W$ encoded in binary requires $b = \lceil \log_2 W \rceil$ bits, $W = \Theta(2^b)$ is exponential in $b$, making $\Theta(nW)$ pseudo-polynomial. A, C, and D mischaracterize the DP complexity and data types.

10. **B)** Any optimal vertex cover must contain at least one endpoint from every disjoint edge in a maximal matching; picking both endpoints of each edge in the matching finds a valid cover of size at most $2 \cdot \text{OPT}$ in $O(V + E)$ time. A overstates exactness (Vertex Cover is $\mathcal{NP}$-hard on general graphs), C misstates the guarantee, and D describes Christofides' algorithm for Metric TSP.

## References & Navigation

- **Previous Topic:** [[Greedy Algorithms Introduction]]
- **Next Topic:** [[[REV] CSALGCM Comprehensive Finals Reviewer]]
- **Related Notes:** [[Complexity Analysis]], [[Divide and Conquer Introduction]], [[Dynamic Programming Introduction]], [[[QZ] Evaluation of Algorithms]], [[[QZ] Minimum Spanning Tree]], [[[QZ] Recurrence Relations]]
