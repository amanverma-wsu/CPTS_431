const pptxgen = require("pptxgenjs");
const path = require("path");

const FIG = "/home/user/CPTS_431/docs/report/figs";
const OUT = process.argv[2] || "/home/user/CPTS_431/deliverables/Verma_CPTS431_Presentation.pptx";

// ---- palette (security / DevSecOps) --------------------------------------
const NAVY = "21314A";
const STEEL = "34506B";
const WHITE = "FFFFFF";
const PANEL = "EEF2F6";
const INK = "222222";
const MUTED = "5A6B7B";
const CRIMSON = "B5443A";
const AMBER = "C77D28";
const GREEN = "3F8D5E";
const ICE = "CADCFC";
const BODY = "Calibri";
const HEAD = "Calibri";

const p = new pptxgen();
p.layout = "LAYOUT_WIDE";            // 13.33 x 7.5
p.author = "Aman Verma";
p.title = "Secure CI/CD for CPS/ML Systems";

const FOOT = "Secure CI/CD for CPS/ML Systems   |   Aman Verma   |   CPTS 431";

// ---- layouts --------------------------------------------------------------
p.defineSlideMaster({
  title: "TITLE",
  background: { color: NAVY },
});
p.defineSlideMaster({
  title: "CONTENT",
  background: { color: WHITE },
  objects: [
    { text: { text: FOOT, options: { x: 0.5, y: 7.07, w: 9.5, h: 0.3, fontFace: BODY, fontSize: 9, color: MUTED, align: "left", valign: "middle", isTextBox: true } } },
  ],
  slideNumber: { x: 12.4, y: 7.07, w: 0.5, h: 0.3, fontFace: BODY, fontSize: 9, color: MUTED, align: "right" },
});
p.defineSlideMaster({
  title: "DARK",
  background: { color: NAVY },
  objects: [
    { text: { text: FOOT, options: { x: 0.5, y: 7.07, w: 9.5, h: 0.3, fontFace: BODY, fontSize: 9, color: ICE, align: "left", valign: "middle", isTextBox: true } } },
  ],
  slideNumber: { x: 12.4, y: 7.07, w: 0.5, h: 0.3, fontFace: BODY, fontSize: 9, color: ICE, align: "right" },
});

// ---- helpers --------------------------------------------------------------
function title(slide, text, color) {
  slide.addText(text, { x: 0.5, y: 0.32, w: 12.33, h: 0.75, fontFace: HEAD, fontSize: 28, bold: true, color: color || STEEL, align: "left", valign: "middle", isTextBox: true, margin: 0 });
}
function bullets(slide, items, opts) {
  opts = opts || {};
  const runs = items.map((it, i) => ({
    text: it.t,
    options: Object.assign({ bullet: { indent: 16 }, color: opts.color || INK, fontSize: opts.fontSize || 16, fontFace: BODY, paraSpaceAfter: 10, breakLine: true, indentLevel: it.lvl || 0 }, it.o || {}),
  }));
  slide.addText(runs, Object.assign({ x: opts.x ?? 0.6, y: opts.y ?? 1.35, w: opts.w ?? 12.1, h: opts.h ?? 4.8, valign: "top", isTextBox: true, margin: 0 }, opts.box || {}));
}
function card(slide, x, y, w, h, fill, name) {
  slide.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { type: "none" }, shadow: { type: "outer", color: "9AA7B4", opacity: 0.35, blur: 6, offset: 2, angle: 90 }, objectName: name });
}

// ==========================================================================
// 1  Title
// ==========================================================================
let s = p.addSlide({ masterName: "TITLE" });
s.addText("Enforcing Security in CI/CD for\nCyber-Physical ML Systems", { x: 0.8, y: 1.75, w: 11.7, h: 1.7, fontFace: HEAD, fontSize: 40, bold: true, color: WHITE, align: "center", isTextBox: true, lineSpacingMultiple: 1.02 });
s.addText("A DevSecOps Pipeline for Robotic Telemetry Anomaly Detection", { x: 1.0, y: 3.45, w: 11.3, h: 0.6, fontFace: BODY, fontSize: 19, italic: true, color: ICE, align: "center", isTextBox: true });
s.addText([
  { text: "Aman Verma", options: { fontSize: 18, bold: true, color: WHITE, breakLine: true, paraSpaceAfter: 4 } },
  { text: "School of Electrical Engineering and Computer Science", options: { fontSize: 14, color: ICE, breakLine: true } },
  { text: "Washington State University   |   aman.verma@wsu.edu", options: { fontSize: 14, color: ICE, breakLine: true } },
], { x: 1.0, y: 4.45, w: 11.3, h: 1.2, align: "center", isTextBox: true });
s.addText("CPTS 431: Security Analytics and DevSecOps   |   Project 3", { x: 1.0, y: 6.15, w: 11.3, h: 0.5, fontFace: BODY, fontSize: 13, bold: true, color: AMBER, align: "center", isTextBox: true });
s.addNotes("Title slide. Secure CI/CD pipeline for a cyber-physical ML workload.");

// ==========================================================================
// 2  Background and Motivation
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Background and Motivation");
bullets(s, [
  { t: "Robots, drones, and other cyber-physical systems (CPS) increasingly embed machine-learning components." },
  { t: "Software reaches these platforms through automated CI/CD pipelines. The same automation can be the fastest path for an insecure change to reach a fielded system." },
  { t: "For CPS, a vulnerable build affects safety, in addition to data confidentiality." },
  { t: "ML adds its own attack surface: serialized model artifacts and loosely-parsed configuration files." },
], { y: 1.4, w: 12.1, h: 3.7 });
card(s, 0.9, 5.45, 11.5, 1.1, PANEL, "callout2");
s.addText([
  { text: "DevSecOps:  ", options: { bold: true, color: STEEL } },
  { text: "shift security left. Make security an automated, enforced property of every build.", options: { color: INK } },
], { x: 1.2, y: 5.45, w: 10.9, h: 1.1, fontFace: BODY, fontSize: 16, align: "center", valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("Motivation: CI/CD can speed insecure changes to safety-critical CPS/ML systems. DevSecOps enforces security on every build.");

// ==========================================================================
// 3  Project Objectives
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Project Objectives");
s.addText("Design, implement, and evaluate a secure CI/CD pipeline for a representative CPS/ML workload.", { x: 0.6, y: 1.25, w: 12.1, h: 0.5, fontFace: BODY, fontSize: 16, bold: true, color: STEEL, isTextBox: true, margin: 0 });
s.addText([
  { text: "Build a realistic CPS/ML application and instrument it with planted, realistic vulnerabilities.", options: { bullet: { type: "number" }, breakLine: true, paraSpaceAfter: 12 } },
  { text: "Chain eight security controls into one GitHub Actions pipeline.", options: { bullet: { type: "number" }, breakLine: true, paraSpaceAfter: 12 } },
  { text: "Enforce a policy-as-code gate that fails the build on high-severity findings.", options: { bullet: { type: "number" }, breakLine: true, paraSpaceAfter: 12 } },
  { text: "Show the full loop: detect, block, fix, and verify.", options: { bullet: { type: "number" }, breakLine: true } },
], { x: 0.7, y: 2.0, w: 11.8, h: 3.0, fontFace: BODY, fontSize: 17, color: INK, valign: "top", isTextBox: true, margin: 0 });
card(s, 0.9, 5.55, 11.5, 0.95, PANEL, "note3");
s.addText("Follows course weeks 9 to 12 (DevSecOps, secure SDLC, CI/CD security, supply chain) and weeks 6 and 14 (anomaly detection, CPS and robotics).", { x: 1.2, y: 5.55, w: 10.9, h: 0.95, fontFace: BODY, fontSize: 13, italic: true, color: MUTED, align: "center", valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("Four objectives; the deliverable spans the DevSecOps half of the course plus anomaly detection and CPS security.");

// ==========================================================================
// 4  Key Concepts  (2x2 cards)
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Key Concepts");
const concepts = [
  ["Shift-left testing", "Catch defects at commit time with SAST and secret scanning. Cheap, fast feedback."],
  ["Software Composition Analysis", "Most code is third-party. Scan dependencies for known CVEs."],
  ["SBOM and supply chain", "Inventory every component (SPDX, CycloneDX). SolarWinds and xz-utils (CVE-2024-3094) show attackers target the pipeline and the dependency graph."],
  ["Policy-as-code", "Security rules as versioned, machine-evaluable code (OPA/Rego with Conftest): an automated, auditable gate."],
];
const cx = [0.6, 6.87], cy = [1.45, 4.0];
concepts.forEach((c, i) => {
  const x = cx[i % 2], y = cy[Math.floor(i / 2)];
  card(s, x, y, 5.86, 2.4, PANEL, "concept" + i);
  s.addText([
    { text: c[0], options: { bold: true, color: STEEL, fontSize: 16, breakLine: true, paraSpaceAfter: 6 } },
    { text: c[1], options: { color: INK, fontSize: 13 } },
  ], { x: x + 0.3, y: y + 0.25, w: 5.26, h: 1.9, valign: "top", isTextBox: true, margin: 0, fontFace: BODY });
});
s.addNotes("Five ideas grouped into four cards: shift-left, SCA, SBOM and supply chain, policy-as-code.");

// ==========================================================================
// 5  The Workload: RoboSentinel
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "The Workload: RoboSentinel");
s.addText("A telemetry anomaly detector for robot and UAV platforms.", { x: 0.6, y: 1.3, w: 6.9, h: 0.6, fontFace: BODY, fontSize: 16, bold: true, color: STEEL, isTextBox: true, margin: 0, valign: "top" });
bullets(s, [
  { t: "Inputs: motor current, battery voltage, IMU acceleration, rotor RPM, CPU temperature." },
  { t: "Model: isolation forest (unsupervised), suited to high-rate telemetry with few labelled faults." },
  { t: "A critical anomaly can trigger a safe-stop actuator command." },
  { t: "Structured like a real service: ingestion, model, engine, controller, CLI." },
], { x: 0.6, y: 2.0, w: 6.7, h: 4.3, fontSize: 15 });
s.addImage({ path: path.join(FIG, "scores.png"), x: 7.7, y: 1.7, w: 5.0, h: 3.68 });
s.addText("Isolation-forest scores: nominal versus faulty telemetry separate clearly.", { x: 7.7, y: 5.45, w: 5.0, h: 0.6, fontFace: BODY, fontSize: 11, italic: true, color: MUTED, align: "center", isTextBox: true, margin: 0 });
s.addNotes("The workload is a working detector, not a stub. Scores separate nominal from faulty streams.");

// ==========================================================================
// 6  Threat Model and Planted Weaknesses  (table)
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Threat Model and Planted Weaknesses");
s.addText("An attacker can influence (i) source code, (ii) the dependency graph or model artifacts, or (iii) the container image. Eight planted weaknesses exercise the pipeline.", { x: 0.6, y: 1.25, w: 12.1, h: 0.7, fontFace: BODY, fontSize: 14, color: INK, isTextBox: true, margin: 0, valign: "top" });
const hdr = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: STEEL }, fontSize: 13, align: "left" } });
const sev = (t, c) => ({ text: t, options: { color: c, bold: c !== INK, fontSize: 13 } });
const rows6 = [
  [hdr("Weakness"), hdr("CWE"), hdr("Severity")],
  ["Hardcoded cloud key / API secret", "798", sev("High / Low", INK)],
  ["OS command injection (shell=True)", "78", sev("High", CRIMSON)],
  ["Insecure model deserialization (pickle)", "502", sev("Medium", AMBER)],
  ["Unsafe YAML load", "502 / 20", sev("Medium", AMBER)],
  ["Weak hash (MD5) for integrity", "327", sev("High", CRIMSON)],
  ["Known-vulnerable dependencies", "1104 / 937", sev("varies", INK)],
  ["End-of-life base image; runs as root", "1104 / 250", sev("High", CRIMSON)],
];
const body6 = rows6.map((r, ri) => r.map((c) => {
  const base = typeof c === "string" ? { text: c, options: {} } : c;
  base.options = Object.assign({ fontFace: BODY, fontSize: 13, color: INK, valign: "middle", margin: [2, 4, 2, 4] }, base.options);
  if (ri > 0 && ri % 2 === 0 && !base.options.fill) base.options.fill = { color: "F4F7FA" };
  return base;
}));
s.addTable(body6, { x: 0.6, y: 2.05, w: 12.1, colW: [7.3, 2.0, 2.8], rowH: 0.42, border: { type: "solid", color: "DDE4EC", pt: 1 }, align: "left", valign: "middle" });
s.addText("These come from real CPS/ML mistakes: pickled models, ROS-style YAML configs, actuator command paths, long-lived unpatched stacks.", { x: 0.6, y: 6.55, w: 12.1, h: 0.45, fontFace: BODY, fontSize: 12, italic: true, color: MUTED, isTextBox: true, margin: 0 });
s.addNotes("Eight planted weaknesses, each mapped to a CWE, drawn from CPS/ML attack surface.");

// ==========================================================================
// 7  Pipeline Architecture
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Pipeline Architecture");
s.addImage({ path: path.join(FIG, "pipeline.png"), x: 0.5, y: 1.35, w: 4.35, h: 5.5 });
bullets(s, [
  { t: "One GitHub Actions workflow, triggered on every push or pull request." },
  { t: "Scanners run and publish report artifacts." },
  { t: "Each tool runs in report-and-continue mode, so no early failure hides later findings." },
  { t: "The policy-as-code gate is the single, auditable enforcement point." },
], { x: 5.3, y: 2.0, w: 7.5, h: 4.5, fontSize: 16 });
s.addNotes("Eight stages end in a policy gate that makes the release decision.");

// ==========================================================================
// 8  Stages: SAST and Secret Scanning
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Stages: SAST and Secret Scanning");
card(s, 0.6, 1.4, 5.86, 3.0, PANEL, "sast");
s.addText([{ text: "SAST  (Bandit and Semgrep)", options: { bold: true, color: STEEL, fontSize: 16, breakLine: true, paraSpaceAfter: 8 } }], { x: 0.9, y: 1.6, w: 5.3, h: 0.5, isTextBox: true, margin: 0, fontFace: BODY });
bullets(s, [
  { t: "Analyze source without running it." },
  { t: "Found: shell=True injection, insecure pickle, unsafe yaml.load, weak MD5." },
  { t: "9 findings: 2 high, 2 medium, 5 low." },
], { x: 0.95, y: 2.2, w: 5.2, h: 2.1, fontSize: 13.5 });
card(s, 6.87, 1.4, 5.86, 3.0, PANEL, "secrets");
s.addText([{ text: "Secrets  (Gitleaks)", options: { bold: true, color: STEEL, fontSize: 16, breakLine: true, paraSpaceAfter: 8 } }], { x: 7.17, y: 1.6, w: 5.3, h: 0.5, isTextBox: true, margin: 0, fontFace: BODY });
bullets(s, [
  { t: "Scans working tree and history for credentials." },
  { t: "Found: an AWS-style token and a generic API secret." },
], { x: 7.22, y: 2.2, w: 5.2, h: 2.1, fontSize: 13.5 });
card(s, 0.6, 4.65, 12.13, 1.95, "FBECEA", "pitfall");
s.addText([
  { text: "Pitfall learned:  ", options: { bold: true, color: CRIMSON } },
  { text: "the first secret used AWS's documentation example key, which Gitleaks allowlists, so it reported nothing. A security tool must be validated against known-positive inputs before it is trusted as a gate.", options: { color: INK } },
], { x: 0.95, y: 4.8, w: 11.5, h: 1.65, fontFace: BODY, fontSize: 15, valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("SAST and secret scanning catch the source-level weaknesses. The allowlisted example key is a real tooling pitfall.");

// ==========================================================================
// 9  Dependencies, SBOM, and Supply Chain  (table)
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Stages: Dependencies, SBOM, and Supply Chain");
bullets(s, [
  { t: "pip-audit (SCA), Syft (SBOM), and Grype (supply-chain scan)." },
  { t: "The outdated direct pins pull in transitively-vulnerable packages that never appear in requirements.txt." },
], { x: 0.6, y: 1.3, w: 12.1, h: 1.3, fontSize: 15 });
const rows9 = [
  [hdr("Package"), hdr("Pinned"), hdr("Note")],
  ["PyYAML", "5.3.1", "arbitrary code execution via full load"],
  ["requests", "2.19.1", "superseded by 2.32.x security releases"],
  ["Pillow", "8.1.0", "dozens of image-parsing advisories"],
  [{ text: "urllib3", options: {} }, "1.23", sev("transitive via requests", CRIMSON)],
  [{ text: "idna", options: {} }, "2.7", sev("transitive via requests", CRIMSON)],
];
const body9 = rows9.map((r, ri) => r.map((c) => {
  const base = typeof c === "string" ? { text: c, options: {} } : c;
  base.options = Object.assign({ fontFace: BODY, fontSize: 13.5, color: INK, valign: "middle", margin: [2, 4, 2, 4] }, base.options);
  if (ri > 0 && ri % 2 === 0 && !base.options.fill) base.options.fill = { color: "F4F7FA" };
  return base;
}));
s.addTable(body9, { x: 0.6, y: 2.75, w: 12.1, colW: [2.6, 1.8, 7.7], rowH: 0.44, border: { type: "solid", color: "DDE4EC", pt: 1 }, valign: "middle" });
s.addText([
  { text: "Lesson:  ", options: { bold: true, color: STEEL } },
  { text: "auditing only the names you wrote down is not enough. Most risk lives deeper in the graph.", options: { color: INK } },
], { x: 0.6, y: 5.85, w: 12.1, h: 0.6, fontFace: BODY, fontSize: 15, isTextBox: true, margin: 0 });
s.addNotes("SCA finds direct and transitive CVEs. The transitive pulls (urllib3, idna) are the supply-chain lesson.");

// ==========================================================================
// 10  Container scan and policy gate
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Stages: Container Scan and Policy-as-Code Gate");
bullets(s, [
  { t: "Trivy scans the built image and flags the end-of-life Debian buster base, plus the hardcoded key baked into a layer." },
  { t: "Conftest (OPA) evaluates two Rego policies and makes the release decision." },
], { x: 0.6, y: 1.3, w: 12.1, h: 1.4, fontSize: 15 });
card(s, 0.6, 2.95, 5.86, 3.0, PANEL, "dockgate");
s.addText([{ text: "Dockerfile hygiene", options: { bold: true, color: STEEL, fontSize: 16, breakLine: true, paraSpaceAfter: 8 } }], { x: 0.9, y: 3.15, w: 5.3, h: 0.5, isTextBox: true, margin: 0, fontFace: BODY });
bullets(s, [
  { t: "no end-of-life or floating base images" },
  { t: "require a non-root USER" },
], { x: 0.95, y: 3.75, w: 5.2, h: 2.0, fontSize: 14 });
card(s, 6.87, 2.95, 5.86, 3.0, PANEL, "sevgate");
s.addText([{ text: "Severity budget", options: { bold: true, color: STEEL, fontSize: 16, breakLine: true, paraSpaceAfter: 8 } }], { x: 7.17, y: 3.15, w: 5.3, h: 0.5, isTextBox: true, margin: 0, fontFace: BODY });
bullets(s, [
  { t: "aggregate Bandit and pip-audit findings into one bundle" },
  { t: "block on any high or critical finding" },
], { x: 7.22, y: 3.75, w: 5.2, h: 2.0, fontSize: 14 });
s.addText("A small, dependency-free script normalizes scanner output (Bandit and pip-audit JSON) into one findings document that the policy evaluates.", { x: 0.6, y: 6.15, w: 12.1, h: 0.6, fontFace: BODY, fontSize: 13, italic: true, color: MUTED, isTextBox: true, margin: 0 });
s.addNotes("The gate has two policies: Dockerfile hygiene and an aggregated severity budget.");

// ==========================================================================
// 11  Results: detector works
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Results: The Detector Works");
bullets(s, [
  { t: "Trained on nominal flight data; evaluated on held-out nominal and compound-fault streams." },
  { t: "Unit tests require below 15 percent false positives on nominal and above 80 percent detection on faults. Both met." },
  { t: "Confirms a working detector, not a stub." },
], { x: 0.6, y: 1.5, w: 6.7, h: 4.3, fontSize: 16 });
s.addImage({ path: path.join(FIG, "scores.png"), x: 7.6, y: 1.8, w: 5.1, h: 3.75 });
s.addNotes("Detector performance meets the test thresholds, confirming a functioning workload.");

// ==========================================================================
// 12  Results: security findings
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Results: Security Findings");
s.addImage({ path: path.join(FIG, "findings.png"), x: 0.6, y: 1.7, w: 5.6, h: 3.79 });
s.addText("The pipeline reproduces every planted weakness.", { x: 6.6, y: 1.5, w: 6.1, h: 0.5, fontFace: BODY, fontSize: 16, bold: true, color: STEEL, isTextBox: true, margin: 0 });
bullets(s, [
  { t: "SAST: 9 findings (2 high)." },
  { t: "Secrets: 2 credentials." },
  { t: "SBOM and SCA: outdated and transitive CVEs." },
  { t: "Container: end-of-life base image and the embedded key." },
], { x: 6.6, y: 2.2, w: 6.1, h: 3.2, fontSize: 15 });
card(s, 6.6, 5.55, 6.13, 1.1, PANEL, "greennote");
s.addText("All scanner stages ran green on GitHub's runners. The captured output is stored in the repository.", { x: 6.85, y: 5.55, w: 5.63, h: 1.1, fontFace: BODY, fontSize: 13, italic: true, color: MUTED, valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("Every planted weakness is detected; evidence is captured in docs/evidence.");

// ==========================================================================
// 13  Results: the gate blocks the build
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Results: The Gate Blocks the Build");
s.addText("The policy-as-code gate turns findings into a release decision.", { x: 0.6, y: 1.2, w: 12.1, h: 0.45, fontFace: BODY, fontSize: 15, color: INK, isTextBox: true, margin: 0 });
// Dockerfile block
card(s, 0.6, 1.8, 12.13, 1.5, "F7F2EC", "block1");
s.addText("Dockerfile hygiene", { x: 0.8, y: 1.88, w: 11.7, h: 0.35, fontFace: BODY, fontSize: 13, bold: true, color: STEEL, isTextBox: true, margin: 0 });
s.addText([
  { text: "FAIL - disallowed or end-of-life base image: \"python:3.9-slim-buster\"", options: { color: CRIMSON, breakLine: true } },
  { text: "FAIL - image must declare a non-root USER before CMD/ENTRYPOINT", options: { color: CRIMSON } },
], { x: 0.9, y: 2.25, w: 11.5, h: 1.0, fontFace: "Consolas", fontSize: 13, isTextBox: true, margin: 0, valign: "top" });
// Severity block
card(s, 0.6, 3.5, 12.13, 1.9, "F7F2EC", "block2");
s.addText("Severity budget (aggregated findings)", { x: 0.8, y: 3.58, w: 11.7, h: 0.35, fontFace: BODY, fontSize: 13, bold: true, color: STEEL, isTextBox: true, margin: 0 });
s.addText([
  { text: "WARN - 9 total security findings aggregated", options: { color: AMBER, breakLine: true } },
  { text: "FAIL - HIGH finding blocks release: [bandit] B602 (subprocess shell=True)", options: { color: CRIMSON, breakLine: true } },
  { text: "FAIL - HIGH finding blocks release: [bandit] B324 (weak MD5 hash)", options: { color: CRIMSON } },
], { x: 0.9, y: 3.95, w: 11.5, h: 1.4, fontFace: "Consolas", fontSize: 13, isTextBox: true, margin: 0, valign: "top" });
card(s, 0.6, 5.62, 12.13, 1.05, PANEL, "verdict");
s.addText([
  { text: "On the vulnerable code the merge is blocked. ", options: { bold: true, color: CRIMSON } },
  { text: "After remediation (argument-vector subprocess, safe_load, SHA-256, externalized secrets, upgraded deps, hardened image) the gate ", options: { color: INK } },
  { text: "passes.", options: { bold: true, color: GREEN } },
], { x: 0.9, y: 5.62, w: 11.5, h: 1.05, fontFace: BODY, fontSize: 14, align: "center", valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("The red build is the demonstration: the gate blocks insecure code and passes after remediation.");

// ==========================================================================
// 14  Challenges and Limitations
// ==========================================================================
s = p.addSlide({ masterName: "CONTENT" });
title(s, "Challenges and Limitations");
s.addText("Challenges", { x: 0.6, y: 1.3, w: 6.0, h: 0.4, fontFace: BODY, fontSize: 17, bold: true, color: STEEL, isTextBox: true, margin: 0 });
bullets(s, [
  { t: "Where to enforce: one central policy gate keeps evidence complete and the risk policy explicit, at the cost of an aggregation step." },
  { t: "False positives and trust: tools flag both the unsafe and the hardened call; real use needs tuned baselines." },
  { t: "Environment: Grype, Trivy, and Semgrep need network for their databases, so those stages belong on CI runners, not only laptops." },
], { x: 0.6, y: 1.8, w: 12.1, h: 2.6, fontSize: 15 });
s.addText("Limitations", { x: 0.6, y: 4.5, w: 6.0, h: 0.4, fontFace: BODY, fontSize: 17, bold: true, color: STEEL, isTextBox: true, margin: 0 });
bullets(s, [
  { t: "Synthetic telemetry; planted, not discovered, vulnerabilities; simulated fleet." },
  { t: "Evaluates the DevSecOps workflow, not detector accuracy." },
  { t: "Stops at detection and gating; no artifact signing yet." },
], { x: 0.6, y: 5.0, w: 12.1, h: 2.0, fontSize: 15 });
s.addNotes("Honest discussion of trade-offs and the scope of the project.");

// ==========================================================================
// 15  Conclusions (dark)
// ==========================================================================
s = p.addSlide({ masterName: "DARK" });
title(s, "Conclusions and Lessons Learned", WHITE);
bullets(s, [
  { t: "Integrated eight security controls into one CI/CD pipeline and enforced a policy-as-code release decision." },
  { t: "Against eight classes of planted weakness: detected all, blocked the build on high-severity and container-hygiene issues, passed after remediation." },
  { t: "Lessons: most dependency risk is transitive; security tools must be validated against known positives; stages that need databases or a specific toolchain belong in CI." },
], { x: 0.6, y: 1.5, w: 12.1, h: 3.1, fontSize: 16, color: ICE });
s.addText([
  { text: "Future work:  ", options: { bold: true, color: AMBER } },
  { text: "artifact signing and SLSA provenance (Sigstore, cosign); verify model-artifact signatures before load; dynamic analysis; organization-wide policy budgets.", options: { color: ICE } },
], { x: 0.6, y: 4.75, w: 12.1, h: 1.0, fontFace: BODY, fontSize: 15, isTextBox: true, margin: 0 });
s.addText("Thank you.  Questions?", { x: 0.6, y: 6.0, w: 12.1, h: 0.7, fontFace: HEAD, fontSize: 22, bold: true, color: WHITE, align: "center", isTextBox: true, margin: 0 });
s.addNotes("Summary of outcomes and lessons; future work on signing and provenance.");

p.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f));
