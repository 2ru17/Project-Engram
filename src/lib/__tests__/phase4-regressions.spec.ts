import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseMCQSection, gradeInputAnswer } from "../mcq-parser";
import { sanitizeRelativeNoteSegment } from "../progress-code";
import { resolveVaultSlug } from "../vault-index";

describe("Phase 4 Audit Regression Suite", () => {
  it("P1-CTF-01: enforces strict case-sensitivity for [=...] exact input answers", () => {
    assert.equal(gradeInputAnswer("A", ["=A"]), true);
    assert.equal(gradeInputAnswer("a", ["=A"]), false);
    assert.equal(gradeInputAnswer("ENGRAM{Case_Matters}", ["=ENGRAM{Case_Matters}"]), true);
    assert.equal(gradeInputAnswer("engram{case_matters}", ["=ENGRAM{Case_Matters}"]), false);

    const md = [
      "# USB HID",
      "",
      "## Multiple Choice Questions",
      "",
      "1. [INPUT] What single character does `02 00 04` represent?",
      "",
      "### Answer Key & Explanations",
      "",
      "1. **[=A]** Left Shift (0x02) + 0x04 yields uppercase A.",
    ].join("\n");

    const parsed = parseMCQSection(md, "test-usb.md");
    assert.equal(parsed.mcqItems.length, 1);
    assert.deepEqual(parsed.mcqItems[0].acceptedAnswers, ["=A"]);
    assert.equal(parsed.mcqItems[0].answerKey, "[A (case-sensitive)]");
    assert.equal(gradeInputAnswer("A", parsed.mcqItems[0].acceptedAnswers || []), true);
    assert.equal(gradeInputAnswer("a", parsed.mcqItems[0].acceptedAnswers || []), false);
  });

  it("P2-SEC-04: rejects percent-encoded and double-encoded path traversal segments", () => {
    assert.equal(sanitizeRelativeNoteSegment("CSMATH2/Matrices"), "CSMATH2/Matrices");
    assert.equal(sanitizeRelativeNoteSegment("../simulators"), null);
    assert.equal(sanitizeRelativeNoteSegment("%2e%2e/simulators"), null);
    assert.equal(sanitizeRelativeNoteSegment("%252e%252e/simulators"), null);
    assert.equal(sanitizeRelativeNoteSegment("notes/%2e%2e%2fsecret"), null);
    assert.equal(sanitizeRelativeNoteSegment("javascript:alert(1)"), null);
    assert.equal(sanitizeRelativeNoteSegment("%6a%61%76%61%73%63%72%69%70%74:alert(1)"), null);
  });

  it("P0-ROUTE-01: resolves Matrices and Matrix Operations monograph cleanly after flattening subfolder", async () => {
    const res = await resolveVaultSlug([
      "CSMATH2",
      "Ch 1 - Linear Equations and Matrices",
      "Matrices and Matrix Operations",
    ]);
    assert.equal(res.kind, "note");
    assert.equal(res.title, "Matrices and Matrix Operations");
    assert.equal(res.siblingDirectoryItems, undefined);

    const childRes = await resolveVaultSlug([
      "CSMATH2",
      "Ch 1 - Linear Equations and Matrices",
      "Column Matrix",
    ]);
    assert.equal(childRes.kind, "note");
    assert.equal(childRes.title, "Column Matrix");
  });

  it("P1-ROUTE-03: preserves full I/O title and resolves I/O -> I-O monographs without truncating", async () => {
    const res = await resolveVaultSlug(["files i", "o (via streams)"]);
    assert.equal(res.kind, "note");
    assert.equal(res.title.toLowerCase(), "files i-o (via streams)");

    const virtualRes = await resolveVaultSlug(["nonexistent i", "o hub"]);
    assert.equal(virtualRes.kind, "virtual");
    assert.equal(virtualRes.title.toLowerCase(), "nonexistent i/o hub");
  });
});
