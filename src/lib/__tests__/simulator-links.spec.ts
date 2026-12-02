import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SIMULATOR_LIST } from "../simulator-registry";
import {
  SIMULATOR_LINKS,
  getSimulatorsForNoteContext,
  getTheoryLinksForSimulator,
} from "../simulator-links";

describe("simulator-links bidirectional Note <-> Simulator registry", () => {
  it("covers every simulator registered in SIMULATOR_LIST", () => {
    for (const sim of SIMULATOR_LIST) {
      const entry = SIMULATOR_LINKS[sim.id];
      assert.ok(entry, `Missing SIMULATOR_LINKS entry for "${sim.id}"`);
      assert.equal(entry.simulatorId, sim.id);
      assert.ok(
        entry.courses.length > 0,
        `Expected at least one course for "${sim.id}"`
      );
    }
  });

  it("maps core academic courses and CTF strand categories to their flagship simulators", () => {
    const ctfCrypto = getSimulatorsForNoteContext({
      strandSlug: "ctf",
      categorySlug: "cryptography",
    });
    assert.ok(
      ctfCrypto.some((s) => s.id === "avalanche-crypto"),
      "CTF/Cryptography should link to avalanche-crypto"
    );

    const ctfForensics = getSimulatorsForNoteContext({
      strandSlug: "ctf",
      categoryName: "Forensics",
    });
    assert.ok(
      ctfForensics.some((s) => s.id === "tcp-congestion"),
      "CTF/Forensics should link to tcp-congestion"
    );

    const ctfBinExp = getSimulatorsForNoteContext({
      strandSlug: "ctf",
      categoryName: "Binary Exploitation",
    });
    assert.ok(
      ctfBinExp.some((s) => s.id === "memory-model"),
      "CTF/Binary Exploitation should link to memory-model"
    );

    const ctfWeb = getSimulatorsForNoteContext({
      strandSlug: "ctf",
      categorySlug: "web-security",
    });
    assert.ok(
      ctfWeb.some((s) => s.id === "appsec-sanitizer"),
      "CTF/Web Security should link to appsec-sanitizer"
    );

    const csopesy = getSimulatorsForNoteContext({ courseCode: "CSOPESY" });
    assert.ok(csopesy.some((s) => s.id === "virtual-memory-page"));

    const csarch2 = getSimulatorsForNoteContext({ courseCode: "CSARCH2" });
    assert.ok(csarch2.some((s) => s.id === "pipeline-hazard"));

    const ccinfom = getSimulatorsForNoteContext({ courseCode: "CCINFOM" });
    assert.ok(ccinfom.some((s) => s.id === "bplustree-transaction"));
    assert.ok(ccinfom.some((s) => s.id === "relational-normalization"));

    const ccdsalg = getSimulatorsForNoteContext({ courseCode: "CCDSALG" });
    assert.ok(ccdsalg.some((s) => s.id === "graph-algorithm-arena"));
  });

  it("resolves Related Theory links back to Course Hubs and CTF Strand Categories", () => {
    const avalancheLinks = getTheoryLinksForSimulator({
      simulatorId: "avalanche-crypto",
    });
    assert.ok(
      avalancheLinks.some(
        (l) => l.kind === "course" && l.code === "NSSECU1" && l.href === "/notes/NSSECU1"
      )
    );
    assert.ok(
      avalancheLinks.some(
        (l) =>
          l.kind === "strand" &&
          l.href === "/notes/strands/ctf/cryptography"
      )
    );

    // Verify title-based resolution works when SimulatorWorkbenchShell omits simulatorId
    const tcpByTitle = getTheoryLinksForSimulator({
      title: "TCP Congestion Control & Window Dynamics Studio",
      courses: ["CSNETWK", "NSCOM01"],
    });
    assert.ok(
      tcpByTitle.some(
        (l) =>
          l.kind === "strand" && l.href === "/notes/strands/ctf/forensics"
      )
    );

    // Every generated link should route safely under /notes
    for (const sim of SIMULATOR_LIST) {
      const links = getTheoryLinksForSimulator({ simulatorId: sim.id });
      assert.ok(links.length > 0, `Expected Related Theory links for ${sim.id}`);
      for (const link of links) {
        assert.ok(
          link.href.startsWith("/notes"),
          `Invalid Related Theory href "${link.href}" for ${sim.id}`
        );
      }
    }
  });
});
