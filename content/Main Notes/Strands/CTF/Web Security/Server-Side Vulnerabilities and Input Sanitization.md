---
id: ctf_web_server_side_sanitization
type: note
strand: CTF
category: Web Security
topic: "Server-Side Vulnerabilities and Input Sanitization"
status: completed
---

# Server-Side Vulnerabilities and Input Sanitization

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Web Security]] #[[Input Validation]] #[[Application Security]] #[[Software and Network Security]]

---

## Overview

Server-side web vulnerabilities arise whenever untrusted user input crosses an interpreter boundary—whether SQL engines, HTML DOM parsers, server template engines, filesystem APIs, OS command shells, XML parsers, or outbound HTTP fetchers—without strict structural separation between code and data. Understanding the root parsing failure behind each class enables accurate diagnosis during code audits and ensures durable remediation through parameterization, context-aware escaping, canonical validation, and least-privilege isolation, building directly on [[Software and Network Security]] and [[Web Application Pentesting]].

> [!tip] 60-Second Triage Pipeline
> Map every request parameter to its backend sink (SQL driver, template renderer, filesystem call, subprocess wrapper, XML parser, or HTTP client) using static code search (`rg`) and HTTP response inspection. Verify whether each boundary enforces typed parameterization, canonical path containment, or explicit allowlists rather than ad-hoc string filtering.

## Root Causes Across Interpreter Boundaries

All major injection and server-side processing flaws share a single architectural defect: concatenating untrusted string input directly into a command, query, path, or template rather than passing typed data parameters.

```mermaid
flowchart TD
    A["Untrusted HTTP Input"] --> B{"Target Interpreter / Subsystem?"}
    B -->|SQL Engine| C["SQL Injection -> Parameterized Prepared Statements"]
    B -->|Template Engine| D["SSTI -> Logic-Less Templates / Strict Sandboxing"]
    B -->|Browser DOM| E["XSS -> Context-Aware Encoding & CSP"]
    B -->|Filesystem API| F["Path Traversal / LFI -> Canonical Containment & Allowlist"]
    B -->|HTTP Client| G["SSRF -> Scheme/IP Allowlist & IMDSv2"]
    B -->|OS Process| H["Command Injection -> Argument Arrays (shell=False)"]
    B -->|XML Parser| I["XXE -> Disable DTDs & External Entities"]
```

### Vulnerability Mechanism and Defensive Mitigation Summary

| Vulnerability Class | Interpreter Boundary | Root Conceptual Mechanism | Canonical Defensive Mitigation |
| :--- | :--- | :--- | :--- |
| **SQL Injection (SQLi)** | Database query parser | User strings alter SQL AST syntax, modifying predicates or `UNION` projections | Parameterized queries / prepared statements (bind parameters strictly as data) |
| **Cross-Site Scripting (XSS)** | Browser HTML / JS parser | Unescaped input renders as executable `<script>` or event-handler DOM nodes | Context-aware output encoding (HTML/attr/JS) + strict `Content-Security-Policy` |
| **Server-Side Template Injection (SSTI)** | Template compiler (Jinja2, Twig) | Untrusted strings compiled as template expressions rather than passed as context variables | Pass user data strictly via template variables (`render_template("f.html", name=val)`), never string-format templates |
| **Path Traversal / LFI** | OS filesystem open/include | Relative segments (`../`) or stream wrappers escape intended base directories | Resolve canonical path (`realpath`), assert prefix containment, or map integer/enum allowlists |
| **Server-Side Request Forgery (SSRF)** | Backend HTTP client | User-controlled URLs cause server to query loopback (`127.0.0.1`) or cloud metadata endpoints | Validate resolved IP after DNS lookup against private/link-local CIDRs; enforce `IMDSv2` |
| **OS Command Injection** | Subprocess command shell | Shell metacharacters (`;`, `&&`, subshells) spawn unintended commands via `/bin/sh` | Invoke process APIs with explicit argument arrays (`shell=False`, `execFile`) and input allowlists |
| **XML External Entity (XXE)** | XML parser DTD resolver | Custom `DOCTYPE` entities resolve local `file://` descriptors or internal HTTP URLs | Disable `DOCTYPE` declarations and external entity resolution in parser config |

```simulator:appsec-sanitizer
Application Security Sanitizer & Boundary Workbench:
  sinks:  SQL prepared statements, HTML/CSP output encoding, path containment
  audit:  Contrast fragile regex blacklists against structural code-data separation
  defend: Enforce parameterized APIs, canonical paths, and shell=False execution
```

## Contrasting Vulnerable vs. Remediated Code Patterns

Examining source code side-by-side clarifies why naive regex blacklisting fails while structural separation guarantees safety.

### Parameterized Queries vs. String Interpolation (SQLi)

```python
# VULNERABLE: User input alters SQL syntax directly
cursor.execute(f"SELECT id, role FROM users WHERE username = '{username}'")

# REMEDIATED: Query AST is compiled first; input binds strictly as a typed scalar
cursor.execute("SELECT id, role FROM users WHERE username = %s", (username,))
```

### Safe Template Rendering vs. Template String Compilation (SSTI)

```python
from flask import render_template_string, render_template

# VULNERABLE: Input becomes part of template source code evaluated by Jinja2
# render_template_string(f"<h1>Hello {user_input}</h1>")

# REMEDIATED: Static template evaluates variable strictly as auto-escaped data
# return render_template("greeting.html", name=user_input)
```

### Canonical Path Containment vs. Naive Substring Stripping (LFI / Traversal)

Naive sanitizers such as `path.replace("../", "")` fail against nested patterns (`....//` collapses back into `../`). Canonical resolution validates the final absolute path against the allowed root directory:

```python
from pathlib import Path

BASE_DIR = Path("/srv/app/public_docs").resolve()

def safe_read_doc(requested_name: str) -> bytes:
    """Resolve canonical path and verify strict containment inside BASE_DIR."""
    candidate = (BASE_DIR / requested_name).resolve()
    if not candidate.is_relative_to(BASE_DIR) or not candidate.is_file():
        raise ValueError("Access denied: path escapes permitted root")
    return candidate.read_bytes()
```

### Argument Arrays vs. Shell Invocation (Command Injection)

```python
import subprocess

# VULNERABLE: shell=True passes string to /bin/sh where separators execute arbitrary commands
# subprocess.run(f"ping -c 1 {host}", shell=True)

# REMEDIATED: Pass fixed executable and argument vector directly to execve (shell=False)
subprocess.run(["/bin/ping", "-c", "1", validated_ip], shell=False, check=True)
```

> [!warning] Classic CTF Pitfall
> Relying on single-pass blacklist stripping (`replace("../", "")`, keyword blocklists) or assuming SQLite `UNION` projections match arbitrary column counts causes both broken defenses and noisy diagnostic errors. Always evaluate the exact parser grammar and enforce structural separation (prepared statements, canonical `realpath` containment) rather than string filtering.

> [!example] Worked Artifact Reconstruction
> Auditing a document-viewer endpoint that applies naive single-pass `replace("../", "")` shows how nested traversal tokens like `....//` collapse back into `../` before reaching the OS open call. Replacing string stripping with `Path.resolve()` followed by `.is_relative_to(BASE_DIR)` enforces canonical directory containment (`ENGRAM{canonical_path_containment}`) regardless of encoding or nesting depth.

## Out-of-Band Verification and SSRF Defense

In black-box security testing, blind vulnerabilities (such as blind SSRF or asynchronous injection) produce identical HTTP responses regardless of internal evaluation, requiring timing correlation or controlled callback DNS/HTTP telemetry inside authorized lab scopes. Defensively, SSRF mitigations must prevent **DNS rebinding** and **HTTP redirect loops** by resolving the destination hostname once, rejecting private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.0/8`, `::1`), and link-local (`169.254.0.0/16`) ranges, disabling automatic redirects, and connecting directly to the verified IP.

## Multiple Choice Questions

1. Why do **parameterized queries (prepared statements)** prevent SQL injection regardless of special characters inside user input?
    - **A)** The database engine parses and compiles the SQL command structure before binding parameter values strictly as non-executable literals
    - **B)** Prepared statements automatically Base64-encode every column in the table
    - **C)** Parameterization filters out spaces and single quotes using a client-side regex
    - **D)** Prepared statements run queries inside a browser sandbox instead of the SQL server

2. [MSQ] Which server-side coding practices systematically prevent injection or traversal flaws across interpreter boundaries? (Select all that apply)
    - **A)** Resolving canonical paths (`Path.resolve()`) and checking `.is_relative_to(BASE_DIR)` before reading files
    - **B)** Stripping `../` once using `str.replace("../", "")` on raw user filenames
    - **C)** Passing command parameters as an explicit list with `shell=False` instead of invoking `/bin/sh`
    - **D)** Disabling DTD and external entity processing on XML parsers

3. What distinguishes **Server-Side Template Injection (SSTI)** from **Cross-Site Scripting (XSS)**?
    - **A)** SSTI executes attacker-controlled expressions inside the backend server's template engine, whereas XSS executes scripts inside a victim user's browser
    - **B)** SSTI occurs exclusively in SQL databases, whereas XSS occurs only in `.docx` files
    - **C)** SSTI can only alter CSS fonts, whereas XSS always grants root shell access on the database server
    - **D)** SSTI and XSS are identical vulnerabilities differing only by HTTP method (`GET` vs. `POST`)

4. [INPUT] What canonical link-local IPv4 address do cloud virtual machines (such as AWS EC2 IMDSv1) expose internally that SSRF defenses explicitly block?

5. [BLANK] Complete the vulnerability-to-remediation mapping table:

| Vulnerability | Vulnerable Anti-Pattern | Effective Architectural Fix |
| :--- | :--- | :--- |
| Command Injection | `subprocess.run(cmd, shell=True)` | {{1}} |
| XXE | Parsing untrusted XML with DTDs enabled | {{2}} |
| SSTI | `render_template_string(f"...{user}...")` | Pass `user` as a context argument to static template |

6. Why is checking an input URL string against `127.0.0.1` *before* making a request insufficient to block SSRF when an attacker controls a public domain name?
    - **A)** An external domain can return a DNS A record pointing to `127.0.0.1` or issue an HTTP `302` redirect to an internal address (or exploit DNS rebinding between check and fetch)
    - **B)** `127.0.0.1` bypasses all TCP handshakes in the kernel automatically
    - **C)** Browsers rewrite `127.0.0.1` to `localhost` inside JavaScript source maps
    - **D)** DNS TXT records automatically override TLS certificates on loopback interfaces

7. Which HTTP response mechanism provides defense-in-depth against Cross-Site Scripting (XSS) by restricting where the browser may load and execute JavaScript?
    - **A)** A strict `Content-Security-Policy` (CSP) header disallowing unsafe inline scripts and restricting script origins
    - **B)** Adding `X-Powered-By: Express` to every JSON response
    - **C)** Serving HTML files with `robots.txt` exclusions
    - **D)** Enabling XML `DOCTYPE` declarations in REST payloads

8. Why does AWS **IMDSv2** mitigate common SSRF attacks against cloud metadata endpoints compared to IMDSv1?
    - **A)** IMDSv2 requires a session-oriented `PUT` request with custom headers to obtain a short-lived token, blocking simple unauthenticated `GET` SSRF fetchers
    - **B)** IMDSv2 moves the metadata service onto public internet DNS
    - **C)** IMDSv2 disables TCP port 80 across the entire VPC
    - **D)** IMDSv2 encrypts HTTP responses using AES-ECB with a static key

9. [INPUT] Which `pathlib.Path` method in Python verifies that a resolved canonical path remains strictly inside an allowed base directory?

10. Why does single-pass `path.replace("../", "")` fail to prevent directory traversal?
    - **A)** Removing the inner `../` from nested sequences like `....//` reassembles a valid `../` traversal segment
    - **B)** Python's `str.replace` only modifies uppercase ASCII letters
    - **C)** Operating systems ignore forward slashes inside canonical paths
    - **D)** `str.replace` automatically enables XML external entity resolution

### Answer Key & Explanations

1. **A)** Parameterized queries compile the SQL AST independently before binding user inputs strictly as data values, eliminating code-data confusion regardless of quotes or operators. B, C, and D are false.
2. **A, C, D)** Canonical path containment (`Path.resolve().is_relative_to`), explicit argument arrays with `shell=False`, and disabled XML DTDs eliminate traversal, command injection, and XXE architecturally. B fails against nested sequences like `....//`.
3. **A)** SSTI evaluates attacker-controlled expressions inside the backend server template runtime, whereas XSS executes JavaScript inside a victim's browser DOM. B, C, and D are false.
4. **[169.254.169.254]** Cloud instance metadata endpoints (AWS EC2, GCP, Azure) listen on the link-local IPv4 address `169.254.169.254`, which SSRF egress filters must block alongside private and loopback CIDRs.
5. **[1: shell=False/argument list/execve array; 2: Disable DTDs/defusedxml/disable external entities]** Avoiding shell interpolation via `shell=False` with an argument vector prevents OS command injection, and disabling DTD/external entity resolution (e.g., via `defusedxml`) prevents XXE.
6. **A)** Checking only the raw URL string misses DNS records resolving to `127.0.0.1`, HTTP `302` redirects to internal IPs, and DNS rebinding between validation and connection time. B, C, and D are false.
7. **A)** A strict `Content-Security-Policy` restricts executable script sources and blocks inline script execution as browser-level defense-in-depth against XSS. B, C, and D do not mitigate XSS.
8. **A)** IMDSv2 enforces a session-oriented `PUT` handshake with custom headers (`X-aws-ec2-metadata-token-ttl-seconds`) to mint a token before `GET` metadata requests succeed, blocking simple `GET`-only SSRF primitives. B, C, and D are false.
9. **[is_relative_to; .is_relative_to(); Path.is_relative_to]** `Path.is_relative_to(base_dir)` checks structurally whether a resolved canonical path remains strictly inside `base_dir` without prefix-matching bugs (like `/srv/app_secret` matching `/srv/app`).
10. **A)** Stripping `../` once from `....//` removes the middle `../` and leaves the outer characters concatenated as a valid `../` traversal segment. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[Web Reconnaissance and Client-Side Analysis]]
- **Next Topic:** [[Authentication JWT OAuth2 and Session Forgery]]
- **Related Notes:** [[Software and Network Security]], [[Web Application Pentesting]], [[Introduction to SQL]], [[PCAP Network Forensics]]
- **External References:** [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), [PortSwigger Web Security Academy](https://portswigger.net/web-security)
