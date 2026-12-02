---
id: ctf_osint_geolocation_chronolocation_documents
type: note
strand: CTF
category: OSINT
topic: "Geolocation Chronolocation and Document OSINT"
status: completed
---

# Geolocation Chronolocation and Document OSINT

> [!info] Document Metadata
> - **Strand:** `=this.strand`
> - **Category:** `=this.category`
> - **Topic:** `=this.topic`
> - **Status:** `=this.status`

**Tags:** #[[Computer Science]] #[[CTF]] #[[OSINT]] #[[Geolocation]] #[[Metadata]] #[[Digital Forensics]]

---

## Overview

Media and document OSINT recover physical locations, capture timestamps, and concealed attribution clues from photographs, PDFs, and office documents. Rather than immediately feeding an entire photo into automated visual search, disciplined **GEOINT** extracts linguistic, architectural, transit, and solar-shadow clues systematically before corroborating candidates on street-level maps. Similarly, **Document OSINT** inspects underlying container metadata, unrendered white-on-white layers, embedded XML trees, and normalized UTC timelines to uncover context invisible to casual readers.

## Image Metadata and Pre-Map Clue Extraction

Begin every image investigation by checking embedded metadata before relying on visual deduction—remembering that most social media platforms strip EXIF tags on upload whereas challenge-supplied original files frequently retain GPS or camera telemetry:

```bash
# Extract GPS coordinates, camera model, software tags, and creation timestamps
exiftool -gpslatitude -gpslongitude -Make -Model -CreateDate -Software photo.jpg
```

When EXIF GPS tags are absent or intentionally redacted, write down environmental clues **before** opening any map interface:
1. **Language & Script:** Signage alphabets, diacritics, storefront slogans, telephone format codes, and domain extensions (`.jp`, `.ph`, `.de`).
2. **Traffic Geometry:** Driving side (right-hand traffic in the Philippines, US, continental Europe vs. left-hand traffic in Japan, UK, Singapore, Australia), road center-line colors (yellow vs. white), and license plate color bands/aspect ratios.
3. **Infrastructure & Transit:** Utility pole material (octagonal concrete vs. wood), cross-arm insulators, street-lamp geometry, sidewalk tile motifs, and transit liveries (bus operators, rail pillars, regional public transit route signs).
4. **Reflections & Micro-Clues:** Zoom into glass windows, side mirrors, badges, receipts, and background monitors; crop **only** one distinctive landmark or storefront sign when performing reverse image searches (Google Lens, Bing Visual Search, or Yandex Images, which often excels on architecture and non-Western street scenes).

```mermaid
flowchart TD
    A["Photo / Media Artifact"] --> B["exiftool GPS, Timestamps & Thumbnail Check"]
    B --> C{"Valid Coordinates Present?"}
    C -->|Yes| D["Plot & Verify Visually on Street View"]
    C -->|No| E["Log Language, Traffic Side, Architecture & Signs"]
    E --> F["Crop Single Landmark for Reverse Image Search"]
    F --> G["Cross-Check Terrain & Shadows (SunCalc)"]
    D --> H["Confirm Exact Spot via Two Visual Landmarks"]
    G --> H
```

## Coordinate Systems and Conversions

GEOINT challenges express locations across Decimal Degrees (DD), Degrees-Minutes-Seconds (DMS), Open Location Codes (Plus Codes), and Military Grid Reference System (MGRS) strings.

$$\text{DD} = \text{Degrees} + \frac{\text{Minutes}}{60} + \frac{\text{Seconds}}{3600}$$

Apply a negative sign for **South** latitudes and **West** longitudes.

| Format | Example Notation | Decoding / Interpretation |
| :--- | :--- | :--- |
| **Decimal Degrees (DD)** | `14.5632, 120.9947` | Direct latitude/longitude decimals for map pinning |
| **DMS** | `14°33'47.5"N 120°59'40.9"E` | Convert via $D + M/60 + S/3600$ to DD |
| **Plus Code (OLC)** | `7Q63HX7V+7V` (or `HX7V+7V City`) | Base-20 grid using `23456789CFGHJMPQRVWX` |
| **MGRS** | `51P TT 840 110` | Grid Zone Designator + 100km Square + Easting/Northing |

## Chronolocation and Timeline Normalization

**Chronolocation** determines *when* a photograph or event occurred by combining physical cues with temporal records:
- **Shadow Azimuth & Elevation:** Given a verified location and date, the direction and length ratio of vertical object shadows determine solar azimuth and time of day (modeled with **SunCalc**). Shadows pointing north at solar noon place the observer in the Northern Hemisphere north of the subsolar point.
- **Environmental Corroboration:** Match sky conditions against historical weather archives, seasonal foliage, temporary street banners, construction phases, or visible vehicle model years.
- **Timezone Clock Skew:** Device EXIF timestamps reflect the camera's local clock (which may suffer timezone misconfiguration or clock drift). Always normalize every gathered event timestamp to **UTC** first when assembling cross-source investigation timelines.

## Document OSINT (PDF, Office XML, and Tamper Checks)

Public documents often conceal revision notes, author usernames, hidden text layers, or uncropped images:

```bash
# PDF metadata, text extraction (exposes white-on-white or off-page text), and uncompression
pdfinfo report.pdf
pdftotext report.pdf - | grep -iE "flag|author|secret"
qpdf --qdf --object-streams=disable report.pdf expanded.pdf

# Office documents (.docx, .xlsx, .pptx) are ZIP containers storing structured XML & media
unzip -q document.docx -d docx_unpacked/
ls -la docx_unpacked/docProps/ docx_unpacked/word/media/
grep -rnE "author|comment|http|flag" docx_unpacked/
```

For image tamper analysis, **Error Level Analysis (ELA)** visualizes differences in JPEG recompression error across $8 \times 8$ DCT blocks: recently spliced objects often exhibit higher error variance than the surrounding uniformly recompressed background (while cautioning that uniform flat textures naturally differ from high-edge regions).

> [!tip] 60-Second Triage Pipeline
> Sweep EXIF (including numeric GPS and embedded thumbnails), PDF invisible text layers, and Office OOXML archives in one terminal pass before launching any visual search:
>
> ```bash
> # 1. Full image metadata (all/unknown tags, numeric GPS, and embedded thumbnail extraction)
> exiftool -a -u -g1 -n photo.jpg
> exiftool -b -ThumbnailImage photo.jpg > thumb.jpg && file thumb.jpg
>
> # 2. PDF metadata, embedded images, and hidden white-on-white text layers
> pdfinfo report.pdf && pdfimages -list report.pdf
> pdftotext -layout report.pdf - | grep -iE "ENGRAM|flag|coord|utc"
>
> # 3. Unpack Office OOXML container and scan docProps, comments, and embedded media
> unzip -q brief.docx -d docx_out/
> grep -rnE "dc:creator|lastModifiedBy|comment|ENGRAM" docx_out/docProps/ docx_out/word/
> ```

> [!warning] Classic CTF Pitfall
> **EXIF Timezone Offsets, Hemisphere Sign Omissions, and Stale Thumbnails:**
> - Many cameras write `DateTimeOriginal` in local wall-clock time without populating `OffsetTimeOriginal`. Assuming local EXIF timestamps are UTC causes off-by-$N$-hour chronolocation failures when cross-checking SunCalc shadow azimuths or server logs.
> - Dropping the negative sign on **South** (`S`) latitudes or **West** (`W`) longitudes flips coordinates into the opposite hemisphere (e.g., turning Sydney `-33.86` into the North Pacific `+33.86`).
> - Image editors often crop the primary JPEG canvas while failing to regenerate the embedded EXIF `ThumbnailImage`, leaving redacted street signs, license plates, or sticky notes intact inside the thumbnail stream.

> [!example] Worked Artifact Reconstruction
> **Scenario:** A challenge supplies `field_brief.docx` containing an embedded street photo and asks for the normalized UTC timestamp and concealed review token.
> 1. **OOXML Container Extraction:** Unzipping `field_brief.docx` exposes `docProps/core.xml` (`<dc:creator>l.santos</dc:creator>`) and `word/media/image1.jpg`.
> 2. **EXIF GPS & Timezone Normalization:** Running `exiftool -GPSLatitude -GPSLongitude -DateTimeOriginal -OffsetTimeOriginal word/media/image1.jpg` outputs `14°33'54"N, 120°59'36"E` and `2025:05:12 16:30:00+08:00`. Converting DMS to DD gives `14.5650, 120.9933` (Manila), and subtracting `+08:00` normalizes the capture time to `2025-05-12T08:30:00Z`.
> 3. **XML Comment Pivot:** Inspecting `word/comments.xml` reveals a hidden reviewer note matching the normalized timestamp:
>
> ```bash
> unzip -p field_brief.docx word/comments.xml | grep -oE "ENGRAM\{[^}]+\}"
> # Output: ENGRAM{utc_shadow_0830z}
> ```

## Multiple Choice Questions

1. Why should an analyst crop to a single distinctive sign or landmark rather than submitting an entire street photograph to reverse image search?
    - **A)** Visual search engines match dominant composition clutter (sky, asphalt, crowds) across unrelated streets unless isolated to a unique object
    - **B)** Cropping forces reverse image search to restore stripped EXIF GPS headers automatically
    - **C)** Full-resolution JPEGs exceed TCP packet limits during upload
    - **D)** Cropped PNGs automatically convert MGRS strings into Plus Codes

2. [INPUT] Convert the latitude `14°30'00"N` into Decimal Degrees (DD) with one decimal place (numeric value only).

3. [MSQ] Which techniques uncover text or attribution hidden inside a public `.pdf` or `.docx` report? (Select all that apply)
    - **A)** Extracting text streams with `pdftotext` to expose white-on-white or image-occluded text
    - **B)** Inspecting `docProps/core.xml` and `comments.xml` after unzipping a `.docx` container
    - **C)** Checking `pdfinfo` and `exiftool` for author, creator tool, and modification timestamps
    - **D)** Running `zsteg -a` on a `.pdf` file to decode DEFLATE streams

4. When building a cross-platform timeline from server logs, social media posts, and camera EXIF data, what is the mandatory first normalization step?
    - **A)** Convert all timestamps into a single canonical timezone (typically UTC) while noting potential device clock skew
    - **B)** Sort raw string timestamps alphabetically regardless of timezone offsets
    - **C)** Discard EXIF timestamps whenever they lack GPS coordinates
    - **D)** Convert all timestamps into 12-hour AM/PM strings without dates

5. [BLANK] Complete the GEOINT and Document OSINT diagnostic reference table:

| Evidence Type | Observed Clue / Format | Analytical Method / Formula |
| :--- | :--- | :--- |
| Coordinates | `14°45'36"N` | Convert via $\text{Degrees} + \text{Minutes}/60 +$ {{1}} |
| Open Location Code | `7Q63HX7V+7V` | {{2}} / Google Maps lookup |
| Sun & Shadows | Verified latitude + shadow compass bearing | SunCalc solar azimuth estimation |

6. Why must an OSINT analyst never treat an EXIF timestamp or blank EXIF header as conclusive proof of origin without external corroboration?
    - **A)** Social platforms strip EXIF automatically upon upload, and local camera clocks can carry incorrect timezones or forged metadata tags
    - **B)** EXIF timestamps are always encrypted with the camera manufacturer's RSA private key
    - **C)** `exiftool` converts every creation date to January 1, 1970 by default
    - **D)** JPEG headers store timestamps only for grayscale images

7. A suspect crops a street sign out of `street.jpg` using a lightweight photo editor and uploads the resulting JPEG directly to a CTF portal. Which `exiftool` check can still recover the original uncropped street sign?
    - **A)** Extracting the embedded EXIF preview via `exiftool -b -ThumbnailImage street.jpg > thumb.jpg`
    - **B)** Running `exiftool -all= street.jpg` to regenerate the cropped pixels
    - **C)** Converting the JPEG into an MGRS grid coordinate string
    - **D)** Disabling JPEG Huffman tables with `qpdf --qdf`

8. [INPUT] Convert the Southern Hemisphere latitude `33°51'36"S` into signed Decimal Degrees (DD) to two decimal places (include the sign).

9. [MSQ] A photograph's EXIF header reports `DateTimeOriginal: 2025:06:21 15:00:00` and `OffsetTimeOriginal: +08:00`, while verified SunCalc modeling at the photo's northern mid-latitude location shows long shadows stretching eastward. Which analytical conclusions are valid? (Select all that apply)
    - **A)** The normalized UTC timestamp of the EXIF record is `2025-06-21T07:00:00Z`
    - **B)** Eastward shadows indicate the sun lies in the western sky, consistent with an afternoon local capture time (`15:00` local)
    - **C)** Cross-checking SunCalc shadow azimuth against `OffsetTimeOriginal` provides independent physical corroboration against camera clock spoofing
    - **D)** Eastward shadows prove the camera was located south of the Antarctic Circle

10. [INPUT] Normalize the EXIF timestamp `2025:06:21 15:00:00` with offset `+08:00` into strict ISO-8601 UTC format (`YYYY-MM-DDTHH:MM:SSZ`).

### Answer Key & Explanations

1. **A)** Cropping removes distracting background noise and focuses perceptual hashing on unique storefront names, statues, or architecture. B, C, and D are false.
2. **[14.5]** Using $\text{DD} = 14 + 30/60 + 0/3600 = 14.5$.
3. **A, B, C)** `pdftotext` extracts non-visible text objects, `.docx` archives store author/comment XML inside `docProps/` and `word/`, and `pdfinfo`/`exiftool` expose document metadata. D is wrong because `zsteg` applies only to PNG/BMP images.
4. **A)** Normalizing every event to UTC prevents off-by-N-hour ordering errors across regions and exposes camera clock drift. B, C, and D corrupt chronological analysis.
5. **[1: Seconds/3600; 2: Plus Code]** DMS-to-DD divides seconds by $3600$, and `XXXX+XX` alphanumeric grid strings represent Open Location Codes (`Plus Code`).
6. **A)** Platform re-encoding removes EXIF metadata routinely, while camera firmware clocks and editable tags are trivial to skew or modify. B, C, and D are false.
7. **A)** Editors that modify the main image without updating EXIF APP1 headers leave the original uncropped `ThumbnailImage` intact. B strips metadata instead of recovering it, and C/D are unrelated.
8. **[-33.86]** Computing $33 + 51/60 + 36/3600 = 33 + 0.85 + 0.01 = 33.86$, then applying a negative sign for South (`S`) yields `-33.86`.
9. **A, B, C)** Subtracting `+08:00` from `15:00:00` gives `07:00:00Z`; in the afternoon the sun is in the west so shadows cast east; and comparing shadow geometry with EXIF time checks for clock tampering. D is false.
10. **[=2025-06-21T07:00:00Z]** Converting `2025:06:21 15:00:00+08:00` to ISO-8601 UTC subtracts 8 hours, yielding the exact string `2025-06-21T07:00:00Z`.

## References & Navigation

- **Previous Topic:** [[OSINT Methodology and Selector Pivoting]]
- **Next Topic:** [[Infrastructure Domain DNS and Certificate OSINT]]
- **Related Notes:** [[Image Steganography and Bit Planes]], [[File Carving and Audio Forensics]], [[Archive Disk Memory and Log Forensics]], [[Offline Competition Workflow and Strategy]]
- **External References:** [Bellingcat Online Investigation Toolkit](https://bellingcat.gitbook.io/toolkit), [SunCalc Solar Position Tool](https://www.suncalc.org/)
