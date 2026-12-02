---
id: ctf_osint_methodology_selector_pivoting
type: note
strand: CTF
category: OSINT
topic: "OSINT Methodology and Selector Pivoting"
status: completed
---

# OSINT Methodology and Selector Pivoting

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[OSINT]] #[[Information Gathering]] #[[Reconnaissance]] #[[Digital Forensics]]

---

## Overview

Open Source Intelligence (OSINT) systematically collects, correlates, and verifies publicly accessible information to answer investigative questions without active intrusion or unauthorized access. Rather than brute-forcing credentials or probing private systems, analysts extract explicit and implicit **selectors** (usernames, emails, domains, public commits, certificates, and archived pages) and pivot iteratively across independent records. Grounded in [[Information Gathering and Reconnaissance]], rigorous OSINT workflows require strict passive-only rules of engagement, disciplined evidence logging, and independent multi-signal corroboration before concluding identity or attribution.

## Ethical Constraints and Operational Discipline

Authorized OSINT exercises obey strict boundaries:
1. **Passive Public Observation Only:** Inspect only open web resources, DNS records, public code repositories, and cached snapshots; never attempt unauthorized logins, credential stuffing, or social engineering against private individuals.
2. **Search Engine Hygiene (`&udm=14`):** In zero-AI assessment environments, append `&udm=14` to Google search URLs (`https://www.google.com/search?q=%s&udm=14`) to return pure web results without synthesized AI summaries, and cross-check primary vendor/DNS sources directly.
3. **Two-Signal Verification Rule:** Never assert a match from a single username or photo hit alone. Confirm identity or infrastructure ownership through at least two independent corroborating signals (such as matching bio link + commit author email, or certificate SAN + DNS TXT record).

## The Iterative Selector Pivoting Loop

Every OSINT investigation begins by extracting initial **selectors** across six core classes—**Legal Name**, **Handles/Aliases**, **Photographs/Media**, **Locations**, **Phone Numbers**, and **Email Addresses**—and cycling each discovery back into targeted queries:

```mermaid
flowchart LR
    A["Initial Prompt & Seed Selectors"] --> B["Exact Phrase & Search Operator Dorking"]
    B --> C["Handle / Email / Bio Correlation"]
    C --> D["Domain, DNS, Certs & Historical Archives"]
    D --> E["Source Code / Commit History Metadata"]
    E --> F{"Two Independent Signals Match?"}
    F -->|No| B
    F -->|Yes| G["Document Provenance, URL & UTC Timestamp"]
```

## Advanced Search Operators (Dorking)

Plain keyword searches return high false-positive noise. Combining search operators narrows public indexes to exact hosts, document formats, and publication windows:

| Operator | Functional Scope | Diagnostic Example |
| :--- | :--- | :--- |
| `"exact phrase"` | Forces verbatim token order | `"example_handle" "conference"` |
| `-excluded` | Suppresses noisy domains or keywords | `"security_term" -pinterest` |
| `site:` | Restricts scope to a domain or TLD | `site:example.edu filetype:pdf "report"` |
| `filetype:` | Matches specific document extensions | `site:example.org filetype:xlsx` |
| `intitle:` | Matches words inside HTML `<title>` | `intitle:"index of" "archive"` |
| `inurl:` | Matches substrings inside URL paths | `inurl:changelog OR inurl:backup` |
| `before:` / `after:` | Bounds indexed publish dates | `"advisory" after:2024-01-01 before:2025-01-01` |

## Username, Email, Domain, and Code Pivots

### Handle & Email Pivoting

- **Cross-Platform Handles:** Tools like `sherlock` or `whatsmyname` query public profile endpoints for username reuse. Once a profile matches, read bios, pinned posts, alt text, and avatar hashes—then reverse-image search avatars to discover linked accounts operating under completely different aliases.
- **Email & Gravatar Correlation:** Searching quoted email strings alongside MD5-hashed Gravatar lookups (`https://www.gravatar.com/avatar/<md5_lowercase_trimmed_email>`) frequently connects an email address to public developer profiles or blog authors without ever touching private mail servers.

### Domain, DNS, Certificate Transparency, and Web Archives

Public internet infrastructure leaves immutable historical trails across WHOIS registries, DNS records, Certificate Transparency (CT) logs, and web snapshots:

```bash
# Domain registration, nameservers, and DNS TXT/MX/SPF records
whois example.org
dig +short TXT example.org
dig +short MX example.org
dig +short -x 93.184.216.34                # Reverse PTR lookup

# Query Certificate Transparency (crt.sh) for historical subdomains
curl -s "https://crt.sh/?q=%25.example.org&output=json" | head -c 500

# Query Wayback Machine CDX index for archived URL paths on a domain
curl -s "https://web.archive.org/cdx/search/cdx?url=example.org/*&output=txt" | head -n 20
```

Look closely at **TXT records** (often storing verification strings or lab flags), underscore-prefixed subdomains in `crt.sh`, and **Wayback Machine** snapshot diffs (`web.archive.org` or `archive.ph`) that preserve deleted "About", "Team", or documentation pages.

### Public Repository History (`.patch` and `git log`)

In developer OSINT, public Git commits preserve author metadata and removed files across branch history:
- Appending `.patch` to a public GitHub commit URL displays raw email headers (`From: Name <email@domain>`) embedded inside the git commit object.
- Inspecting full patch histories (`git log --all -p`) recovers secrets, domains, or contact details deleted in later commits.

> [!tip] 60-Second Triage Pipeline
> Run passive DNS, deduplicated Certificate Transparency SAN extraction, Wayback CDX path listing, and exact Gravatar MD5 hashing in one sweep before opening manual browser tabs:
>
> ```bash
> # 1. Passive DNS records (TXT, MX, NS, A, AAAA)
> for r in TXT MX NS A AAAA; do echo "== $r =="; dig +short "$r" example.org; done
>
> # 2. Deduplicate every historical SAN hostname from crt.sh JSON
> curl -s "https://crt.sh/?q=%25.example.org&output=json" \
>   | jq -r '.[].name_value' | tr '\n' '\n' | sed 's/^\*\.//' | sort -u
>
> # 3. List unique archived URLs from Wayback Machine CDX
> curl -s "https://web.archive.org/cdx/search/cdx?url=example.org/*&output=json&fl=original&collapse=urlkey" | jq -r '.[1:][] | .[0]'
>
> # 4. Exact lowercase Gravatar MD5 (use printf, never echo, to avoid trailing \n)
> printf '%s' "user@example.org" | tr '[:upper:]' '[:lower:]' | md5sum
> ```

> [!warning] Classic CTF Pitfall
> **Gravatar Newline/Case Traps and Expired CT SAN Blind Spots:**
> - Running `echo "Alice@Example.com" | md5sum` hashes uppercase characters *and* appends a trailing `\n` (`0x0A`), producing a completely invalid Gravatar digest that silently returns the default silhouette instead of the target's linked avatar. Always strip whitespace, lowercase, and hash with `printf '%s'`.
> - Filtering `crt.sh` only for *active* certificates hides legacy staging subdomains and custom Subject Alternative Names (SANs) issued on expired or revoked certificates that still resolve in DNS `TXT` records or appear in Wayback Machine archives.

> [!example] Worked Artifact Reconstruction
> **Scenario:** A CTF prompt gives only a developer handle `mira_v0x` and asks for a hidden deployment token tied to her domain.
> 1. **Handle to Commit `.patch` Pivot:** Querying `site:github.com "mira_v0x"` locates a public repository commit. Appending `.patch` to the commit URL exposes `From: Mira Reyes <mira.r@engram-lab.test>`.
> 2. **Email Corroboration & CT Pivot:** Hashing the lowercase trimmed email yields `printf '%s' "mira.r@engram-lab.test" | md5sum` -> `75b8da313b3ace422c04b5f822d7f10e` (confirming her Gravatar bio), while querying `crt.sh` for `%25.engram-lab.test` surfaces an expired certificate SAN `staging-04.engram-lab.test`.
> 3. **Passive DNS Extraction & Decode:** Querying the TXT record on the SAN subdomain returns `"v=engram1; token=RU5HUkFNe2N0X3Nhbl9wYXRjaF9waXZvdH0="`. Decoding the Base64 token completes reconstruction:
>
> ```bash
> echo "RU5HUkFNe2N0X3Nhbl9wYXRjaF9waXZvdH0=" | base64 -d
> # Output: ENGRAM{ct_san_patch_pivot}
> ```

## Multiple Choice Questions

1. What is the primary purpose of enforcing the **Two-Signal Verification Rule** in an OSINT investigation?
    - **A)** To eliminate false attributions caused by handle reuse across unrelated users or coincidental metadata matches
    - **B)** To double the number of active port scans sent to a target firewall
    - **C)** To decrypt SHA-256 hashes stored in Gravatar URLs
    - **D)** To bypass login walls on private social media accounts

2. [MSQ] Which techniques passively uncover subdomains or deleted historical web content without actively brute-forcing a target server? (Select all that apply)
    - **A)** Querying Certificate Transparency logs (`crt.sh`) for issued TLS subject names
    - **B)** Querying the Wayback Machine CDX API (`web.archive.org/cdx/...`) to enumerate archived paths
    - **C)** Checking `dig +short TXT <domain>` for public DNS TXT entries
    - **D)** Running high-rate credential stuffing against `/admin/login`

3. How can an analyst inspect the commit author's raw name and email metadata on a public GitHub commit URL in a browser or via `curl`?
    - **A)** Append `.patch` to the commit URL to view the formatted Git email patch header
    - **B)** Run `steghide extract` on the repository's README markdown file
    - **C)** Replace `https://` with `ftp://` in the repository URL
    - **D)** Pass the commit SHA-1 hash into `hashcat -m 100`

4. [INPUT] Which search engine operator restricts results strictly to a given domain or top-level domain (include the trailing colon)?

5. [BLANK] Complete the passive OSINT pivot and lookup table:

| Starting Selector | Passive Pivot / Tool | Artifact / Clue Discovered |
| :--- | :--- | :--- |
| Email address | MD5 lowercase email lookup on {{1}} | Linked avatar image and developer profiles |
| Domain name | `dig +short TXT <domain>` | Verification strings and {{2}} records |
| GitHub commit URL | Append `.patch` | Author name, email, and commit diff |

6. Why should an analyst append `&udm=14` to Google search queries in a zero-AI offline/manual OSINT assessment?
    - **A)** It forces Google to return classic web-only results without generating AI Overview summaries
    - **B)** It disables TLS encryption so Wireshark can log searches
    - **C)** It automatically translates results into Base64
    - **D)** It forces `crt.sh` to return only expired certificates

7. An analyst computes a Gravatar hash for `mira.r@engram-lab.test` using `echo "mira.r@engram-lab.test" | md5sum` and receives `204cb9e194590a61264584d173c0c940`, which fails to match the expected profile digest `75b8da313b3ace422c04b5f822d7f10e`. What caused the mismatch?
    - **A)** `echo` appended a trailing newline (`\n`) before piping to `md5sum`, altering the MD5 hash completely
    - **B)** Gravatar requires SHA-512 instead of MD5 for `.test` domains
    - **C)** `md5sum` strips the `@` symbol unless passed `-b`
    - **D)** Gravatar hashes must be Base64-encoded before querying the avatar endpoint

8. [INPUT] A passive `dig +short TXT _verify.engram-lab.test` lookup returns `"v=engram1; token=RU5HUkFNe3R4dF9waXZvdH0="`. Decode the Base64 token and enter the exact case-sensitive flag.

9. [MSQ] Inspecting a public GitHub commit `.patch` and `crt.sh` response reveals the following lines:
```text
From: Mira Reyes <mira.r@engram-lab.test>
Subject: [PATCH] remove legacy staging config
SAN: *.internal.engram-lab.test, archive-2023.engram-lab.test
```
Which next passive pivots are valid under strict OSINT rules of engagement? (Select all that apply)
    - **A)** Query the Wayback Machine CDX API for `archive-2023.engram-lab.test/*`
    - **B)** Inspect the full commit diff and `git log --all -p` for deleted config endpoints or verification strings
    - **C)** Compute the lowercase trimmed MD5 of `mira.r@engram-lab.test` for Gravatar correlation
    - **D)** Launch an automated SSH password brute-force against `archive-2023.engram-lab.test`

10. [BLANK] Complete the search operator and passive infrastructure triage mapping:

| Query / Endpoint | Target Scope | Primary Intelligence Yield |
| :--- | :--- | :--- |
| `site:*.edu filetype:pdf "budget"` | Academic domain documents | Public indexed PDF reports on `.edu` hosts |
| `intitle:"index of" "backup"` | Open web directories | Exposed directory listings in HTML {{1}} tags |
| `https://crt.sh/?q=%25.target.org&output=json` | Certificate Transparency logs | Historical leaf and wildcard {{2}} hostnames |

### Answer Key & Explanations

1. **A)** Multiple independent signals confirm that two online footprints belong to the same entity rather than separate people sharing a common alias. B and D violate passive-only boundaries, and C is impossible because SHA-256 is one-way.
2. **A, B, C)** `crt.sh` logs, Wayback Machine archives, and DNS `TXT` lookups are entirely passive public queries. D is active intrusion/credential abuse.
3. **A)** GitHub's `.patch` endpoint outputs `git format-patch` headers containing the committer's `From:` identity. B, C, and D are incorrect.
4. **[site:]** The `site:` operator restricts search index matches to a specific domain, subdomain, or TLD (such as `site:example.edu`).
5. **[1: Gravatar/gravatar.com; 2: SPF/DMARC/DNS TXT]** Gravatar indexes avatars by the MD5 hash of trimmed lowercase email addresses, and `TXT` records store verification strings, SPF, and DMARC policies.
6. **A)** The `udm=14` URL parameter selects Google's Web filter, stripping AI Overviews in compliance with zero-AI rules. B, C, and D are false.
7. **A)** `echo` outputs a trailing newline (`0x0A`) by default, changing the avalanche MD5 output; using `printf '%s'` avoids appending `\n` and produces the exact Gravatar hash. B, C, and D are false.
8. **[=ENGRAM{txt_pivot}]** Decoding `RU5HUkFNe3R4dF9waXZvdH0=` with `base64 -d` yields the exact case-sensitive string `ENGRAM{txt_pivot}`.
9. **A, B, C)** Querying Wayback archives, reviewing public commit diffs, and hashing the author email for Gravatar lookup are strictly passive pivots. D is unauthorized active exploitation.
10. **[1: title/<title>; 2: SAN/subdomain/subdomains]** The `intitle:` operator filters HTML `<title>` elements, and `crt.sh` returns issued Subject Alternative Name (`SAN`) and subdomain records.

## References & Navigation

- **Previous Topic:** [[Memory Safety Protections and Vulnerability Classes]]
- **Next Topic:** [[Geolocation Chronolocation and Document OSINT]]
- **Related Notes:** [[Information Gathering and Reconnaissance]], [[Offline Competition Workflow and Strategy]], [[Archive Disk Memory and Log Forensics]], [[Web Reconnaissance and Client-Side Analysis]]
- **External References:** [OSINT Framework](https://osintframework.com/), [Certificate Transparency crt.sh](https://crt.sh/)
