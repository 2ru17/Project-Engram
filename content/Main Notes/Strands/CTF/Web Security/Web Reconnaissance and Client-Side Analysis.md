---
id: ctf_web_reconnaissance_client_analysis
type: note
strand: CTF
category: Web Security
topic: "Web Reconnaissance and Client-Side Analysis"
status: completed
---

# Web Reconnaissance and Client-Side Analysis

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Web Security]] #[[HTTP]] #[[Cookies and Sessions]] #[[OSINT]]

---

## Overview

Web reconnaissance and client-side inspection represent the first diagnostic phase when auditing web applications in Capture The Flag laboratories and authorized assessments. Because browsers freely execute downloaded HTML, CSS, JavaScript, and session tokens on the client host, poorly isolated endpoints, verbose HTTP response headers, unvalidated client-side state, and predictable object identifiers routinely expose security boundaries before server-side logic is even exercised. Grounded in [[Client Server Architecture]], [[REST]], and [[Cookies and Sessions]], structured client triage distinguishes informational fingerprinting from server-side authorization flaws.

> [!tip] 60-Second Triage Pipeline
> Start every authorized web review by capturing raw HTTP response headers (`curl -sS -D - -o /dev/null`), inspecting `Set-Cookie` flags (`HttpOnly`, `Secure`, `SameSite`), and reviewing standard manifests (`robots.txt`, `sitemap.xml`) plus browser DevTools network traces for API routes and token formats.

## HTTP Fingerprinting and Surface Discovery

Every HTTP response leaks operational metadata across status lines, headers, and standard well-known metadata paths. Inspect headers non-destructively before guessing dynamic parameters:

```bash
# Inspect status codes, Server/X-Powered-By banners, Set-Cookie flags, and CSP headers
curl -sS -D - -o /dev/null https://lab.example.local/

# Check standard crawl-control, security disclosure, and sitemap manifests
curl -s https://lab.example.local/robots.txt
curl -s https://lab.example.local/sitemap.xml
curl -s https://lab.example.local/.well-known/security.txt
```

| Inspection Target | Observable Signal | Security / Diagnostic Implication |
| :--- | :--- | :--- |
| Response Headers | `Server`, `X-Powered-By`, framework cookies | Identifies backend runtime, proxy chain, and known patch levels |
| `Set-Cookie` Attributes | Missing `HttpOnly`, `Secure`, or `SameSite` | Exposes session cookies to client scripts or cross-site requests |
| HTML / JS Bundles | Comments, source maps (`.js.map`), API routes | Leaks hidden endpoints, debug flags, or hardcoded client tokens |
| Static Metadata Paths | `robots.txt`, exposed `.git/HEAD`, `.env` backups | Reveals restricted admin routes or unintentional repository exposure |

```mermaid
flowchart TD
    A["Target Web Application"] --> B["Inspect HTTP Headers & Cookies"]
    A --> C["Read HTML Source, JS Bundles & Source Maps"]
    A --> D["Check robots.txt, sitemap.xml & Exposed Artifacts"]
    B --> E{"Session Token Format?"}
    E -->|eyJ Base64Url JWT| F["Decode Header & Claims + Audit Signature Algorithm"]
    E -->|Opaque / Signed Cookie| G["Verify Server-Side Integrity & Authorization"]
    C --> H["Map API Endpoints & Object Identifiers"]
    H --> I["Audit Server-Side Access Control (IDOR Checks)"]
```

## Client-Side State, Cookies, and JSON Web Tokens (JWT)

Browsers hold no inherent trust boundary: users can inspect and alter local storage, hidden form inputs, query strings, and cookies locally. Consequently, server applications must never rely on unsigned client state for privilege decisions (for example, trusting a mutable `role=user` cookie).

### Anatomy of a JSON Web Token

A signed JSON Web Token (JWS) consists of three Base64Url-encoded, dot-separated segments:

$$\text{JWT} = \text{Base64Url}(\text{Header}) \mathbin{.} \text{Base64Url}(\text{Payload}) \mathbin{.} \text{Base64Url}(\text{Signature})$$

Common architectural defects in JWT validation libraries include:
1. **Unrestricted `alg: none` Acceptance:** Allowing unsigned tokens to pass signature verification when an explicit algorithm allowlist is omitted.
2. **Weak HMAC Secrets (`HS256`):** Signing tokens with short dictionary strings susceptible to offline auditing via `hashcat -m 16500` or `flask-unsign`.
3. **Key-Type Algorithm Confusion:** Accepting an asymmetric RSA public key (`RS256`) as a symmetric HMAC key (`HS256`) when the verifier fails to bind key types to expected algorithms.

```python
import base64
import json

def decode_jwt_segments(token: str) -> tuple[dict, dict]:
    """Decode JWT header and payload locally for read-only inspection (no signature validation)."""
    header_b64, payload_b64, _ = token.split(".")
    def _b64url_decode(seg: str) -> dict:
        padded = seg + "=" * (-len(seg) % 4)
        return json.loads(base64.urlsafe_b64decode(padded))
    return _b64url_decode(header_b64), _b64url_decode(payload_b64)
```

**Defensive Invariant:** Always pin a single server-side verification algorithm explicitly (`algorithms=["RS256"]` or `["HS256"]` with a 256-bit CSPRNG secret), reject `none`, and verify `exp`, `iss`, and `aud` claims.

> [!warning] Classic CTF Pitfall
> Treating Base64Url-encoded JWT payloads as encrypted data leads to leaking sensitive claims directly to the client, while failing to distinguish `alg: none` acceptance from `RS256`-to-`HS256` key confusion misdiagnoses signature validation defects. Remember that JWS provides integrity only—never confidentiality—and always requires explicit algorithm pinning on the verifier.

> [!example] Worked Artifact Reconstruction
> When inspecting a captured three-segment session token starting with `eyJ`, read-only Base64Url decoding of the first two segments exposes the JOSE algorithm header (`{"alg":"HS256","typ":"JWT"}`) and unencrypted claims (`{"sub":"auditor","flag":"ENGRAM{jws_payloads_are_public}"}`) without touching the signature. Auditing whether the backend enforces a strict algorithm allowlist and server-side claim validation confirms whether client-side state tampering is blocked.

## Broken Object-Level Authorization (IDOR)

**Insecure Direct Object Reference (IDOR)** occurs when an endpoint resolves a user-supplied resource key (such as `?invoice_id=1043`, JSON `{"account_id": 42}`, or sequential paths `/api/users/2/profile`) directly against a database query without confirming that the authenticated principal owns or is authorized to view that object.

```javascript
// Vulnerable Express route: checks authentication only, not resource ownership
app.get("/api/invoices/:id", requireAuth, async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  res.json(invoice);
});

// Remediated route: enforces ownership predicate in the data query
app.get("/api/invoices/:id", requireAuth, async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, ownerId: req.user.id });
  if (!invoice) return res.status(404).json({ error: "Not found" });
  res.json(invoice);
});
```

Replacing sequential integer IDs with UUIDv4 values slows blind enumeration, yet true remediation always requires **server-side ownership verification** tied to the authenticated session.

## Multiple Choice Questions

1. Why do `Set-Cookie` headers require the `HttpOnly` flag for session identifiers?
    - **A)** `HttpOnly` blocks client-side `document.cookie` JavaScript access, reducing session theft risk if an XSS flaw occurs
    - **B)** `HttpOnly` encrypts the cookie value with AES-256 inside the browser DOM
    - **C)** `HttpOnly` forces the browser to drop TLS certificate verification
    - **D)** `HttpOnly` strips URL query parameters from HTTP GET requests

2. [MSQ] Which JWT verification flaws compromise token integrity even when the server intends to use cryptographic signatures? (Select all that apply)
    - **A)** Failing to reject tokens declaring `"alg": "none"` in the JOSE header
    - **B)** Verifying an `HS256` token using a weak dictionary word as the HMAC secret
    - **C)** Neglecting to restrict accepted algorithms, enabling `RS256` public keys to be treated as `HS256` HMAC keys
    - **D)** Using Base64Url encoding without `=` padding characters

3. What fundamental mistake causes an Insecure Direct Object Reference (IDOR) vulnerability in a REST API?
    - **A)** Resolving client-supplied object identifiers without verifying server-side that the authenticated user is authorized to access that specific record
    - **B)** Failing to minify client-side JavaScript bundles before deployment
    - **C)** Serving `robots.txt` over HTTPS rather than HTTP
    - **D)** Storing static CSS files inside `/static/` without authentication

4. [INPUT] Base64-decode the standard JWT header prefix `eyJhbGciOiJIUzI1NiJ9` — what HMAC-based algorithm value is declared inside its `"alg"` JSON field?

5. [BLANK] Complete the web reconnaissance and authorization diagnostic table:

| Observable Artifact | Primary Risk / Diagnostic Meaning | Defensive Control |
| :--- | :--- | :--- |
| Exposed `.js.map` file | Reconstructs readable frontend source & routes | Disable public source-map serving in production |
| Unsigned `role=user` cookie | {{1}} | Store roles server-side or sign/encrypt session tokens |
| `/api/doc?id=105` accessible cross-user | {{2}} | Enforce resource ownership checks against `req.user.id` |

6. Why are sequential integers vs. UUIDv4 identifiers insufficient by themselves to remediate IDOR vulnerabilities?
    - **A)** UUIDs can still leak in logs, URLs, or sibling API responses; only explicit server-side authorization checks prevent unauthorized access
    - **B)** UUIDv4 tokens are Base64-encoded timestamps that increment predictably every second
    - **C)** Browsers automatically convert UUIDs back into sequential integers before sending requests
    - **D)** SQL databases cannot index 128-bit UUID strings securely

7. Why does a signed JSON Web Token (JWS) fail to protect confidential secrets placed inside its payload claims?
    - **A)** JWS payload segments are only Base64Url-encoded and signed for integrity, not encrypted for confidentiality
    - **B)** JWS signatures automatically strip all private JSON keys during transmission
    - **C)** Browsers refuse to parse Base64Url strings containing confidential fields
    - **D)** JWS tokens always transmit plaintext passwords inside `robots.txt`

8. [INPUT] What `Set-Cookie` attribute restricts a browser from transmitting a cookie over unencrypted plain HTTP connections?

9. [MSQ] Which server-side checks are required when validating an incoming JWT in production? (Select all that apply)
    - **A)** Pinning an explicit server-side algorithm allowlist rather than trusting the token header's `alg` field
    - **B)** Verifying temporal and scope claims such as `exp`, `iss`, and `aud`
    - **C)** Rejecting unsigned `"alg": "none"` tokens unconditionally
    - **D)** Reading the signature verification key directly from an unvalidated client cookie

10. Why does deploying JavaScript source maps (`.js.map`) to a public production web root expand the reconnaissance surface?
    - **A)** Source maps reconstruct original unminified filenames, comments, internal API paths, and client logic directly from bundled assets
    - **B)** Source maps disable TLS handshakes on the origin server
    - **C)** Source maps grant write access to the backend SQL database
    - **D)** Source maps replace `HttpOnly` cookies with `SameSite=None`

### Answer Key & Explanations

1. **A)** Setting `HttpOnly` prevents browser JavaScript (`document.cookie`) from reading the session token, limiting direct cookie exfiltration during XSS incidents. B, C, and D are false.
2. **A, B, C)** Accepting `"alg": "none"`, using weak `HS256` dictionary secrets, or failing to pin accepted algorithms (`RS256` -> `HS256` key confusion) all allow signature forgery. D is normal RFC 7515 Base64Url formatting.
3. **A)** IDOR occurs when the server trusts a client-supplied record identifier without verifying that the authenticated principal owns or is authorized to access that resource. B, C, and D are unrelated.
4. **[=HS256]** Base64-decoding `eyJhbGciOiJIUzI1NiJ9` yields `{"alg":"HS256"}` (HMAC-SHA256, uppercase `HS256`).
5. **[1: Client-side tampering/Privilege escalation; 2: IDOR/Broken Object Level Authorization]** Unsigned role cookies can be trivially edited in DevTools for privilege escalation, and cross-user object retrieval on `/api/doc?id=105` indicates IDOR (BOLA).
6. **A)** UUIDs reduce blind sequential guessing but still leak via logs, referrers, or sibling endpoints; only server-side ownership checks eliminate IDOR. B, C, and D are false.
7. **A)** Standard JWS tokens are Base64Url-encoded and signed for integrity, not encrypted; any client holding the token can decode its header and payload claims in cleartext (confidentiality requires JWE). B, C, and D are false.
8. **[Secure]** The `Secure` `Set-Cookie` attribute instructs browsers to send the cookie exclusively over encrypted HTTPS connections.
9. **A, B, C)** Production JWT validators must enforce an explicit server-side algorithm allowlist, check `exp`/`iss`/`aud` claims, and unconditionally reject `"alg": "none"`. D is insecure because verification keys must never come from untrusted client cookies.
10. **A)** Public `.js.map` files map minified bundles back to original filenames, comments, internal API routes, and unminified client logic. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[RSA Elliptic Curves and Lattice Attacks in CTF]]
- **Next Topic:** [[Server-Side Vulnerabilities and Input Sanitization]]
- **Related Notes:** [[Client Server Architecture]], [[REST]], [[Cookies and Sessions]], [[Security & Authentication]], [[Web Application Pentesting]], [[OSINT Methodology and Selector Pivoting]]
- **External References:** [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/), [RFC 7519 JSON Web Token](https://datatracker.ietf.org/doc/html/rfc7519)
