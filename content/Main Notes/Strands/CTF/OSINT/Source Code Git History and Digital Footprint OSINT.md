---
id: ctf_osint_source_code_git_footprint
type: note
strand: CTF
category: OSINT
topic: "Source Code Git History and Digital Footprint OSINT"
status: completed
---

# Source Code Git History and Digital Footprint OSINT

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[OSINT]] #[[Git Forensics]] #[[Digital Footprint]] #[[Threat Intelligence]]

---

## 1. Git Object Model and Historical Persistence

Git stores repository history as an immutable, content-addressed Directed Acyclic Graph (DAG) composed of `blob`, `tree`, `commit`, and `tag` objects indexed by cryptographic digests. Because commits snapshot repository state rather than overwriting prior blobs, deleting a sensitive file in a subsequent commit does not remove its underlying object from history.

- **Reachable vs. Unreachable Objects**: Branch heads, tags, and local reflogs maintain pointers to commit graphs. Even after a branch is rebased or reset, dangling commits and blobs remain present in the local object database until explicit garbage collection (`git gc`) prunes expired objects.
- **Metadata Integrity**: Every commit records author name, author email, committer identity, parent hashes, and timestamp offsets. These fields persist independently of current repository permissions or display profiles.

```mermaid
flowchart TD
    A["Source Repository State"] --> B["Commit DAG and Object Store"]
    A --> C["Hosting Platform Metadata"]
    B --> D["Historical Blobs and Reflogs"]
    C --> E["Author Emails and Key UIDs"]
    D --> F["Exposure and Leakage Assessment"]
    E --> F
    F --> G["Credential Rotation and Secret Hygiene"]
```

---

## 2. Hosting Metadata and Cross-Platform Correlation

Public code hosting platforms expose structured metadata alongside source diffs, including commit patch headers, public activity feeds, and cryptographic signing key User IDs (UIDs).

- **Identity Normalization and Hashing**: Third-party avatar services derive deterministic identifiers from normalized (lowercased, whitespace-trimmed) email addresses. Reusing a single corporate or personal email across code commits and public services links otherwise separate accounts.
- **Temporal and Behavioral Signals**: Timezone offsets embedded in commit headers and aggregate activity windows reflect local development environments, though automated CI runners and container defaults (`UTC`) frequently introduce noise.
- **Disambiguation Discipline**: Low-entropy handles and common names generate high false-positive rates across platforms. Attribution requires corroborating cryptographic or structural signals (such as shared signing keys or verified domain ownership) rather than relying on username similarity alone.

---

## 3. Defensive Secret Hygiene and Remediation

Preventing credential leakage in version control requires layered architectural controls rather than post-hoc deletion:

- **Credential Revocation First**: Once a secret reaches a public or shared remote repository, treat it as permanently compromised. Immediately rotate and revoke the credential before attempting history rewrites, because forks, mirrors, and cached clones retain prior commits.
- **Automated Pre-Commit Guardrails**: Integrate secret scanning hooks and CI policy gates to block API tokens, private keys, and unintended personal email addresses from entering the commit graph.
- **Identity Isolation**: Configure dedicated noreply commit addresses and separate signing keys per organizational trust boundary.

### Defensive Repository Hygiene Checks

```bash
# Enforce local commit identity hygiene and run a non-destructive secret scan before push
git config --local user.email "noreply@example.internal"
gitleaks detect --source . --no-banner --redact
```

```python
import re
from typing import Iterable

DISALLOWED_DOMAINS = {"personal-example.invalid"}
EMAIL_RE = re.compile(r"^[^@\s]+@([^@\s]+)$")


def validate_commit_authors(author_emails: Iterable[str], allowed_domain: str) -> list[str]:
    """Flag commit author addresses that violate repository identity isolation policy."""
    violations: list[str] = []
    for raw in author_emails:
        normalized = raw.strip().lower()
        match = EMAIL_RE.match(normalized)
        if not match:
            violations.append(f"Malformed author email: {normalized}")
            continue
        domain = match.group(1)
        if domain in DISALLOWED_DOMAINS or domain != allowed_domain.lower():
            violations.append(f"Policy mismatch for domain: {domain}")
    return violations
```

---

## 4. Tactical Architecture Notes

> [!tip] 60-Second Triage Pipeline
> Audit repository exposure from the inside out: inspect commit identity consistency across branches, verify whether secret-scanning pre-commit controls are active, and check for detached or archived tags that preserve deprecated configuration files.

> [!warning] Classic CTF Pitfall
> Assuming that deleting a secret in a follow-up commit remediates exposure is a critical operational error. In Git's immutable object model, prior commits remain accessible in history, forks, and platform caches until the credential itself is revoked and rotated.

> [!example] Worked Artifact Reconstruction
> Git metadata leakage stems from the persistence of content-addressed objects and unnormalized developer identities across distributed clones. When a developer commits an environment file and removes it in a subsequent commit, the original blob stays anchored in the commit DAG while commit headers retain author metadata. Effective remediation pairs immediate credential invalidation with automated CI secret scanning and noreply identity policies.

---

## Multiple Choice Questions

1. Why does removing a committed API key in a newer commit fail to neutralize the secret?
    - **A)** Git preserves prior blobs and commits in its immutable DAG, leaving the original key retrievable in history, packfiles, and existing clones
    - **B)** Git encrypts deleted files using the repository's branch name as a reversible symmetric key
    - **C)** Removing a file automatically publishes it to the repository's `.gitignore` index
    - **D)** Only annotated tags are stored as content-addressed objects in Git

2. [MSQ] Which controls directly reduce identity and secret leakage in public repositories? (Select all that apply)
    - **A)** Rotating and revoking exposed credentials immediately upon detection
    - **B)** Configuring platform noreply email addresses for public commit authorship
    - **C)** Enforcing automated secret-scanning gates (`gitleaks` / `trufflehog`) in pre-commit hooks and CI pipelines
    - **D)** Appending sensitive `.env` values to commit messages instead of tracked files

3. [INPUT] What immutable graph structure does Git use to link commits to their parent revisions (give the standard 3-letter acronym or full name)?

4. [BLANK] Complete the Git object and defensive control mapping below:

| Git Concept | Primary Security Implication |
| :--- | :--- |
| `Blob Object` | {{1}} |
| `Credential Rotation` | {{2}} |

5. Why are low-entropy usernames insufficient on their own for cross-platform attribution?
    - **A)** Common handles collide across unrelated individuals, producing false positives without independent cryptographic, email, or domain corroboration
    - **B)** Hosting platforms randomly permute usernames every 24 hours
    - **C)** Cryptographic hashes of email addresses always collide for identical usernames
    - **D)** Git strips all username metadata during HTTPS clone operations

6. Which `git` command searches across all reachable history for commits that added or removed occurrences of a specific literal string such as `"ENGRAM{"`?
    - **A)** `git log --all -S "ENGRAM{" -p`
    - **B)** `git status --ignored`
    - **C)** `git init --bare`
    - **D)** `git clean -fdx`

7. Why can `git fsck --full --unreachable` followed by `git cat-file -p <hash>` recover data that does not appear in `git log --all`?
    - **A)** Unreferenced or dangling commits and blobs from forced pushes, resets, or dropped stashes remain inside `.git/objects/` until garbage collection (`git gc --prune=now`) removes them
    - **B)** `git fsck` connects to remote DNS servers to download deleted branches
    - **C)** `git cat-file` brute-forces SHA-1 collisions on remote GitHub servers
    - **D)** `git log --all` hides every commit authored on a non-UTC timezone

8. [INPUT] What URL suffix appended to a public GitHub commit URL (e.g., `https://github.com/org/repo/commit/<sha>`) returns the raw unified diff including the `From: Name <email>` header?

9. Why must an analyst trim whitespace, convert to lowercase, and omit any trailing newline (`printf '%s' "user@example.com" | md5sum`) before matching a Gravatar hash?
    - **A)** Gravatar specifies canonical lowercase trimmed email strings without `\n`; an extra newline or uppercase letter completely alters the MD5/SHA-256 digest via the avalanche effect
    - **B)** `md5sum` rejects lowercase ASCII characters unless piped through `printf`
    - **C)** Gravatar encrypts emails using AES-CBC with a newline IV
    - **D)** Trailing newlines truncate MD5 output from 32 hex characters to 16

10. [MSQ] Which signals inside a repository's public commit log can corroborate an author's operational profile or identity across accounts? (Select all that apply)
    - **A)** Embedded GPG signature key IDs and UIDs inspectable via `gpg --show-keys`
    - **B)** Consistent commit author/committer email addresses exposed in `.patch` headers or public Events API payloads
    - **C)** Recurring UTC timezone offsets (e.g., `+0800`) and commit-hour histograms
    - **D)** Random TCP ephemeral source port numbers used by `git push`

### Answer Key & Explanations

1. **A)** Every Git commit references immutable content-addressed tree and blob hashes in a Directed Acyclic Graph; deleting a file in a later commit adds a new tree without erasing earlier blobs from history or clones. B, C, and D are false.
2. **A, B, C)** Immediate credential revocation/rotation, platform noreply commit emails, and automated CI/pre-commit secret scanners prevent and contain leakage. D leaks secrets directly into commit metadata.
3. **[DAG; Directed Acyclic Graph]** Git links commit objects via parent hashes into a content-addressed Directed Acyclic Graph (DAG).
4. **[1: Immutable file content snapshot/Stores raw file content in history; 2: Invalidates exposed secrets/Neutralizes leaked keys]** Blob objects retain exact file snapshots in Git history even after deletion, and credential rotation/revocation is the only control that neutralizes an already-exposed secret.
5. **A)** Short or common handles are frequently registered by different people on different services; rigorous OSINT requires corroborating independent selectors (PGP keys, verified domains, commit emails, or Gravatar hashes). B, C, and D are false.
6. **A)** `git log --all -S "<string>" -p` runs Git's pickaxe search across all refs to locate commits whose diff count of `<string>` changed and prints the patches. B, C, and D do not search commit history.
7. **A)** Operations like `git reset --hard`, rebases, or dropped stashes leave unreachable objects in `.git/objects/` until expiration and garbage collection; `git fsck --unreachable` lists them for inspection via `git cat-file -p`. B, C, and D are false.
8. **[.patch; patch]** Appending `.patch` to a GitHub commit URL renders the `git format-patch` email header containing the exact author name and email address.
9. **A)** Because cryptographic hashes exhibit full avalanche sensitivity, even a single uppercase character or trailing `\n` from `echo` yields a completely different Gravatar digest. B, C, and D are false.
10. **A, B, C)** GPG key UIDs, commit email headers, and commit timezone/activity distributions are persistent public metadata signals in Git. D is false because TCP source ports are never recorded in Git commit objects.

## References & Navigation

- **Previous Topic:** [[Infrastructure Domain DNS and Certificate OSINT]]
- **Next Topic:** [[Encoding Esoteric Formats and Barcode Recovery]]
- **Related Notes:** [[OSINT Methodology and Selector Pivoting]], [[Infrastructure Domain DNS and Certificate OSINT]], [[Archive Disk Memory and Log Forensics]], [[Information Gathering and Reconnaissance]]
- **External References:** Git Internals Documentation (Git Objects & Packfiles), OWASP Secrets Management Cheat Sheet
