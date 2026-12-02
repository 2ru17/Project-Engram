---
id: ctf_misc_encoding_esoteric_barcodes
type: note
strand: CTF
category: Scripting and Misc
topic: "Encoding Esoteric Formats and Barcode Recovery"
status: completed
---

# Encoding Esoteric Formats and Barcode Recovery

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Scripting and Misc]] #[[Encodings]] #[[Unicode]] #[[Data Representation]]

---

## Overview

Miscellaneous Capture The Flag challenges and forensic artifacts often encode textual or binary data inside unconventional representations—floating-point arrays, swapped Unicode byte orderings, invisible code points, whitespace sequences, 2D matrix barcodes, and esoteric programming languages. Diagnosing these encodings begins with measuring **character sets**, **visible length versus raw byte length**, and **structural parity** (such as IEEE-754 bit packing or QR finder geometries). Grounded in [[IEEE 754 Floating-Point Representation (Single & Double Precision)]] and [[CTF Cryptography and Visual Crypto]], systematic representation checks turn cryptic blobs into clean ASCII.

## Data-Representation and Byte-Order Encodings

When text looks structurally anomalous or carries numeric lists without cryptographic randomness, test deterministic representation transforms:

| Observed Signal | Underlying Representation | Decoding Command / Pattern |
| :--- | :--- | :--- |
| Decimal list (`72 52 71 123`) | Raw ASCII code points | `"".join(chr(int(x)) for x in vals)` |
| Float list (`1.74e+08`, `-2.1e-05`) | IEEE-754 `float32`/`float64` reinterpreted as bytes | `struct.pack('>f', x)` (or `'<f'`, `'>d'`) |
| CJK mojibake from ASCII-length text | Swapped UTF-16 endianness (`BE` read as `LE`) | `s.encode('utf-16-be').decode('utf-16-le')` |
| Normal text with abnormally high byte count | Unicode Variation Selectors (`U+E0100+`) or Tag Block (`U+E0000+`) | Inspect `[hex(ord(c)) for c in text]` |
| Trailing spaces & tabs at end of lines | Whitespace steganography (`stegsnow`) | `stegsnow -C suspect.txt` |

```mermaid
flowchart TD
    A["Anomalous Text or Numeric Blob"] --> B{"Compare Visible Chars vs Byte Count"}
    B -->|Byte count much larger| C["Inspect Unicode Code Points (ZWSP / Tag Block / Variation Selectors)"]
    B -->|Visible numeric or float arrays| D["Convert Integers (chr) or Pack IEEE-754 Floats"]
    B -->|Garbled CJK / Mojibake| E["Test UTF-16BE <-> UTF-16LE Byte Swap"]
    B -->|Geometric / Barcode Image| F["Scan zbarimg / ZXing or Reconstruct QR Finders"]
    B -->|Minimal 1-8 Char Alphabet| G["Identify Esolang (Brainf*ck, Whitespace, JSFuck)"]
```

### IEEE-754 Reinterpretation and Unicode Inspection in Python

Because a single-precision IEEE-754 float occupies 4 bytes (32 bits), four ASCII characters can be packed directly into one floating-point number (and 8 characters into a `double` `'>d'`):

```python
import struct

def unpack_ieee754_ascii(floats: list[float], fmt: str = ">f") -> bytes:
    """Reinterpret IEEE-754 float values as raw big/little-endian bytes."""
    return b"".join(struct.pack(fmt, val) for val in floats)

def inspect_unicode_anomalies(text: str) -> list[tuple[int, str]]:
    """Surface non-ASCII or invisible Unicode code points (Variation Selectors / Tag Blocks)."""
    return [(idx, hex(ord(ch))) for idx, ch in enumerate(text) if ord(ch) > 0x7F or ord(ch) in (0x09, 0x20)]
```

Use the interactive studio below to inspect how 32-bit sign, biased exponent (bias 127), and 23-bit mantissa fields map raw ASCII bytes (such as `0x454E4752` for `"ENGR"`) into floating-point scalars:

```simulator:ieee754-float
IEEE-754 Single Precision (32-bit) Byte-Packing Layout:
  Sign (1b) | Exponent (8b, bias 127) | Significand (23b)
  ASCII "ENGR" = 0x45 0x4E 0x47 0x52 -> 0x454E4752
  Big-Endian float32: 3300.45751953125
  Little-Endian re-pack ("<f") reverses bytes to "RGNE"
```

Unicode Tag Characters (`U+E0020` to `U+E007E`) encode printable ASCII directly by shifting each ASCII byte by `+0xE0000`, while Variation Selectors (`U+FE00`–`U+FE0F` and `U+E0100`–`U+E01EF`) map byte values `0x00`–`0xFF` invisibly onto ordinary carrier characters.

## 2D Barcodes and Matrix Recovery (QR, DataMatrix, MaxiCode)

A standard **QR Code** embeds deterministic geometric anchors alongside **Reed-Solomon error correction**:
- **Three Finder Patterns:** $7 \times 7$ concentric black-white-black squares located in the top-left, top-right, and bottom-left corners (establishing orientation and module scale).
- **Timing Patterns:** Alternating dark/light 1-module strips connecting the finder patterns across row 6 and column 6.
- **Format Information & Masking:** 15-bit format metadata beside the finders defines the **Error Correction Level** (`L` $\approx 7\%$, `M` $\approx 15\%$, `Q` $\approx 25\%$, `H` $\approx 30\%$ codewords recoverable) and the XOR data mask pattern ($0$–$7$).

```bash
# Decode standard QR, EAN, and Code128 barcodes from CLI
zbarimg --raw qr_code.png
```

When `zbarimg` fails on a partially obscured, mirrored, or cropped QR code:
1. Check mirror/rotation orientation (`convert qr.png -flop fixed.png`).
2. Restore missing **finder squares** and quiet zone (4-module white border) manually in an image editor; Reed-Solomon parity often automatically recovers missing payload modules once finder geometry aligns.
3. For hexagonal bullseye 2D barcodes (**MaxiCode**, common on logistics labels), use a ZXing decoder rather than QR-only utilities.

## Esoteric Languages and Visual Alphabets

| Language / Script | Visual Signature | Core Execution / Decoding Mechanism |
| :--- | :--- | :--- |
| **Brainf\*ck** | Exclusively `+ - < > [ ] . ,` | 8-instruction tape machine; run in an isolated offline interpreter |
| **Ook!** | Pairs of `Ook. Ook? Ook!` | Direct 1:1 token synonym for Brainf*ck |
| **JSFuck** | Only `[ ] ( ) ! +` | Valid JavaScript coercing type primitives (`![]` -> `false`, etc.) |
| **Whitespace** | Spaces, tabs, newlines only | Stack VM ignoring all non-whitespace characters |
| **Tap Code / Polybius** | Dot groups or `11`–`55` coordinate pairs | $5 \times 5$ grid (`I/J` merged) mapping `(row, col)` to letters |
| **Pigpen / Semaphore** | Grid-box fragments or dual-flag angles | Direct monoalphabetic symbol lookup |

> [!tip] 60-Second Triage Pipeline
> Measure character-vs-byte inflation, sniff hidden Unicode code points, check whitespace steganography, and test barcode decoding in one quick sequence:
>
> ```bash
> # 1. Detect invisible Unicode inflation and dump non-ASCII code points
> python3 -c 'import sys; s=open(sys.argv[1]).read(); print("chars:", len(s), "utf8_bytes:", len(s.encode()), "non_ascii:", [hex(ord(c)) for c in s if ord(c)>127][:12])' suspect.txt
>
> # 2. Check trailing-whitespace steganography and hex view
> stegsnow -C suspect.txt
> xxd suspect.txt | head -n 12
>
> # 3. Attempt direct and horizontally mirrored QR decode
> zbarimg --raw qr.png || (convert qr.png -flop qr_flop.png && zbarimg --raw qr_flop.png)
> ```

> [!warning] Classic CTF Pitfall
> **Base32 vs. Base64 Padding, QR Mask Confusion, and Float Endianness Reversals:**
> - **Base32 vs. Base64:** Base32 strings use only uppercase `A–Z` and digits `2–7` (never `0, 1, 8, 9`) padded with `=` to multiples of 8 characters; feeding a Base32 string into `base64 -d` produces gibberish instead of raising an obvious hint.
> - **IEEE-754 Endianness & Precision Loss:** Packing a `float32` list with little-endian `'<f'` when it was exported big-endian reverses every 4-byte ASCII chunk (`"RGNE"` instead of `"ENGR"`). Furthermore, rounding floats to 2 decimal places during manual transcription destroys low-order mantissa bits and corrupts the trailing ASCII bytes.
> - **Inverted QR Polarity:** Dark-mode or color-inverted QR codes fail `zbarimg` silently until inverted back to dark modules on a light 4-module quiet zone (`convert qr.png -negate fixed.png`).

> [!example] Worked Artifact Reconstruction
> **Scenario:** A misc challenge provides `telemetry.txt` containing four floating-point readings:
> `[3300.45751953125, 12.842626571655273, 4.153065447098925e-08, 2.6219726572913846e+20]`.
> 1. **Signal Hypothesis:** Wide dynamic range spanning $10^{-8}$ to $10^{20}$ with exact binary fractions signals raw ASCII bytes reinterpreted as IEEE-754 single-precision floats rather than physical sensor noise.
> 2. **Endianness Test:** Packing the first scalar with `struct.pack("<f", 3300.45751953125)` returns `b"RGNE"`, immediately diagnosing big-endian byte order (`">f"`).
> 3. **Exact Solver:** Packing all four scalars as `">4f"` reconstructs the complete flag losslessly:
>
> ```python
> import struct
> vals = [3300.45751953125, 12.842626571655273, 4.153065447098925e-08, 2.6219726572913846e+20]
> print(struct.pack(">4f", *vals).decode("ascii"))
> # Output: ENGRAM{f32_pack}
> ```

## Multiple Choice Questions

1. Why does comparing `len(text)` in Python against `len(text.encode("utf-8"))` immediately expose hidden Unicode Tag Block or Variation Selector steganography?
    - **A)** Supplementary Unicode code points such as `U+E0000+` occupy 4 UTF-8 bytes per invisible character, inflating the UTF-8 byte length well beyond visible ASCII characters
    - **B)** `len(text.encode("utf-8"))` automatically decrypts AES-ECB strings embedded inside text files
    - **C)** Python `len(text)` ignores every lowercase ASCII letter
    - **D)** UTF-8 adds 4 padding bytes to every whitespace character

2. [MSQ] Which diagnostic transformations resolve garbled or corrupted 2D QR codes before brute-forcing individual payload modules? (Select all that apply)
    - **A)** Adding a clean 4-module white quiet zone around the matrix edges
    - **B)** Repairing the three $7 \times 7$ corner finder squares and timing strips so decoders detect module grid alignment
    - **C)** Flipping mirrored images horizontally (`-flop`) and testing high contrast thresholding
    - **D)** Running `steghide extract` on the PNG QR image

3. If a Python script outputs CJK mojibake (`"桴獩..."`) when reading an ASCII text payload, which encoding error most likely occurred?
    - **A)** UTF-16 bytes encoded with one endianness (such as `UTF-16BE`) were decoded using the opposite endianness (`UTF-16LE`)
    - **B)** The text was compressed twice with `xz`
    - **C)** The characters were XORed with a 4096-bit RSA key
    - **D)** Every byte was converted to octal instead of hexadecimal

4. [INPUT] At Error Correction Level `H`, approximately what maximum percentage of damaged QR codewords can Reed-Solomon recovery restore (enter integer percentage without `%`)?

5. [BLANK] Complete the encoding and esoteric representation diagnostic table:

| Observable Pattern | Underlying Representation | Decoding Strategy |
| :--- | :--- | :--- |
| Array of `float32` scalars | IEEE-754 packed bytes | {{1}} |
| `Ook. Ook? Ook!` token stream | Esoteric language | {{2}} |
| Exclusively `[ ] ( ) ! +` syntax | JSFuck | Evaluate inside isolated non-privileged JS AST/sandbox |

6. Why do hexagonal 2D barcodes with a central bullseye target (**MaxiCode**) fail under standard QR readers such as `zbarimg`?
    - **A)** MaxiCode uses hexagonal module grids, a central concentric bullseye finder, and distinct Reed-Solomon framing unsupported by square-grid QR scanners
    - **B)** MaxiCode always encrypts data with AES-256-GCM
    - **C)** `zbarimg` parses only 1D audio spectrograms
    - **D)** MaxiCode encodes data exclusively inside PNG `tEXt` comments

7. When unpacking a list of IEEE-754 `float32` numbers with `struct.pack("<f", val)`, the output reads `b"RGNE"` followed by reversed 4-byte ASCII words. What fix immediately recovers the intended text?
    - **A)** Switch the format specifier from little-endian `"<f"` to big-endian `">f"`
    - **B)** Truncate each float to two decimal places before packing
    - **C)** Pass the bytes through `UTF-16LE` decoding
    - **D)** XOR every byte with `0xFF`

8. [INPUT] Inspecting invisible characters inside a text file reveals the Unicode Tag Block sequence `U+E0045 U+E004E U+E0047 U+E0052 U+E0041 U+E004D`. Subtract `0xE0000` from each code point and enter the exact case-sensitive ASCII word.

9. [MSQ] Which observed character-set signatures accurately identify their underlying encoding or esoteric representation? (Select all that apply)
    - **A)** Strictly uppercase `A–Z`, digits `2–7`, and `=` padding in 8-character blocks -> Base32
    - **B)** Exclusively `+ - < > [ ] . ,` tokens -> Brainf*ck
    - **C)** Alternating trailing spaces and tabs at line ends -> Whitespace steganography (`stegsnow`)
    - **D)** Base32 strings routinely contain digits `0`, `1`, `8`, and `9` to maximize density

10. [BLANK] Complete the QR Code structural and Reed-Solomon specification table:

| QR Component / Level | Specification | Purpose |
| :--- | :--- | :--- |
| Corner Finder Patterns | Three {{1}} concentric squares | Establish matrix orientation and module scale |
| Quiet Zone Border | Minimum {{2}}-module light margin | Separate matrix edges from surrounding noise |
| Error Correction Level `Q` | ~25% codeword recovery | Reed-Solomon tolerance against physical occlusion |

### Answer Key & Explanations

1. **A)** Code points above `U+FFFF` encode as 4-byte UTF-8 sequences while rendering zero visible glyphs in editors, causing `len(text.encode('utf-8'))` to diverge sharply from visible length. B, C, and D are false.
2. **A, B, C)** Restoring the quiet zone, repairing finder geometry for Reed-Solomon alignment, and fixing horizontal mirroring allow standard decoders to resolve damaged QR codes. D is wrong because `steghide` does not support PNG or QR pixel decoding.
3. **A)** Pairwise ASCII bytes interpreted with reversed 16-bit byte order (`0x68 0x69` -> `U+6869`) fall directly into the CJK Unified Ideographs block. B, C, and D do not produce deterministic CJK mojibake.
4. **[30; 30%]** QR Error Correction Level `H` (High) restores up to `30%` of damaged codewords (vs. L=7%, M=15%, Q=25%).
5. **[1: struct.pack('>f', x)/struct.pack; 2: Brainfuck/Ook!/Brainf*ck]** `struct.pack` reinterprets IEEE-754 floats back into raw bytes, and `Ook!` is a direct 1:1 dialect of Brainf*ck.
6. **A)** MaxiCode's hexagonal grid and central circular finder differ structurally from QR's square module grid and three corner finders, requiring a decoder like ZXing. B, C, and D are false.
7. **A)** `b"RGNE"` is the exact byte-reversed order of `b"ENGR"`, proving the 32-bit float bytes were packed in big-endian order (`">f"`). B corrupts mantissa bits, and C/D do not fix endianness.
8. **[=ENGRAM]** Subtracting `0xE0000` yields `0x45, 0x4E, 0x47, 0x52, 0x41, 0x4D`, which map in ASCII to the exact uppercase string `ENGRAM`.
9. **A, B, C)** Base32 restricts its alphabet to `A–Z` and `2–7` (omitting ambiguous `0, 1, 8, 9`), Brainf*ck uses the 8-symbol tape alphabet, and `stegsnow` encodes bits in trailing spaces/tabs. D is false.
10. **[1: 7x7/7×7; 2: 4]** Standard QR codes place three `7x7` finder squares in the top-left, top-right, and bottom-left corners surrounded by at least a `4`-module quiet zone.

## References & Navigation

- **Previous Topic:** [[Source Code Git History and Digital Footprint OSINT]]
- **Next Topic:** [[Constraint Solving Oracle Logic and Sandbox Concepts]]
- **Related Notes:** [[IEEE 754 Floating-Point Representation (Single & Double Precision)]], [[CTF Cryptography and Visual Crypto]], [[Image Steganography and Bit Planes]], [[Offline Competition Workflow and Strategy]]
- **External References:** [CyberChef Project](https://gchq.github.io/CyberChef/), [ISO/IEC 18004 QR Code Standard Overview](https://www.iso.org/standard/62021.html)
