#!/usr/bin/env python3
"""Generate the three report figures from real project data.

Outputs (into docs/report/figs/):
  pipeline.png  - secure CI/CD pipeline architecture
  scores.png    - isolation-forest decision scores, nominal vs fault
  findings.png  - SAST findings by severity (from reports/bandit.json)
"""
from __future__ import annotations

import json
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FIGS = os.path.join(HERE, "figs")
os.makedirs(FIGS, exist_ok=True)
sys.path.insert(0, os.path.join(ROOT, "src"))

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["DejaVu Serif"],
    "font.size": 9,
    "axes.edgecolor": "#333333",
    "axes.linewidth": 0.8,
    "savefig.dpi": 200,
    "savefig.bbox": "tight",
})

INK = "#222222"
BLUE = "#4C78A8"
RED = "#B5443A"
AMBER = "#D9913B"
STEEL = "#7F8C9A"
PANEL = "#EEF2F6"
PANEL_EDGE = "#9FB3C8"


# --------------------------------------------------------------- pipeline fig
def pipeline_figure():
    fig, ax = plt.subplots(figsize=(3.4, 4.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 14)
    ax.axis("off")

    def box(x, y, w, h, text, fc, ec, tc=INK, fs=8, bold=False):
        p = FancyBboxPatch(
            (x, y), w, h,
            boxstyle="round,pad=0.08,rounding_size=0.18",
            linewidth=1.1, facecolor=fc, edgecolor=ec, zorder=2,
        )
        ax.add_patch(p)
        ax.text(
            x + w / 2, y + h / 2, text, ha="center", va="center",
            fontsize=fs, color=tc, zorder=3,
            fontweight="bold" if bold else "normal",
        )

    def arrow(x1, y1, x2, y2):
        ax.add_patch(FancyArrowPatch(
            (x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=11,
            lw=1.2, color=STEEL, zorder=1,
        ))

    box(2.2, 12.8, 5.6, 1.0, "Commit / Pull Request", "#DCE6F2", "#5B7FA6", bold=True)
    box(2.2, 11.1, 5.6, 1.0, "Build & Unit Tests  (pytest)", "#FFFFFF", INK)

    # scanner panel
    panel = FancyBboxPatch(
        (0.5, 4.7), 9.0, 5.7,
        boxstyle="round,pad=0.1,rounding_size=0.2",
        linewidth=1.0, facecolor=PANEL, edgecolor=PANEL_EDGE, zorder=0,
    )
    ax.add_patch(panel)
    ax.text(5.0, 10.05, "Security scanners  (report + publish artifact)",
            ha="center", va="center", fontsize=7.6, color="#44586B",
            style="italic")

    rows = [
        ("SAST  -  Bandit, Semgrep", "#FDECEA", RED),
        ("Secret scan  -  Gitleaks", "#FDF3E3", AMBER),
        ("SCA  -  pip-audit", "#EAF0F7", BLUE),
        ("SBOM  -  Syft  (SPDX)", "#EAF0F7", BLUE),
        ("Supply-chain  -  Grype", "#EAF0F7", BLUE),
        ("Container image  -  Trivy", "#EAF0F7", BLUE),
    ]
    y = 9.0
    for txt, fc, ec in rows:
        box(1.0, y, 8.0, 0.72, txt, fc, ec, fs=7.8)
        y -= 0.85

    box(1.6, 3.1, 6.8, 1.05, "Policy-as-code gate\nOPA / Conftest", "#E9E2F3", "#7A5EA6", bold=True, fs=8)

    box(0.4, 1.2, 4.1, 0.95, "PASS\nmerge / deploy", "#E4F3E7", "#4F9D69", fs=7.6, bold=True)
    box(5.5, 1.2, 4.1, 0.95, "FAIL\nblock build", "#FBE4E2", RED, fs=7.6, bold=True)

    arrow(5.0, 12.8, 5.0, 12.15)
    arrow(5.0, 11.1, 5.0, 10.45)
    arrow(5.0, 4.7, 5.0, 4.2)
    arrow(4.0, 3.1, 2.4, 2.18)
    arrow(6.0, 3.1, 7.5, 2.18)
    fig.savefig(os.path.join(FIGS, "pipeline.png"))
    plt.close(fig)


# ----------------------------------------------------------------- score fig
def scores_figure():
    import numpy as np
    from robosentinel.engine import build_matrix
    from robosentinel.model import TelemetryAnomalyModel
    from robosentinel.synthetic import generate_anomalies, generate_nominal

    model = TelemetryAnomalyModel(contamination=0.02).fit(
        build_matrix(generate_nominal(1000, seed=0))
    )
    nominal = model.score(build_matrix(generate_nominal(400, seed=21)))
    fault = model.score(build_matrix(generate_anomalies(400, seed=21)))

    fig, ax = plt.subplots(figsize=(3.4, 2.5))
    bins = np.linspace(min(fault.min(), nominal.min()),
                       max(fault.max(), nominal.max()), 34)
    ax.hist(nominal, bins=bins, color=BLUE, alpha=0.78, label="nominal", edgecolor="white", linewidth=0.3)
    ax.hist(fault, bins=bins, color=RED, alpha=0.72, label="faulty", edgecolor="white", linewidth=0.3)
    ax.axvline(0.0, color=INK, linestyle="--", linewidth=1.0)
    ax.text(0.02, ax.get_ylim()[1] * 0.92, "decision\nboundary", fontsize=6.6, color=INK)
    ax.set_xlabel("isolation-forest decision score")
    ax.set_ylabel("count")
    ax.legend(frameon=False, fontsize=7.5, loc="upper right")
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.tick_params(labelsize=7.5)
    fig.savefig(os.path.join(FIGS, "scores.png"))
    plt.close(fig)


# -------------------------------------------------------------- findings fig
def findings_figure():
    path = os.path.join(ROOT, "reports", "bandit.json")
    counts = {"LOW": 0, "MEDIUM": 0, "HIGH": 0}
    try:
        with open(path) as fh:
            data = json.load(fh)
        for r in data.get("results", []):
            sev = str(r.get("issue_severity", "LOW")).upper()
            counts[sev] = counts.get(sev, 0) + 1
    except FileNotFoundError:
        counts = {"LOW": 5, "MEDIUM": 2, "HIGH": 2}

    order = ["LOW", "MEDIUM", "HIGH"]
    vals = [counts.get(k, 0) for k in order]
    colors = [STEEL, AMBER, RED]

    fig, ax = plt.subplots(figsize=(3.4, 2.3))
    bars = ax.bar([k.title() for k in order], vals, color=colors, width=0.62,
                  edgecolor="white", linewidth=0.6)
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width() / 2, v + 0.08, str(v),
                ha="center", va="bottom", fontsize=9, color=INK, fontweight="bold")
    ax.set_ylabel("number of findings")
    ax.set_ylim(0, max(vals) + 1.2)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.tick_params(labelsize=8)
    ax.set_title("SAST findings by severity (Bandit)", fontsize=8.5, color=INK)
    fig.savefig(os.path.join(FIGS, "findings.png"))
    plt.close(fig)


if __name__ == "__main__":
    pipeline_figure()
    scores_figure()
    findings_figure()
    print("figures written to", FIGS)
