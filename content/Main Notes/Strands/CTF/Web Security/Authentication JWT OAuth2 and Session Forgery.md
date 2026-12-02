---
id: ctf_web_auth_jwt_oauth2_session_forgery
type: note
strand: CTF
category: Web Security
topic: "Authentication JWT OAuth2 and Session Forgery"
status: completed
---

# Authentication JWT OAuth2 and Session Forgery

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Web Security]] #[[JWT]] #[[OAuth2]] #[[Authentication]]

---

## 1. JWT Verification Architecture and Failure Modes

JSON Web Tokens (RFC 7515 / RFC 7519) encode a header, claims payload, and cryptographic signature or MAC as Base64URL-delimited segments. Most token-forgery flaws arise when servers trust attacker-controlled header fields to select verification logic rather than enforcing server-side policy.

- **Algorithm Enforcement**: Accepting unsecured algorithms (`none`) or allowing a token header to switch asymmetric verification (`RS256`) to symmetric HMAC (`HS256`) breaks cryptographic separation when a public key is misused as a shared secret.
- **Key Resolution Boundaries**: Header parameters such as `kid`, `jku`, `x5u`, and embedded `jwk` must never be treated as arbitrary file paths, raw database query fragments, or unverified remote URLs. Servers must resolve keys exclusively through strict server-side allowlists.
- **Claim Validation**: Always enforce `exp`, `nbf`, `iss`, and `aud` claims atomically alongside signature verification.

---

## 2. OAuth 2.0 and OIDC Trust Invariants

OAuth 2.0 delegates authorization through browser redirects between the User-Agent, Client, Authorization Server, and Resource Server. Security depends on strict binding of every redirect and exchange step.

- **Exact `redirect_uri` Matching**: Loose prefix matching or open-redirect gadgets on trusted domains permit authorization codes or tokens to leak via `Referer` headers or chained redirects.
- **CSRF and Code Interception Defense**: The `state` parameter binds the authorization response to the initiating browser session (preventing login CSRF), while Proof Key for Code Exchange (`PKCE` with `S256`) binds the authorization code to a client-held verifier so intercepted codes cannot be redeemed.
- **Deprecated Implicit Flows**: Exposing tokens directly in URL fragments increases leakage risk through browser history and client scripts; modern applications standardize on Authorization Code + PKCE.

```mermaid
sequenceDiagram
    participant UA as "User-Agent"
    participant CL as "Client Application"
    participant AS as "Authorization Server"
    UA->>CL: "Initiate Login"
    CL->>UA: "Redirect with state and PKCE S256 challenge"
    UA->>AS: "Authenticate and Approve Scope"
    AS->>UA: "Redirect to exact redirect_uri with code and state"
    UA->>CL: "Deliver code and state"
    CL->>AS: "Back-channel token exchange with code_verifier"
    AS-->>CL: "Signed ID Token and Access Token"
    CL->>CL: "Validate pinned alg, kid allowlist, iss, aud, exp"
```

---

## 3. Stateless Signed Cookies and Host Header Integrity

Stateless web frameworks frequently serialize session state into client-stored cookies protected by timestamped HMAC signatures (for example, `itsdangerous` in Flask).

- **Integrity vs. Confidentiality**: Signed cookies prevent undetected tampering when backed by a high-entropy secret, but compressed Base64 payloads remain readable by clients. Never place secrets or sensitive PII inside signed-only cookies.
- **Secret Entropy**: Low-entropy or hardcoded signing keys permit offline key recovery and arbitrary session forgery. Secrets must be cryptographically random (`>= 256` bits) and managed outside source control.
- **Host Header Isolation**: Password-reset link generators that trust unvalidated `Host` or `X-Forwarded-Host` headers risk routing reset tokens to attacker-controlled domains. Always construct external URLs from an explicit, server-configured canonical origin allowlist.

### Hardened Server-Side Verification

```python
import jwt
from jwt import InvalidTokenError

ALLOWED_ALGORITHMS = ("RS256",)
PUBLIC_KEYS_BY_KID = {
    "key-2026-01": "-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----",
}


def verify_access_token(token: str, expected_issuer: str, expected_audience: str) -> dict:
    """Verify a JWT using pinned algorithms and a strict server-side key allowlist."""
    header = jwt.get_unverified_header(token)
    alg = header.get("alg")
    kid = header.get("kid")

    if alg not in ALLOWED_ALGORITHMS:
        raise InvalidTokenError("Disallowed JWT algorithm.")
    if not isinstance(kid, str) or kid not in PUBLIC_KEYS_BY_KID:
        raise InvalidTokenError("Unknown or untrusted key identifier.")

    return jwt.decode(
        token,
        key=PUBLIC_KEYS_BY_KID[kid],
        algorithms=list(ALLOWED_ALGORITHMS),
        issuer=expected_issuer,
        audience=expected_audience,
        options={"require": ["exp", "iss", "aud", "sub"]},
    )
```

```bash
# Generate a 256-bit cryptographically random session signing key for deployment secrets
openssl rand -hex 32
```

---

## 4. Tactical Architecture Notes

> [!tip] 60-Second Triage Pipeline
> Inspect authentication boundaries by verifying three invariants: whether JWT verification pins an explicit algorithm and allowlisted key source, whether OAuth 2.0 enforces exact `redirect_uri` matching with `state` and PKCE `S256`, and whether session cookies rely on high-entropy secrets without leaking confidential fields.

> [!warning] Classic CTF Pitfall
> Treating Base64URL-encoded JWT payloads or zlib-compressed signed cookies as encrypted is a recurring design flaw. Encoding and MAC signing provide integrity only; confidentiality requires authenticated encryption (`JWE`) or server-side session storage.

> [!example] Worked Artifact Reconstruction
> Authentication bypasses in token-based systems typically stem from trusting client-supplied metadata during cryptographic verification or redirect handling. When a verifier reads the signing algorithm or key location from an untrusted JWT header, or generates reset links from an unvalidated forwarded host header, the trust boundary collapses. Enforcing server-pinned algorithms, strict key allowlists, PKCE, and canonical origins closes these bypass classes structurally.

---

## Multiple Choice Questions

1. Why must a server pin allowed JWT signing algorithms instead of delegating algorithm selection to the token's `alg` header?
    - **A)** Trusting the untrusted header permits `"alg": "none"` downgrade or `RS256`-to-`HS256` symmetric/asymmetric key confusion attacks against the verifier
    - **B)** Base64URL encoding corrupts the `alg` claim during HTTP/2 header compression
    - **C)** Asymmetric keys automatically expire if `alg` is present in the header
    - **D)** RFC 7519 prohibits including `alg` in signed tokens

2. [MSQ] Which controls protect OAuth 2.0 Authorization Code flows against login CSRF and authorization code interception? (Select all that apply)
    - **A)** Binding each authorization request to the browser session with a high-entropy `state` value
    - **B)** Requiring PKCE with the `S256` code challenge method during token exchange
    - **C)** Enforcing exact string matching on registered `redirect_uri` values
    - **D)** Switching from Authorization Code flow to the legacy Implicit flow

3. [INPUT] Which OAuth 2.0 extension (4-letter acronym) binds an authorization code to a client-held secret verifier using SHA-256?

4. [BLANK] Complete the authentication boundary table below:

| Mechanism | Primary Security Guarantee |
| :--- | :--- |
| `HMAC Signed Cookie` | {{1}} |
| `Canonical Origin Allowlist` | {{2}} |

5. What is the primary risk of generating password-reset URLs directly from incoming `X-Forwarded-Host` or unvalidated `Host` headers?
    - **A)** An unvalidated host header can redirect the reset link containing a secret one-time token to an attacker-controlled domain
    - **B)** Forwarded host headers disable TLS certificate verification in the user's browser
    - **C)** It forces the application to downgrade cookies from `HttpOnly` to plaintext query parameters
    - **D)** It causes `PKCE` verifiers to collide across concurrent sessions

6. How does an untrusted JWT `kid` (Key ID) header parameter become a severe vulnerability when passed directly into a file loader or SQL query?
    - **A)** Path traversal (such as pointing `kid` to `/dev/null` for a known empty key) or SQL injection lets an attacker control the exact verification key used to validate a forged signature
    - **B)** `kid` values are executed automatically inside the victim's browser as JavaScript
    - **C)** `kid` forces the server to switch from HTTPS to plain HTTP
    - **D)** Setting `kid` automatically removes the `exp` timestamp check in RFC 7519

7. When inspecting a Flask session cookie that begins with a leading dot (`.eJw...`), what does that leading `.` signify?
    - **A)** The JSON session payload was zlib-compressed before Base64Url encoding and remains readable without the server's `SECRET_KEY`
    - **B)** The cookie payload is encrypted with AES-256-GCM
    - **C)** The session has expired and cannot be decoded
    - **D)** The cookie was issued by an OAuth 2.0 PKCE token endpoint

8. [INPUT] In an `RS256` to `HS256` JWT algorithm confusion vulnerability, what publicly accessible material does the misconfigured verifier inadvertently use as the HMAC shared secret?

9. Why must servers reject untrusted remote `jku` / `x5u` URLs or embedded `jwk` public keys inside incoming JWT headers?
    - **A)** Otherwise an attacker can sign an arbitrary payload with their own private key and supply the matching public key via `jwk` or an attacker-hosted JWKS URL
    - **B)** Remote JWKS files are always encoded in XML instead of JSON
    - **C)** Including `jku` doubles the size of the HMAC-SHA256 digest
    - **D)** Browsers refuse to attach `Authorization: Bearer` headers containing `jwk` claims

10. [MSQ] Which server-side session and cookie practices harden authentication against forgery and theft? (Select all that apply)
    - **A)** Generating high-entropy signing secrets ($\ge 256$ bits from a CSPRNG) instead of dictionary strings
    - **B)** Setting `HttpOnly`, `Secure`, and `SameSite=Lax` (or `Strict`) on session cookies
    - **C)** Mapping `kid` values strictly through an explicit in-memory allowlist dictionary
    - **D)** Storing plaintext user passwords inside Base64Url-encoded JWT payloads

### Answer Key & Explanations

1. **A)** The JWT JOSE header is attacker-controlled prior to signature verification; servers must enforce a fixed algorithm allowlist rather than reading `alg` from the token. B, C, and D are false.
2. **A, B, C)** High-entropy `state` prevents login CSRF, PKCE `S256` binds the authorization code to the initiating client, and exact `redirect_uri` matching stops code leakage via open redirects. D (Implicit flow) is deprecated and less secure.
3. **[PKCE]** Proof Key for Code Exchange (PKCE, RFC 7636) binds the authorization code to a client-held `code_verifier` via `BASE64URL(SHA256(code_verifier))`.
4. **[1: Integrity/Tamper detection; 2: Prevents Host header poisoning/Prevents open redirect]** HMAC-signed cookies guarantee integrity (tamper resistance) rather than confidentiality, and canonical origin allowlists prevent Host header poisoning and redirect hijacking.
5. **A)** Constructing password-reset links from untrusted `Host` or `X-Forwarded-Host` headers allows an attacker to poison the link so clicking it sends the victim's reset token to an external domain. B, C, and D are false.
6. **A)** If `kid` is interpolated into filesystem paths or SQL queries, an attacker can resolve a predictable key (such as empty bytes from `/dev/null` or a `UNION SELECT` constant) and forge valid HMAC signatures. B, C, and D are false.
7. **A)** Flask's `itsdangerous` prefixes compressed cookies with `.` (`zlib.compress` + Base64Url); the data is only signed for integrity, never encrypted, so anyone can decode and read its fields. B, C, and D are false.
8. **[public key; RSA public key; public PEM]** In `RS256` -> `HS256` key confusion, the server passes its own RSA public key bytes into an HMAC verifier as the symmetric key, letting anyone who possesses the public key sign forged `HS256` tokens.
9. **A)** Trusting a caller-supplied `jwk` or arbitrary `jku`/`x5u` URL allows an attacker to self-sign tokens with an attacker-generated keypair that the verifier then accepts as valid. B, C, and D are false.
10. **A, B, C)** CSPRNG secrets defeat offline cracking (`hashcat`/Flask unsign), hardened cookie flags mitigate XSS/CSRF/downgrade theft, and allowlisted `kid` lookups eliminate injection. D exposes credentials because JWS payloads are readable cleartext.

## References & Navigation

- **Previous Topic:** [[Server-Side Vulnerabilities and Input Sanitization]]
- **Next Topic:** [[Modern Web Exploitation GraphQL Prototype Pollution and Request Smuggling]]
- **Related Notes:** [[Web Reconnaissance and Client-Side Analysis]], [[Server-Side Vulnerabilities and Input Sanitization]], [[Cookies and Sessions]], [[Security & Authentication]], [[Hash Identification and Auditing]]
- **External References:** RFC 7515 (JSON Web Signature), RFC 7636 (PKCE for OAuth Public Clients), RFC 8725 (JWT Best Current Practices)
