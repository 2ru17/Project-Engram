---
id: ctf_stego_image_bit_planes
type: note
strand: CTF
category: Steganography
topic: "Image Steganography and Bit Planes"
status: completed
---

# Image Steganography and Bit Planes

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Steganography]] #[[Image Forensics]] #[[Digital Forensics]] #[[OSINT]]

---

## Overview

Image steganography conceals payloads inside raster containers without noticeably altering visual appearance, whereas steganalysis detects and extracts those hidden signals through structural inspection, metadata parsing, and bit-plane isolation. Understanding the physical difference between lossless spatial formats (PNG, BMP, GIF) and lossy frequency-domain formats (JPEG) determines whether Least Significant Bit (LSB) extraction or transform-domain tooling applies. Beyond pixel bits, authorized forensic triage inspects container chunk integrity, indexed color palettes, alpha transparency masks, and dimension headers (`IHDR`) where payloads and OSINT metadata frequently reside.

## Raster Container Structures and Steganographic Surfaces

Every major image format imposes distinct constraints on where hidden bytes survive decoding and re-saving.

| Format | Magic Signature (Hex) | Compression Model | Primary Steganographic Surfaces |
| :--- | :--- | :--- | :--- |
| **PNG** | `89 50 4E 47 0D 0A 1A 0A` | Lossless (DEFLATE in `IDAT`) | Spatial RGB/RGBA bit planes, `PLTE` order, `tEXt`/`zTXt`/`iTXt` chunks, tampered `IHDR` height |
| **JPEG** | `FF D8 FF` | Lossy (8x8 DCT + quantization) | Quantized DCT coefficients (`steghide`, `outguess`), EXIF/XMP tags, embedded `ThumbnailImage`, trailing bytes past `FF D9` |
| **BMP** | `42 4D` (`BM`) | Uncompressed raster array | Raw BGR LSB/bit planes, padding bytes at end of scanlines, header offset gaps |
| **GIF** | `47 49 46 38 37/39 61` | Lossless LZW + 256-color palette | Palette (`GCT`/`LCT`) LSB or color-map tricks, Graphics Control Extension frame delays, multi-frame diffs |

### PNG Chunk Architecture and `IHDR` Geometry

A valid PNG file begins with an 8-byte signature followed by sequential Type-Length-Value chunks: a 4-byte big-endian `Length`, a 4-byte ASCII `Type`, `Length` bytes of `Data`, and a 4-byte `CRC-32` computed over `Type + Data`.

| Offset Range (Bytes) | Field / Chunk | Significance in Forensics |
| :--- | :--- | :--- |
| `0 – 7` | PNG Signature | Always `89 50 4E 47 0D 0A 1A 0A`; single-byte edits break decoders |
| `8 – 11` | `IHDR` Length | Always `00 00 00 0D` (13 bytes) |
| `12 – 15` | `IHDR` Type | ASCII `IHDR` (start of `CRC-32` coverage) |
| `16 – 19` | Image Width | 32-bit big-endian unsigned integer |
| `20 – 23` | Image Height | 32-bit big-endian unsigned integer (common crop-tampering target) |
| `24 – 28` | Bit Depth, Color Type, Filter | Color types: `2` = RGB, `3` = Indexed (`PLTE`), `6` = RGBA |
| `29 – 32` | `IHDR` CRC-32 | Checksum over bytes `12 – 28`; validates repaired dimensions |

Run `pngcheck -v image.png` to inspect every chunk type, detect illegal trailing data beyond `IEND`, and flag `IHDR` CRC mismatches caused by cropped height values.

> [!tip] 60-Second Triage Pipeline
> Sweep metadata, structural chunk integrity, bit planes, DCT containers, and trailing EOF bytes before opening a GUI editor:
>
> ```bash
> file sample.* && exiftool -a -u -g1 sample.* | head -n 35
> pngcheck -v sample.png 2>/dev/null | head -n 25
> zsteg -a sample.png 2>/dev/null | head -n 30
> steghide info sample.jpg 2>/dev/null
> xxd sample.* | head -n 3 && echo "---" && xxd sample.* | tail -n 6
> ```

```mermaid
flowchart TD
    A["Image Artifact"] --> B["exiftool & strings & pngcheck"]
    B --> C{"Metadata or Trailing Bytes?"}
    C -->|Yes| D["Inspect EXIF, XMP, Thumbnails, or Carve EOF"]
    C -->|No| E{"Lossless PNG / BMP / GIF?"}
    E -->|Yes| F["zsteg -a & StegSolve Bit Planes"]
    E -->|No - JPEG| G["steghide info & stegseek Wordlist"]
    F --> H{"Readable Payload or Header?"}
    G --> H
    H -->|No| I["Check Palette, Alpha Channel, & IHDR Height"]
```

## Bit-Plane Mechanics and LSB Extraction

In an 8-bit RGB channel, pixel intensity spans $[0, 255]$ as bits $b_7 b_6 b_5 b_4 b_3 b_2 b_1 b_0$, where $b_7$ is the Most Significant Bit (MSB, weight $128$) and $b_0$ is the Least Significant Bit (LSB, weight $1$). Flipping $b_0$ alters intensity by at most $1/255$ ($\approx 0.39\%$), which is imperceptible to human vision while carrying arbitrary binary payloads.

### Payload Capacity Formula

For an uncompressed RGB or RGBA image of width $W$ and height $H$ using $C$ channels and $k$ least significant bits per channel:

$$\text{Capacity}_{\text{bytes}} = \left\lfloor \frac{W \times H \times C \times k}{8} \right\rfloor$$

For example, a $640 \times 480$ RGB image ($C = 3$) storing $k = 1$ LSB per channel holds $\lfloor (640 \times 480 \times 3 \times 1) / 8 \rfloor = 115{,}200\text{ bytes}$. Because JPEG recompression quantizes $8 \times 8$ Discrete Cosine Transform (DCT) frequency blocks rather than preserving exact spatial pixel values, spatial LSB payloads do not survive JPEG encoding.

### `zsteg` Configuration Syntax and Manual Python Extraction

In `zsteg`, extraction tuples follow `<bit_count>,<channels>,<bit_order>,<scan_order>` (for example, `b1,rgb,lsb,xy` extracts 1 LSB per channel across R, G, and B scanning horizontally left-to-right, top-to-bottom). Always check bit plane 1 (`b1` at bit index 1) and alternative channel orders (`bgr`, `rgba`) in addition to bit 0.

```bash
# Automated PNG/BMP LSB & metadata sweep
zsteg -a sample.png

# Extract a specific bit-plane tuple to an output file for file-type verification
zsteg sample.png -E "b1,rgb,lsb,xy" > extracted.bin && file extracted.bin
```

When custom channel skips, vertical (`yx`) scans, or bit reversals are needed, isolate and pack bits directly with `Pillow`:

```python
from PIL import Image

def extract_lsb_bytes(image_path: str, channel_indices=(0, 1, 2), limit: int = 256) -> bytes:
    """Extract 1 LSB per selected RGB channel in row-major (xy) order."""
    img = Image.open(image_path).convert("RGB")
    bits = []
    for y in range(img.height):
        for x in range(img.width):
            rgb = img.getpixel((x, y))
            for ch in channel_indices:
                bits.append(rgb[ch] & 1)
                if len(bits) >= limit * 8:
                    break
            if len(bits) >= limit * 8:
                break
        if len(bits) >= limit * 8:
            break

    out = bytearray()
    for i in range(0, len(bits) - 7, 8):
        val = 0
        for bit in bits[i : i + 8]:
            val = (val << 1) | bit  # MSB-first byte assembly
        out.append(val)
    return bytes(out)
```

To inspect visual shapes hidden in a single bit plane (such as text or QR codes), map `(channel >> bit_idx) & 1` to `255` or `0` in a grayscale image, or step through color planes inside StegSolve or GIMP (`Colors > Levels` / `Threshold`).

## Metadata, JPEG Tools, and Structural Anomalies

### ExifTool and JPEG DCT Extraction

Metadata often resolves both steganography and OSINT geolocation/attribution leads simultaneously via camera timestamps, software comments, GPS coordinates, or embedded uncropped thumbnails:

```bash
# Inspect all metadata tags and extract an embedded JPEG thumbnail
exiftool -a -u -g1 image.jpg
exiftool -b -ThumbnailImage image.jpg > thumb.jpg && file thumb.jpg

# Test JPEG/BMP/WAV Steghide extraction (empty passphrase first, then authorized wordlist)
steghide extract -sf image.jpg -p ""
stegseek image.jpg /usr/share/wordlists/rockyou.txt
```

Unlike naive spatial LSB, `steghide` embeds encrypted data across pseudo-random pairs of quantized DCT coefficients using a graph-theoretic matching algorithm to preserve first-order histogram statistics.

> [!warning] Classic CTF Pitfall
> Never conflate a **PNG `IHDR` CRC-32 mismatch** with **trailing data after `IEND`**, and never cross-apply container-specific tools: `zsteg` supports lossless PNG/BMP only (failing on JPEG), while `steghide` supports JPEG/BMP/WAV/AU (not PNG). When a PNG refuses to open in strict viewers (Chrome/Firefox) yet renders half-height in lenient viewers (`eog`/Preview), `pngcheck -v` will immediately show a CRC error in `IHDR`—indicating tampered width/height bytes at offsets `16..23` rather than corrupt `IDAT` data.

### Palette, Alpha, Multi-Frame, and `IHDR` Height Repairs

- **Alpha Channel Masking:** In RGBA images, pixels with alpha $A = 0$ render completely transparent in standard viewers while retaining readable R/G/B values underneath. Isolating RGB without alpha or flattening against contrasting layers exposes concealed markings.
- **Indexed Palette (`PLTE` / GIF) Anomalies:** Near-identical RGB entries in a palette hide text that becomes legible when palette indices are remapped to high-contrast colors. For animated GIFs, coalesce frames (`convert -coalesce anim.gif frame_%03d.png`) and inspect timing delays or frame differences.
- **Channel Differencing:** Comparing a suspect image against a clean reference cover with `PIL.ImageChops.difference(img1, img2)` highlights modified pixels instantly.
- **Tampered `IHDR` Dimensions:** Shrinking PNG height in `IHDR` causes decoders to stop rendering before the lower region of the image. Restoring the true height (or searching heights that match the stored `IHDR` CRC-32) recovers clipped pixels:

```python
import struct
import zlib

def search_png_height(raw_bytes: bytearray, max_height: int = 4096) -> int | None:
    """Recover original PNG height by matching the stored IHDR CRC-32 checksum."""
    stored_crc = struct.unpack(">I", raw_bytes[29:33])[0]
    for h in range(1, max_height + 1):
        candidate = bytearray(raw_bytes[12:29])
        candidate[8:12] = struct.pack(">I", h)  # Offset 20..23 relative to file start
        if (zlib.crc32(candidate) & 0xFFFFFFFF) == stored_crc:
            return h
    return None
```

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** `banner.png` displays as a $640 \times 240$ RGB image with an abrupt bottom cut, and `pngcheck -v banner.png` reports `CRC error in chunk IHDR (computed 1f12429c, expected bab34bb3)`.
>
> **First 33 Header Bytes (`xxd -l 33 banner.png`):**
>
> ```bash
> 00000000: 8950 4e47 0d0a 1a0a 0000 000d 4948 4452  .PNG........IHDR
> 00000010: 0000 0280 0000 00f0 0802 0000 00ba b34b  ...............K
> 00000020: b3                                       .
> ```
>
> **Hypothesis:** Width `0x00000280` (640) is intact, while height `0x000000f0` (240) was manually lowered without recomputing the stored `IHDR` CRC-32 (`0xbab34bb3`). Brute-forcing height $h \in [1, 4096]$ against `0xbab34bb3` recovers the original geometry.
>
> **Exact Python Repair:**
>
> ```python
> import struct, zlib
>
> raw = bytearray(open("banner.png", "rb").read())
> stored_crc = struct.unpack(">I", raw[29:33])[0]  # 0xbab34bb3
> for h in range(1, 4096):
>     ihdr = bytearray(raw[12:29])
>     ihdr[8:12] = struct.pack(">I", h)
>     if (zlib.crc32(ihdr) & 0xFFFFFFFF) == stored_crc:
>         raw[20:24] = struct.pack(">I", h)        # h = 480 (0x000001e0)
>         open("banner_repaired.png", "wb").write(raw)
>         print(f"Restored height: {h}")
>         break
> # Viewing banner_repaired.png reveals the lower half: ENGRAM{1hdr_h31ght_r3st0r3d}
> ```

## Multiple Choice Questions

1. Why do spatial Least Significant Bit (LSB) payloads typically survive PNG encoding but break when re-saved as a standard JPEG?
    - **A)** PNG strips all EXIF metadata whereas JPEG preserves only alpha channels
    - **B)** PNG compresses pixel streams losslessly via DEFLATE, while JPEG applies lossy DCT quantization that alters exact pixel LSBs
    - **C)** JPEG uses 16-bit floating-point channels that lack an integer bit 0
    - **D)** PNG stores pixels in YCbCr color space rather than RGB

2. [INPUT] Compute the maximum raw payload capacity in bytes for a $400 \times 200$ uncompressed 24-bit RGB image when embedding $k = 1$ bit per color channel.

3. [MSQ] Which diagnostic inspections uncover hidden visual data in an RGBA PNG that appears visually blank or normal in a standard image viewer? (Select all that apply)
    - **A)** Inspecting RGB channels independently after stripping or flattening the alpha channel
    - **B)** Scanning spatial bit planes with `zsteg -a` or StegSolve
    - **C)** Checking `pngcheck -v` and `IHDR` bytes 20–23 for an artificially truncated image height
    - **D)** Running `steghide extract` on the PNG file

4. In `zsteg` notation, what does the extraction specifier `b1,bgr,lsb,yx` instruct the tool to read?
    - **A)** 1 bit from the MSB of blue-green-red channels scanning row-by-row
    - **B)** 1 bit from the LSB of blue, green, then red channels scanning column-by-column
    - **C)** Byte 1 of the PNG `PLTE` chunk in reverse order
    - **D)** 2 bits per pixel across RGB and alpha channels

5. [BLANK] Complete the image format byte-offset and header diagnostic table:

| Container | Offset / Marker | Structural Role |
| :--- | :--- | :--- |
| PNG | Bytes `20 – 23` | {{1}} |
| PNG | Bytes `29 – 32` | `IHDR` CRC-32 checksum over bytes `12 – 28` |
| JPEG | Marker `FF D9` | {{2}} |

6. Why can an embedded JPEG thumbnail extracted via `exiftool -b -ThumbnailImage` reveal redacted or cropped regions during forensic and OSINT analysis?
    - **A)** Thumbnails are generated by the original camera or editor and sometimes remain un-updated after the primary image is cropped or blurred
    - **B)** `exiftool` automatically reverses JPEG DCT quantization to reconstruct cropped margins
    - **C)** JPEG thumbnails store plaintext copies of every shell command executed on the host
    - **D)** `ThumbnailImage` stores the PNG `IHDR` CRC-32 value for brute-force height recovery

7. When comparing a suspect image against a known clean cover image to locate hidden pixel modifications, which operation directly isolates changed pixels?
    - **A)** Extracting `tEXt` chunks with `strings`
    - **B)** Computing pixel-wise difference (`ImageChops.difference`) between the two images
    - **C)** Re-encoding both images into animated GIF frames
    - **D)** Converting the RGB channels to uppercase ASCII characters

8. [INPUT] An 8-pixel row in a lossless PNG encodes one ASCII character (MSB-first) in the LSB of its Red channel (`b1,r,lsb,xy`). Given the 8 Red channel intensities `[120, 125, 120, 120, 120, 121, 120, 121]`, what exact case-sensitive single ASCII character is recovered?

9. [BLANK] Complete the PNG `IHDR` chunk byte-offset layout table (0-indexed from file byte 0):

| File Byte Range | Field Name | Value / Representation |
| :--- | :--- | :--- |
| `0 – 7` | PNG Signature | `89 50 4E 47 0D 0A 1A 0A` |
| `8 – 11` | `IHDR` Length | {{1}} (13 bytes big-endian) |
| `16 – 19` | {{2}} | 32-bit big-endian unsigned integer |

10. A PNG image has Color Type `6` (RGBA) and appears completely blank/transparent in a desktop viewer, yet `file` confirms valid `IDAT` streams and `zsteg` reports uniform zero LSBs. Which steganography mechanism should be tested next?
    - **A)** Alpha channel masking where pixels with `A = 0` conceal readable RGB pixel values beneath full transparency
    - **B)** Quantized $8 \times 8$ DCT extraction via `stegseek`
    - **C)** Re-saving the PNG as a quality-75 JPEG to normalize alpha transparency
    - **D)** Inspecting the RIFF `fmt ` chunk for 16-bit PCM sample rate mismatches

### Answer Key & Explanations

1. **B**. Lossless DEFLATE in PNG reconstructs exact byte values, whereas lossy DCT quantization in JPEG discards high-frequency precision and scrambles LSBs. A, C, and D misstate PNG/JPEG behavior.
2. **[30000; 30000 bytes; 30,000]** Applying $(400 \times 200 \times 3 \times 1) / 8 = 240{,}000 / 8 = 30{,}000$ bytes.
3. **A, B, C**. Alpha masking ($A=0$), LSB bit planes, and truncated `IHDR` heights all conceal data in PNGs. D is incorrect because `steghide` supports JPEG, BMP, WAV, and AU, not PNG.
4. **B**. `b1` selects 1 bit, `bgr` sets Blue-Green-Red channel order, `lsb` selects bit 0, and `yx` iterates vertically by column (`y`) before stepping horizontally (`x`). A, C, and D swap scan/bit semantics.
5. **[1: Image Height/Height/IHDR Height; 2: End of Image/EOI]** Bytes 20–23 of a PNG store the 4-byte big-endian height, while `FF D9` marks the JPEG End of Image (EOI) footer.
6. **A**. Editing tools frequently crop or blur the primary JPEG stream without regenerating the embedded EXIF thumbnail. B, C, and D describe impossible or incorrect mechanics.
7. **B**. Pixel-wise image subtraction (`ImageChops.difference`) produces zeros where pixels match and non-zero highlights wherever steganographic embedding altered channel values. A, C, and D do not compare pixel arrays directly.
8. **[=E]** Taking `v & 1` across `[120, 125, 120, 120, 120, 121, 120, 121]` yields binary `01000101` (`0x45`, decimal `69`), which maps to uppercase ASCII `E` (case-sensitive).
9. **[1: 00 00 00 0D/0000000D/0x0D; 2: Image Width/Width/IHDR Width]** Bytes `8–11` always store the 13-byte `IHDR` length as `00 00 00 0D`, and bytes `16–19` encode the 32-bit big-endian image width immediately preceding height (`20–23`).
10. **A**. Color Type `6` includes an alpha channel; setting $A = 0$ hides arbitrary RGB artwork from standard viewers until RGB is isolated or flattened. B applies to JPEG, C destroys lossless data, and D pertains to WAV audio.

## References & Navigation

- **Previous Topic:** [[Offline Competition Workflow and Strategy]]
- **Next Topic:** [[File Carving and Audio Forensics]]
- **Related Notes:** [[Universal Artifact Triage and Linux CLI]], [[CTF Cryptography and Visual Crypto]], [[Information Gathering and Reconnaissance]]
- **External References:** [W3C PNG Specification](https://www.w3.org/TR/png/), [ExifTool Documentation](https://exiftool.org/)
