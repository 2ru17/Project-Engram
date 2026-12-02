---
id: ctf_stego_file_carving_audio_forensics
type: note
strand: CTF
category: Steganography
topic: "File Carving and Audio Forensics"
status: completed
---

# File Carving and Audio Forensics

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[Steganography]] #[[File Carving]] #[[Audio Forensics]] #[[Digital Forensics]]

---

## Overview

When payloads reside outside pixel arrays—either appended past container end-of-file markers, wrapped inside polyglot files, or modulated across acoustic waveforms—analysts transition from spatial bit-plane inspection to file carving and signal forensics. File carving recovers embedded archives, documents, and images directly from raw byte streams using header/footer signatures without relying on filesystem allocation tables. Audio forensics complements carving by transforming time-domain PCM waveforms into frequency-domain spectrograms, decoding telephony/radio modulations (DTMF and SSTV), and inspecting PCM sample least significant bits.

## Polyglot Containers and Embedded File Signatures

Most standard decoders halt reading once they encounter a container's formal End-of-File (EOF) marker. Appending a second file (for example, `cat cover.jpg payload.zip > polyglot.jpg`) leaves the image valid while embedding a complete archive at a non-zero offset—or even creating a **polyglot** where `file` identifies JPEG/PNG while `unzip` resolves the ZIP End of Central Directory (`EOCD`) from the tail of the same file.

| Embedded Format | Header Signature (Hex) | Footer / Boundary Marker | Carving Consideration |
| :--- | :--- | :--- | :--- |
| **ZIP / DOCX / APK** | `50 4B 03 04` | `50 4B 05 06` (`EOCD` + 18+ bytes) | ZIP parsers scan backward from EOF for `EOCD` |
| **PNG** | `89 50 4E 47 0D 0A 1A 0A` | `49 45 4E 44 AE 42 60 82` | Bytes past `IEND` are ignored by image renderers |
| **JPEG** | `FF D8 FF` | `FF D9` | Embedded thumbnails also carry `FF D8`..`FF D9` pairs |
| **PDF** | `25 50 44 46` | `%%EOF` | Incremental PDF updates create multiple `%%EOF` markers |
| **gzip** | `1F 8B 08` | 8-byte trailer (CRC32 + ISIZE) | No fixed magic footer; relies on stream length or decompressor EOF |

```mermaid
flowchart LR
    A["Container / Raw Blob"] --> B["binwalk Signature & Entropy Scan"]
    B --> C{"Known Stream or Zip Polyglot?"}
    C -->|Yes| D["binwalk -e or unzip / 7z l"]
    C -->|No| E["foremost / scalpel Header-Footer Carving"]
    B --> F["grep -obUaP Offset Discovery"]
    F --> G["dd bs=1 skip=OFFSET Manual Carve"]
    D --> H["Re-run file Triage Recursively"]
    E --> H
    G --> H
```

## Automated and Manual File Carving Workflows

### `binwalk` and `foremost`

`binwalk` scans byte streams for known compressed headers, filesystem blocks, and high-entropy encrypted regions (`-E`), whereas `foremost` carves contiguous regions bounded by configured header and footer byte patterns (effective when carving raw disk dumps or unindexed blobs).

```bash
# Scan signatures and plot Shannon entropy regions to detect encrypted/compressed segments
binwalk artifact.bin
binwalk -E artifact.bin

# Recursively extract embedded archives and decompress streams into _artifact.bin.extracted/
binwalk -e -M artifact.bin

# Signature-based carving by explicit file types into carved_out/
foremost -t jpg,png,zip,pdf -i dump.bin -o carved_out/
```

> [!tip] 60-Second Triage Pipeline
> Sweep container signatures, EOF trailers, and audio spectrograms/DTMF tracks in a single non-destructive pass:
>
> ```bash
> file artifact.* && binwalk artifact.* | head -n 25
> grep -obUaP "\x50\x4b\x03\x04|\xFF\xD9|IEND" artifact.*
> unzip -l artifact.* 2>/dev/null || foremost -i artifact.* -o ./carved_out/
> sox audio.wav -n spectrogram -o spectrogram.png 2>/dev/null
> multimon-ng -t wav -a DTMF audio.wav 2>/dev/null
> ```

### Precision Manual Carving with `grep` and `dd`

Automated carvers occasionally misjudge stream end offsets or skip custom headers. Locate exact decimal byte offsets using Perl-compatible regex search (`grep -obUaP`), verify surrounding bytes with `xxd`, and slice cleanly with `dd`:

```bash
# Find exact decimal byte offsets of JPEG EOI (FF D9) or ZIP local headers (PK\x03\x04)
grep -obUaP "\xFF\xD9" cover.jpg
grep -obUaP "\x50\x4b\x03\x04" cover.jpg

# Carve appended data starting immediately after offset 0x2F1A (decimal 12058)
dd if=cover.jpg of=carved_tail.bin bs=1 skip=$((0x2F1A)) status=progress
file carved_tail.bin
```

Always set `bs=1` (or combine `iflag=skip_bytes` with a larger `bs` for multi-megabyte offsets to maintain speed without rounding errors) so `skip` counts exact bytes rather than 512-byte sectors.

> [!warning] Classic CTF Pitfall
> `binwalk` routinely emits false-positive LZMA, Zlib, or Unix path matches inside high-entropy PNG `IDAT` pixel streams and encrypted blobs; verify whether a candidate offset actually lies past `IEND` (`49 45 4E 44 AE 42 60 82`) or an image trailer before chasing extracted garbage. Similarly, JPEG images with EXIF thumbnails contain an *inner* `FF D8`..`FF D9` marker pair—slicing after the *first* `FF D9` instead of the *final* primary `FF D9` cuts straight through the middle of the main JPEG scan data.

## Audio Container Internals and Forensic Techniques

Uncompressed audio (`WAV` using RIFF chunks `RIFF` + `WAVE` + `fmt ` + `data`) preserves exact Pulse Code Modulation (PCM) sample integers, whereas lossy codecs (`MP3` frames with `ID3` or `FF FB` sync words) discard high-frequency components through psychoacoustic perceptual masking.

### Spectrogram Analysis and Frequency Resolution

Visual information (text, QR patterns, pixel sprites) can be synthesized into audio by mapping vertical pixel brightness to Short-Time Fourier Transform (STFT) frequency bins over time. Under an STFT with sampling rate $f_s$ and FFT window size $N$, frequency bin resolution $\Delta f$ and time resolution $\Delta t$ trade off inversely:

$$\Delta f = \frac{f_s}{N}, \qquad \Delta t \approx \frac{N}{f_s}$$

For a standard $f_s = 44{,}100\text{ Hz}$ track and window $N = 4096$, frequency resolution improves to $\Delta f \approx 10.77\text{ Hz}$, sharpening thin character strokes inside spectrograms. Check both linear and logarithmic frequency axes (up to Nyquist $f_s / 2 = 22{,}050\text{ Hz}$), and inspect left/right stereo channels independently:

```bash
# Generate a high-contrast spectrogram PNG using SoX
sox audio.wav -n spectrogram -o spectrogram.png

# Manipulate time/phase to expose reversed speech, sped-up clips, or stereo cancellation
sox input.wav reversed.wav reverse
sox input.wav halfspeed.wav speed 0.5
sox stereo.wav left.wav remix 1
sox stereo.wav diff.wav remix 1,2i      # Subtract Right channel from Left (L - R)
```

### Acoustic Signaling: Morse, DTMF, and SSTV

| Modulation Type | Acoustic Characteristics | Diagnostic Tool / Method |
| :--- | :--- | :--- |
| **Morse Code** | Discrete carrier-frequency tone bursts (`dit` vs `dah` 1:3 ratio) | Waveform zoom in Audacity or envelope threshold script |
| **DTMF** | Simultaneous pair of 1 low-group + 1 high-group sine tone per digit | `multimon-ng -t wav -a DTMF audio.wav` |
| **SSTV** | Long (30–120 s) rhythmic chirping/grating frequency-modulated scanlines | `qsstv` (virtual audio sink) or `sstv -d audio.wav -o frame.png` |
| **Audio LSB** | Uncompressed PCM WAV noise floor subtly altered | `steghide extract -sf audio.wav` or Python `wave` LSB extraction |

#### DTMF Row/Column Frequency Matrix

Dual-Tone Multi-Frequency signaling encodes keypad symbols by summing one row frequency and one column frequency:

| Row Frequency (Hz) | 1209 Hz | 1336 Hz | 1477 Hz | 1633 Hz |
| :--- | :--- | :--- | :--- | :--- |
| **697 Hz** | `1` | `2` | `3` | `A` |
| **770 Hz** | `4` | `5` | `6` | `B` |
| **852 Hz** | `7` | `8` | `9` | `C` |
| **941 Hz** | `*` | `0` | `#` | `D` |

### PCM Sample LSB Extraction in WAV Files

Because 16-bit signed PCM WAV samples store two bytes per sample in little-endian order (`[LSB_byte, MSB_byte]`), embedding typically targets bit 0 of the low byte (every 2nd byte in mono 16-bit streams) rather than altering the high byte, which would introduce audible clicks:

```python
import wave

def extract_wav_lsb(wav_path: str, sample_step: int = 2, limit_bytes: int = 128) -> bytes:
    """Extract bit 0 from periodic PCM frame bytes (step=2 targets low byte of 16-bit samples)."""
    with wave.open(wav_path, "rb") as w:
        raw = w.readframes(w.getnframes())

    bits = [raw[i] & 1 for i in range(0, min(len(raw), limit_bytes * 8 * sample_step), sample_step)]
    out = bytearray()
    for i in range(0, len(bits) - 7, 8):
        val = 0
        for b in bits[i : i + 8]:
            val = (val << 1) | b
        out.append(val)
    return bytes(out)
```

> [!example] Worked Artifact Reconstruction
> **Observed Artifact:** `evidence.jpg` (14,848 bytes) displays cleanly as a standard photograph, yet `grep -obUaP "\xFF\xD9" evidence.jpg` prints two matches (`1042` and `14080`), while `grep -obUaP "\x50\x4b\x03\x04" evidence.jpg` prints `14082`.
>
> **Hypothesis:** Offset `1042` is the EXIF thumbnail trailer; offset `14080`–`14081` is the primary JPEG `FF D9` EOI marker, immediately followed at byte `14082` (`0x3702`) by an appended ZIP archive containing an audio clip.
>
> **Exact Reconstruction Pipeline:**
>
> ```bash
> dd if=evidence.jpg of=carved.zip bs=1 skip=14082 status=none
> unzip -p carved.zip tone.wav > tone.wav && file tone.wav
> # tone.wav: RIFF (little-endian) data, WAVE audio, Microsoft PCM, 16 bit, mono 44100 Hz
> multimon-ng -t wav -a DTMF tone.wav
> # DTMF: 1 (697+1209 Hz)  5 (770+1336 Hz)  9 (852+1477 Hz)  0 (941+1336 Hz)
> # Recovered PIN-tagged flag: ENGRAM{c4rv3d_dtmf_1590}
> ```

## Multiple Choice Questions

1. Why does `unzip polyglot.jpg` often succeed on a file formed by concatenating `cover.jpg` followed by `secret.zip`, even though `file` identifies the artifact as JPEG?
    - **A)** ZIP archives ignore leading bytes because extractors locate the End of Central Directory (`EOCD`) from the end of the file
    - **B)** `unzip` automatically decompresses JPEG DCT coefficients into ZIP entries
    - **C)** `file` checks only the last four bytes of any artifact
    - **D)** JPEG headers share identical magic bytes (`50 4B 03 04`) with ZIP headers

2. [INPUT] Given a mono WAV recording sampled at $f_s = 44{,}100\text{ Hz}$ analyzed with an FFT window size of $N = 4096$, what is the frequency bin resolution $\Delta f$ in Hz (rounded to two decimal places)?

3. [MSQ] Which diagnostic commands recover or locate data appended past a JPEG `FF D9` End-of-Image marker? (Select all that apply)
    - **A)** `grep -obUaP "\xFF\xD9" image.jpg` followed by `dd` with exact byte offset
    - **B)** `binwalk -e image.jpg`
    - **C)** `foremost -i image.jpg -o carved/`
    - **D)** `zsteg -a image.jpg`

4. When inspecting a WAV recording for hidden spectrogram text in Audacity or Sonic Visualiser, why does increasing the FFT window size $N$ sharpen vertical text strokes at the cost of horizontal blur?
    - **A)** Larger $N$ increases frequency resolution ($\Delta f = f_s / N$) while lengthening the time window ($\Delta t = N / f_s$)
    - **B)** Larger $N$ doubles the audio sampling rate $f_s$ dynamically during playback
    - **C)** Larger $N$ strips the RIFF header checksum from the WAV container
    - **D)** Larger $N$ converts lossy MP3 perceptual masking back into lossless PCM

5. [BLANK] Complete the audio forensic modulation and DTMF lookup table:

| Signal Pattern | Underlying Technique | Expected Output / Tool |
| :--- | :--- | :--- |
| Simultaneous 770 Hz + 1336 Hz tones | DTMF keypad digit | {{1}} |
| 60-second rhythmic chirping scanlines | {{2}} | `qsstv` / `sstv` |
| Mono/stereo phase-inverted hidden voice | Channel cancellation | `sox stereo.wav out.wav remix 1,2i` |

6. Why must `dd if=dump.bin of=carved.bin bs=1 skip=12058` specify `bs=1` (or an explicit byte-skip flag) when carving from an arbitrary signature offset?
    - **A)** Without `bs=1`, `dd` defaults to `bs=512`, skipping $12{,}058 \times 512$ bytes instead of $12{,}058$ bytes
    - **B)** `dd` refuses to read binary files unless `bs=1` is passed
    - **C)** `bs=1` instructs `dd` to decompress gzip streams during copying
    - **D)** `skip` counts from the end of the file unless `bs=1` is set

7. In a 16-bit little-endian PCM WAV file, why does stepping every 2 bytes (`sample_step=2` starting at byte 0) avoid loud audible distortion compared to modifying odd-indexed bytes?
    - **A)** Even-indexed bytes store the least significant 8 bits of each 16-bit amplitude sample, whereas odd-indexed bytes hold the most significant bits and sign
    - **B)** Even-indexed bytes store only the RIFF metadata timestamps
    - **C)** Odd-indexed bytes are ignored by standard audio players
    - **D)** 16-bit WAV files store each sample in big-endian sign-magnitude format

8. [INPUT] A JPEG file contains an EXIF thumbnail ending with `FF D9` at decimal offset `2048` and a primary image ending with `FF D9` at decimal offset `18430`. At what exact decimal byte offset does an appended payload begin immediately after the primary JPEG's 2-byte `FF D9` trailer?

9. [BLANK] Complete the carving and audio signal boundary reference table:

| Artifact Observation | Technical Constraint / Rule | Exact Value |
| :--- | :--- | :--- |
| `binwalk` reports LZMA inside PNG `IDAT` | High-entropy DEFLATE false positive | Verify `IEND` (`49 45 4E 44 AE 42 60 82`) offset first |
| WAV sampled at $f_s = 48{,}000\text{ Hz}$ | Nyquist upper frequency limit ($f_s / 2$) | {{1}} Hz |
| Simultaneous 852 Hz + 1209 Hz DTMF burst | Row 3 + Column 1 frequency intersection | {{2}} |

10. Why can `sox stereo.wav diff.wav remix 1,2i` expose a hidden spoken flag buried underneath loud background music in a stereo WAV track?
    - **A)** Inverting channel 2 (`2i`) and summing it with channel 1 computes $L - R$, canceling identical center-panned music while preserving audio panned asymmetrically or phase-inverted
    - **B)** `remix 1,2i` converts 16-bit PCM frames directly into lossless PNG scanlines
    - **C)** `remix 1,2i` strips ZIP `EOCD` footers appended past the WAV `data` chunk
    - **D)** Inverting channel 2 doubles the WAV sampling rate $f_s$ to uncover ultrasonic frequencies

### Answer Key & Explanations

1. **A**. ZIP parsers locate the `EOCD` (`50 4B 05 06`) near EOF and calculate central directory offsets relative to the archive start or file tail, tolerating prepended image data. B, C, and D are false.
2. **[10.77; 10.77 Hz; 10.7666]** Using $\Delta f = f_s / N = 44{,}100 / 4096 \approx 10.7666\text{ Hz}$, which rounds to `10.77 Hz`.
3. **A, B, C**. `grep` + `dd`, `binwalk -e`, and `foremost` all locate or carve embedded/appended signatures in JPEG containers. D fails because `zsteg` supports PNG and BMP, not JPEG.
4. **A**. By the Gabor uncertainty trade-off, widening $N$ narrows $\Delta f = f_s / N$ (finer frequency lines) while widening $\Delta t = N / f_s$ (coarser time slices). B, C, and D are incorrect.
5. **[1: 5; 2: SSTV/Slow-Scan Television]** Intersecting row 770 Hz and column 1336 Hz yields digit `5`, and rhythmic 30–120 s image-over-audio transmissions represent Slow-Scan Television (`SSTV`).
6. **A**. `dd`'s `skip` unit equals the input block size `ibs`/`bs` (default 512 bytes), so omitting `bs=1` (or `iflag=skip_bytes`) overshoots the target offset by $512\times$. B, C, and D are false.
7. **A**. Little-endian 16-bit PCM places the low byte at even offsets and the high byte (containing the sign bit and coarse magnitude) at odd offsets. B, C, and D misstate PCM byte layout.
8. **[18432; 0x4800]** Offset `2048` belongs to the embedded EXIF thumbnail; the primary JPEG ends at bytes `18430` (`FF`) and `18431` (`D9`), so the appended stream starts at offset `18432`.
9. **[1: 24000/24,000; 2: 7]** The Nyquist limit for $f_s = 48{,}000\text{ Hz}$ is $48{,}000 / 2 = 24{,}000\text{ Hz}$, and intersecting DTMF row 852 Hz with column 1209 Hz yields digit `7`.
10. **A**. Center-panned cover audio appears identically in both channels ($L = R$), so computing $L - R$ cancels the cover track and isolates signals placed with different stereo balance or inverted polarity. B, C, and D are false.

## References & Navigation

- **Previous Topic:** [[Image Steganography and Bit Planes]]
- **Next Topic:** [[PCAP Network Forensics]]
- **Related Notes:** [[Universal Artifact Triage and Linux CLI]], [[Archive Disk Memory and Log Forensics]]
- **External References:** [SoX Sound eXchange Manual](https://sox.sourceforge.net/Docs/Documentation), [Foremost & File Signatures Reference](https://en.wikipedia.org/wiki/List_of_file_signatures)
