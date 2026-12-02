---
id: ctf_crypto_visual_cryptography
type: note
strand: CTF
category: Cryptography
topic: "CTF Cryptography and Visual Crypto"
status: completed
---

# CTF Cryptography and Visual Crypto

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Cryptography]] #[[Visual Cryptography]] #[[RSA]] #[[Symmetric Encryption]]

---

## Overview

Applied cryptography in Capture The Flag challenges and security audits tests the distinction between reversible encodings, classical statistical ciphers, visual secret-sharing schemes, and mathematical misconfigurations in modern symmetric and asymmetric primitives. Rather than breaking ideal primitives like AES-256 or properly padded RSA-2048 by brute force, cryptanalysis targets structural leaks: deterministic ciphertexts, key reuse, missing padding, weak algebraic parameters, or improper key generation. Understanding both the algebraic attack surface and the defensive design invariants (authenticated encryption and randomized padding) bridges foundational number theory in [[OS Basics and Cryptography]] with practical diagnostics.

> [!tip] 60-Second Triage Pipeline
> Inspect unknown artifacts by profiling character sets, bit lengths, and structural headers before selecting a mathematical model. Run non-destructive format checks (`file`, `wc -c`, `base64 -d`, `xxd -r -p`) and verify whether symmetric ciphertexts exhibit 16-byte block alignment or repeating blocks.

## Encoding Pipelines vs. Ciphers

An **encoding** transforms representation deterministically without a secret key (reversible by anyone who identifies the format), whereas a **cipher** requires a secret key or exploits an algebraic flaw when misconfigured.

| Observed Character Set / Pattern | Likely Encoding / Format | CLI / Tool Transformation |
| :--- | :--- | :--- |
| `A-Za-z0-9+/` with `=` padding (len mod 4 = 0) | Base64 | `base64 -d` |
| `A-Z2-7` uppercase with `=` padding | Base32 | `base32 -d` or CyberChef `From Base32` |
| `eyJ...` three dot-separated Base64Url parts | JSON Web Token (JWT) | Decode header & payload (`tr '_-' '/+'`) |
| `0-9a-f` even length | Hexadecimal | `xxd -r -p` |
| Heavy punctuation across 85-char alphabet | Base85 / Ascii85 | CyberChef `From Base85` / Python `base64.b85decode` |
| `U2FsdGVkX1` Base64 prefix (`Salted__`) | OpenSSL symmetric ciphertext | `openssl enc -d` with cipher & KDF flags |

```mermaid
flowchart TD
    A["Unknown Text or Big Integers"] --> B{"Character Set Profile?"}
    B -->|Base64 / Base32 / Hex / Base85| C["Decode Pipeline (CyberChef Magic or chepy)"]
    B -->|Letters Only A-Z| D["Classical Analysis (ROT, Frequency, IC / Kasiski)"]
    B -->|Raw High-Entropy Bytes| E["Inspect XOR Crib or Symmetric Mode (ECB/CBC)"]
    B -->|Large Integers n, e, c| F["RSA Parameter Audit (Small e, Wiener, GCD, Fermat)"]
    B -->|Noisy Image Pairs| G["Visual Crypto Overlay (XOR / AND / OR / Shift)"]
```

### Automating Multi-Layer Pipelines with `chepy` and CyberChef

When payloads wrap multiple layers (such as Base85 inside Hex inside Base64), interactive decoding in **CyberChef** (`Magic` operation with Intensive Mode enabled) or scripted pipelines via `chepy` (the CLI/Python CyberChef counterpart) unwind layers deterministically:

```python
from chepy import Chepy

# Chain URL decode -> Hex decode -> Base64 decode -> UTF-8 output offline
decoded = (
    Chepy("464c41477b63686570795f706970656c696e657d")
    .from_hex()
    .out.decode("utf-8")
)
print(decoded)
```

### XOR Properties and Keystream Reuse

Bitwise XOR ($\oplus$) is involutive, associative, and commutative:

$$M \oplus K = C \iff C \oplus K = M$$

- **Single-Byte & Known-Prefix XOR:** Knowing a standard prefix (such as `FLAG{`) lets an analyst recover initial key bytes directly via $K_i = C_i \oplus P_i$. For repeating-key XOR, `xortool` estimates key length via byte-frequency coincidence before recovering each key position.
- **Many-Time Pad (Keystream Reuse):** Encrypting two plaintexts $P_1, P_2$ under the same keystream $K$ cancels $K$ upon XORing the ciphertexts:

$$C_1 \oplus C_2 = (P_1 \oplus K) \oplus (P_2 \oplus K) = P_1 \oplus P_2$$

Crib-dragging common words (`" the "`, `"http"`, `"FLAG{"`) across $C_1 \oplus C_2$ reveals segments of both plaintexts simultaneously—underscoring why stream ciphers (`CTR`, `ChaCha20`, OTP) must never reuse a nonce/key pair.

## Classical Ciphers and Statistical Cryptanalysis

- **Caesar / ROT ($k \in [1, 25]$) and Affine ($E(x) \equiv ax + b \pmod{26}$):** Small keyspaces ($25$ shifts for Caesar; $\phi(26) \times 26 = 12 \times 26 = 312$ keys for Affine where $\gcd(a, 26) = 1$) fall immediately to exhaustive search.
- **Monoalphabetic Substitution:** Preserves single-letter frequencies (`ETAOINSHRDLU` in English), digraphs (`TH`, `HE`, `IN`), and word boundaries, falling to frequency ranking and hill-climbing solvers (`quipqiup`).
- **Vigenere Cipher (Polyalphabetic):** Flattens letter frequencies across period $L$. **Kasiski examination** finds repeated $n$-grams in the ciphertext and takes $\gcd$ of their index distances to estimate key length $L$. **Friedman's Index of Coincidence ($IC$)** measures the probability that two randomly drawn letters in a ciphertext match:

$$IC = \frac{\sum_{i=1}^{26} f_i (f_i - 1)}{N(N - 1)}$$

where $f_i$ is the frequency count of letter $i$ and $N$ is ciphertext length. English text yields $IC \approx 0.0667$, whereas uniform random polyalphabetic text approaches $1/26 \approx 0.0385$. Partitioning ciphertext into $L$ cosets and computing average $IC$ peaks at the true key period $L$.

## Visual Cryptography

Introduced by Naor and Shamir, $(2, 2)$-threshold **Visual Cryptography** splits a secret binary image into two random-looking noisy share images ($S_1, S_2$). Individually, each share reveals zero statistical information about the secret; stacking them physically (transparencies) or digitally reconstructs the hidden graphic.

- **Subpixel Expansion (OR Model):** Each secret pixel expands into a $2 \times 2$ subpixel block across both shares. When stacked, white + white remains partially transparent ($50\%$ black), while complementary blocks overlap to $100\%$ solid black—equivalent to logical **OR** on dark pixels (`1 = black`).
- **Pixel-Wise Masking (XOR Model):** One image acts as a random noise key $K$ and the second stores $S_2 = \text{Secret} \oplus K$, where XORing pixels recovers the exact image cleanly without contrast loss.

```python
from PIL import Image, ImageChops

def combine_visual_shares(path_a: str, path_b: str) -> None:
    """Combine aligned 1-bit visual cryptography shares across XOR, OR, and AND."""
    a = Image.open(path_a).convert("1")
    b = Image.open(path_b).convert("1")
    if a.size != b.size:
        # Use NEAREST resampling so subpixel sharp edges are never blurred
        b = b.resize(a.size, Image.Resampling.NEAREST)
    ImageChops.logical_xor(a, b).save("combined_xor.png")
    ImageChops.logical_or(a, b).save("combined_or.png")
    ImageChops.logical_and(a, b).save("combined_and.png")
```

When shares appear scrambled after overlaying, verify identical dimensions (nearest-neighbor resize only), test 1–3 pixel horizontal/vertical alignments, check inverted shares (`ImageOps.invert`), or inspect StegSolve bit planes for concealed shares.

## Block Cipher Mode Pitfalls (ECB and CBC Concepts)

Modern symmetric primitives such as AES operate on 128-bit ($16$-byte) blocks, making the **mode of operation** critical for confidentiality and integrity:

- **AES-ECB (Electronic Codebook) Determinism:** Each plaintext block encrypts independently under the same key ($C_i = E_K(P_i)$). Identical 16-byte plaintext blocks produce identical 16-byte ciphertext blocks, leaking structural patterns and enabling conceptual block reordering ("cut-and-paste") or chosen-plaintext prefix inference when an application echoes encrypted secret blocks.
- **AES-CBC (Cipher Block Chaining) Malleability & Padding Oracles:** Decryption computes $P_i = D_K(C_i) \oplus C_{i-1}$ (with $C_0 = \text{IV}$). Because $C_{i-1}$ XORs directly onto the decrypted block $D_K(C_i)$, flipping bits in $C_{i-1}$ induces deterministic bit flips at the exact same byte offsets inside $P_i$. Furthermore, if a server returns distinct responses for invalid PKCS#7 padding versus valid-padding application errors, that side channel acts as a **padding oracle** allowing byte-by-byte plaintext deduction without knowing $K$.
- **Defensive Mitigation:** Always use **Authenticated Encryption with Associated Data (AEAD)** such as **AES-GCM** or **ChaCha20-Poly1305** (or Encrypt-then-MAC with constant-time tag verification before decryption) so tampered ciphertexts reject before unpadding occurs.

```simulator:security-lab
Interactive Cipher & Encoding Workbench:
  modes:  Classical substitution, XOR masking, AES-ECB vs CBC diffusion
  goal:   Compare deterministic block patterns against randomized IV/AEAD
  defend: Enforce unique nonces and authenticated encryption (AES-GCM)
```

## RSA and Modular Arithmetic Pitfalls

Textbook RSA defines modulus $n = pq$, Euler totient $\phi(n) = (p - 1)(q - 1)$, public exponent $e$ coprime to $\phi(n)$, private exponent $d \equiv e^{-1} \pmod{\phi(n)}$, encryption $c \equiv m^e \pmod{n}$, and decryption $m \equiv c^d \pmod{n}$. Real-world implementations fail whenever parameters violate cryptographic bounds or omit randomized OAEP padding:

| Weakness Condition | Mathematical Mechanism | Conceptual Remedy / Diagnostic |
| :--- | :--- | :--- |
| **Small $e$ without wrap** ($m^e < n$) | Integer $e$-th root $m = c^{1/e}$ recovers $m$ directly without $\phi(n)$ | Enforce OAEP padding so padded message size $\approx n$ |
| **Hastad's Broadcast** ($e$ ciphertexts, same $m$) | Distinct moduli $n_1, \dots, n_e$ yield $m^e \bmod \prod n_i$ via Chinese Remainder Theorem | Randomize every ciphertext independently with OAEP |
| **Wiener's Attack** (small $d$: $d < \frac{1}{3} n^{1/4}$) | Convergents of continued fraction expansion of $e/n$ expose $k/d$ | Choose standard $e = 65537$ so $d$ is near full bit-width of $n$ |
| **Fermat Factorization** ($|p - q|$ small) | $n = a^2 - b^2 = (a - b)(a + b)$ factors quickly starting at $a = \lceil \sqrt{n} \rceil$ | Sample $p$ and $q$ independently across full prime bit-length |
| **Shared Prime Across Moduli** | $\gcd(n_1, n_2) = p > 1$ breaks both keys in $O(\log n)$ time | Use CSPRNG entropy (`os.urandom`) per prime generation |
| **Common Modulus** (same $n$, coprime $e_1, e_2$) | Bezout's identity $e_1 x + e_2 y = 1$ yields $m \equiv c_1^x c_2^y \pmod{n}$ | Never share modulus $n$ across multiple key pairs |

> [!warning] Classic CTF Pitfall
> Assuming every small-$e$ RSA artifact ($e = 3$) falls to a direct integer cube root fails whenever $m^3 \ge n$ causes modular wraparound. Always verify whether $c$ is an exact $e$-th power before testing small multiples $c + kn$ or checking for multi-modulus broadcast conditions.

> [!example] Worked Artifact Reconstruction
> When auditing an unpadded RSA parameter bundle where $e = 3$ and the plaintext integer is short relative to the modulus ($m^3 < n$), modular reduction never occurs, so the ciphertext equals $m^3$ over the integers. Taking an arbitrary-precision integer cube root (`gmpy2.iroot(c, 3)`) inverts the encryption without factoring $n$ and decodes the big-endian bytes back into the synthetic token `ENGRAM{oaep_prevents_small_e_roots}`, illustrating why OAEP padding is mandatory.

```python
import math
from Crypto.Util.number import inverse, long_to_bytes

def fermat_factor(n: int, max_steps: int = 100000) -> tuple[int, int] | None:
    """Factor RSA modulus n when primes p and q lie close to sqrt(n)."""
    a = math.isqrt(n)
    if a * a < n:
        a += 1
    for _ in range(max_steps):
        b2 = a * a - n
        b = math.isqrt(b2)
        if b * b == b2:
            return (a - b, a + b)
        a += 1
    return None
```

## Multiple Choice Questions

1. Why does reusing the same keystream $K$ across two stream-cipher messages ($C_1 = P_1 \oplus K$ and $C_2 = P_2 \oplus K$) compromise confidentiality?
    - **A)** Computing $C_1 \oplus C_2$ eliminates $K$, yielding $P_1 \oplus P_2$ for crib-dragging
    - **B)** XORing two ciphertexts reveals the RSA modulus $n$ directly
    - **C)** Keystream reuse turns AES-CTR into AES-CBC padding
    - **D)** $C_1 \oplus C_2$ always equals the plaintext of $P_1$ in lowercase ASCII

2. [INPUT] Using Vigenere statistical analysis, what approximate Index of Coincidence ($IC$) value characterizes standard monoalphabetic English text (rounded to three decimal places)?

3. [MSQ] Which conditions render a textbook RSA implementation vulnerable without factoring a properly sized modulus by brute force? (Select all that apply)
    - **A)** Using unpadded $e = 3$ when $m^3 < n$
    - **B)** Choosing primes $p$ and $q$ such that $|p - q|$ is very small (Fermat factorization)
    - **C)** Selecting an exceptionally small private exponent $d < \frac{1}{3} n^{1/4}$ (Wiener's attack)
    - **D)** Using randomized OAEP padding with $e = 65537$ and independent 2048-bit CSPRNG primes

4. When resizing misaligned visual cryptography share images to match dimensions before combining them, why must `Image.Resampling.NEAREST` (nearest-neighbor) be used rather than bilinear or bicubic interpolation?
    - **A)** Bilinear/bicubic smoothing blends black-and-white subpixels into gray values, destroying binary XOR/OR alignments
    - **B)** `Pillow` refuses to save PNGs unless `NEAREST` resampling is called first
    - **C)** Nearest-neighbor scaling automatically brute-forces 1–3 pixel spatial offsets
    - **D)** Bilinear interpolation strips the PNG `IHDR` height field

5. [BLANK] Complete the block cipher mode property and defense table:

| Mode | Structural Vulnerability | Recommended Mitigation |
| :--- | :--- | :--- |
| AES-ECB | Deterministic block mapping ($P_i = P_j \implies C_i = C_j$) | {{1}} |
| AES-CBC | {{2}} | Encrypt-then-MAC or AEAD verified in constant time before unpadding |

6. Under CBC decryption ($P_i = D_K(C_i) \oplus C_{i-1}$), what happens if an unauthenticated byte in ciphertext block $C_{i-1}$ is flipped at bit position $b$?
    - **A)** Only block $P_i$ experiences a corresponding deterministic flip at bit position $b$, while block $P_{i-1}$ scrambles pseudorandomly
    - **B)** Every block from $P_1$ through $P_i$ reverses bit order
    - **C)** The secret key $K$ is leaked directly inside the initialization vector
    - **D)** Block $P_{i-1}$ changes deterministically by 1 bit while $P_i$ stays intact

7. In a common-modulus RSA scenario where the same plaintext $m$ is encrypted under the same modulus $n$ using two coprime exponents $e_1$ and $e_2$, which theorem allows recovery of $m$ without factoring $n$?
    - **A)** Bezout's identity ($e_1 x + e_2 y = 1$) via the Extended Euclidean Algorithm
    - **B)** Fermat's Little Theorem applied to the Index of Coincidence
    - **C)** Kasiski examination over hex ciphertext pairs
    - **D)** The Birthday Paradox on 128-bit CBC blocks

8. Why does an OpenSSL symmetric ciphertext blob beginning with `U2FsdGVkX1` decode cleanly as `"Salted__"` in ASCII after Base64 decoding?
    - **A)** `openssl enc` prepends an 8-byte `"Salted__"` magic header followed by an 8-byte random salt before key derivation
    - **B)** OpenSSL always uses `"Salted__"` as the static AES encryption key
    - **C)** `U2FsdGVkX1` indicates a JWT signed with HMAC-SHA256
    - **D)** OpenSSL wraps every AES output inside a ZIP `EOCD` container

9. [INPUT] In a single-byte XOR cipher where plaintext byte `0x45` (`'E'`) maps to ciphertext byte `0x27`, what is the recovered key byte in lowercase `0x`-prefixed hexadecimal?

10. Why does OAEP (Optimal Asymmetric Encryption Padding) mitigate both small-$e$ integer root recovery and Hastad's broadcast attack in RSA?
    - **A)** Randomized padding expands every plaintext to the full bit-width of the modulus $n$ and ensures distinct padded integers per encryption
    - **B)** OAEP replaces modular exponentiation with AES-ECB block chaining
    - **C)** OAEP forces $p$ and $q$ to differ by at most 2
    - **D)** OAEP removes the public exponent $e$ from the certificate

### Answer Key & Explanations

1. **A)** Because XOR is associative and self-inverse ($K \oplus K = 0$), XORing two ciphertexts encrypted under the same keystream cancels $K$, leaving $P_1 \oplus P_2$ exposed to crib-dragging. B, C, and D are false.
2. **[0.067; 0.066; 0.068]** Standard English monoalphabetic text exhibits an Index of Coincidence near $0.067$, whereas uniform random letters yield $1/26 \approx 0.0385$.
3. **A, B, C)** Unpadded $e = 3$ with $m^3 < n$ yields an exact integer cube root, close primes $|p - q|$ fall to Fermat factorization, and small $d < \frac{1}{3}n^{1/4}$ falls to Wiener's continued-fraction attack. D describes standard secure RSA-OAEP.
4. **A)** Nearest-neighbor scaling preserves crisp binary pixel values (`0` and `255`), whereas bilinear/bicubic interpolation blurs edges into gray values and destroys subpixel XOR/OR alignments. B, C, and D are incorrect.
5. **[1: AES-GCM/ChaCha20-Poly1305/AEAD; 2: Padding oracle/Bit-flipping malleability]** Authenticated encryption modes such as AES-GCM or ChaCha20-Poly1305 replace deterministic ECB, and CBC without MAC verification is vulnerable to padding-oracle and bit-flipping malleability attacks.
6. **A)** Because $P_i = D_K(C_i) \oplus C_{i-1}$, flipping bit $b$ of $C_{i-1}$ deterministically flips bit $b$ of $P_i$, while $D_K(C_{i-1})$ scrambles block $P_{i-1}$ pseudorandomly. B, C, and D misstate CBC decryption mechanics.
7. **A)** When $\gcd(e_1, e_2) = 1$, Bezout's identity yields integers $x, y$ with $e_1 x + e_2 y = 1$, enabling recovery via $c_1^x c_2^y \equiv m^{e_1 x + e_2 y} \equiv m \pmod n$. B, C, and D are unrelated.
8. **A)** `openssl enc` prepends the 8-byte ASCII prefix `"Salted__"` followed by an 8-byte random salt; Base64-encoding `"Salted__"` always begins with `U2FsdGVkX1`. B, C, and D are false.
9. **[0x62]** Computing $0\text{x}45 \oplus 0\text{x}27$ (`01000101 ^ 00100111 = 01100010`) yields `0x62` (`'b'`).
10. **A)** OAEP applies randomized mask generation to expand every message to the full modulus bit-width, preventing $m^e < n$ integer roots and preventing identical plaintexts across recipients in Hastad's broadcast attack. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[Windows Artifacts EVTX Registry and Timeline Forensics]]
- **Next Topic:** [[Hash Identification and Auditing]]
- **Related Notes:** [[OS Basics and Cryptography]], [[Security]], [[Image Steganography and Bit Planes]], [[Cookies and Sessions]]
- **External References:** [CryptoHack Learning Platform](https://cryptohack.org/), [CyberChef Project](https://gchq.github.io/CyberChef/)
