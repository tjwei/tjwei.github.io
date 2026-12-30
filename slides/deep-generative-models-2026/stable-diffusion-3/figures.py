"""Draws the computed figures of this deck into img/.  Run: python3 figures.py
Every curve follows from a formula on the slides, or from the numbers listed below."""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
INK, MUTED, LINE = "#142b28", "#56716a", "#dbe8e2"
GREEN, BLUE, AMBER, ROSE, VIOLET = "#087d66", "#1d5fae", "#d98200", "#b3364a", "#6a45b0"
DENS = LinearSegmentedColormap.from_list("dens", ["#ffffff", "#d5efe5", "#7cc9b1", "#1f9b7f", "#0b5f4e", "#142b28"])
WARM = LinearSegmentedColormap.from_list("warm", ["#ffffff", "#dcebfa", "#8fbbe8", "#7cc9b1", "#f3cf6b", "#e08a2e", "#b3364a"])
plt.rcParams.update({
    "font.family": "Inter", "font.size": 24, "svg.fonttype": "path", "path.snap": False, "path.simplify": False, "mathtext.fontset": "cm",
    "axes.edgecolor": MUTED, "axes.labelcolor": INK, "axes.linewidth": 1.6, "text.color": INK,
    "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": LINE, "grid.linewidth": 1.4, "axes.axisbelow": True,
    "legend.frameon": False, "lines.linewidth": 4, "savefig.facecolor": "white",
})


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), bbox_inches="tight", pad_inches=0.08, dpi=130)
    plt.close(fig)


# ---------- cover: noise to data in straight lines ----------
def cover():
    rng = np.random.default_rng(7)
    n = 190
    x0 = rng.normal(size=(n, 2)) * 0.62
    cells = [(i, j) for i in range(4) for j in range(4) if (i + j) % 2 == 0]
    pick = rng.integers(len(cells), size=n)
    x1 = np.array([[cells[k][0], cells[k][1]] for k in pick]) + rng.uniform(0.06, 0.94, (n, 2))
    x1 = (x1 - 2) * 0.95 + np.array([6.4, 0])
    fig, ax = plt.subplots(figsize=(12, 6))
    for a, b in zip(x0, x1):
        ax.plot([a[0], b[0]], [a[1], b[1]], color="#7cc9b1", lw=1.1, alpha=0.5)
    for i, j in cells:
        ax.add_patch(plt.Rectangle(((i - 2) * 0.95 + 6.4, (j - 2) * 0.95), 0.95, 0.95, fc="#eaf6f1", ec="none"))
    ax.scatter(*x0.T, s=52, color=BLUE, zorder=3, lw=0)
    ax.scatter(*x1.T, s=52, color=GREEN, zorder=3, lw=0)
    ax.set_aspect("equal"); ax.axis("off")
    save(fig, "cover.svg")


# ---------- exact marginal flow for a 1-D mixture of Gaussians (sigma_min = 0) ----------
M, S, W = np.array([-2.6, -0.4, 2.5]), np.array([0.55, 0.6, 0.6]), np.array([0.34, 0.32, 0.34])


def comps(x, t):
    var = t ** 2 * S ** 2 + (1 - t) ** 2
    d = x[..., None] - t * M
    p = W * np.exp(-d ** 2 / (2 * var)) / np.sqrt(2 * np.pi * var)
    u = M + (t * S ** 2 - (1 - t)) / var * d
    return p, u


def pdf1(x, t): return comps(x, t)[0].sum(-1)
def vel1(x, t):
    p, u = comps(x, t)
    return (p * u).sum(-1) / p.sum(-1)


def flow1d():
    z, ts = np.linspace(-5, 5, 500), np.linspace(0, 1, 240)
    img = np.array([pdf1(z, t) for t in ts])
    fig, ax = plt.subplots(3, 1, figsize=(9.6, 9.6), height_ratios=[1, 2.7, 1], sharex=True)
    for a, t, c in [(ax[0], 1.0, GREEN), (ax[2], 0.0, BLUE)]:
        y = pdf1(z, t); a.plot(z, y, color=c); a.fill_between(z, y, color=c, alpha=0.14, lw=0)
        a.set_yticks([]); a.grid(False); a.set_ylim(0, None)
    ax[0].set_ylabel(r"$p(z(t_1))$", fontsize=28); ax[2].set_ylabel(r"$p(z(t_0))$", fontsize=28)
    ax[1].imshow(img, extent=[-5, 5, 0, 1], origin="lower", aspect="auto", cmap=DENS, vmax=0.5)
    n = 400
    for s in np.linspace(-2.4, 2.4, 17):
        x, path = np.array([s]), [s]
        for k in range(n):
            t, h = k / n, 1 / n
            m = x + h / 2 * vel1(x, t); x = x + h * vel1(m, t + h / 2); path.append(x[0])
        tt = np.linspace(0, 1, n + 1)
        ax[1].plot(path, tt, color=AMBER, lw=2.2)
        ax[1].annotate("", (path[232], tt[232]), (path[222], tt[222]), arrowprops=dict(arrowstyle="-|>", color=AMBER, lw=2.2, mutation_scale=20))
    ax[1].set_yticks([0, 1]); ax[1].set_ylabel("$t$", fontsize=30, rotation=0, labelpad=14); ax[1].grid(False)
    ax[2].set_xlabel("$z$", fontsize=30); ax[2].set_xticks([]); ax[0].tick_params(bottom=False); ax[1].tick_params(bottom=False)
    fig.subplots_adjust(hspace=0.1)
    save(fig, "flow1d.svg")


# ---------- probability density paths p_t(x) = E_q N(x | t x1, (1-(1-s)t)^2) ----------
def paths2d():
    rng = np.random.default_rng(1); n = 2600
    a = rng.uniform(0, np.pi, n); up = np.arange(n) % 2 == 0
    moons = np.where(up[:, None], np.c_[np.cos(a), np.sin(a)], np.c_[1 - np.cos(a), 0.5 - np.sin(a)])
    moons = (moons - [0.5, 0.25]) * 1.75
    b = rng.uniform(0, 2 * np.pi, n); r = np.where(up, 2.5, 1.1)
    rings = np.c_[r * np.cos(b), r * np.sin(b)]
    g = np.linspace(-3.3, 3.3, 210); X, Y = np.meshgrid(g, g); P = np.c_[X.ravel(), Y.ravel()]
    for name, x1 in [("path-moons", moons), ("path-circles", rings)]:
        fig, ax = plt.subplots(1, 6, figsize=(18, 3.3))
        for k, t in enumerate([0, 0.3, 0.5, 0.7, 0.85, 1.0]):
            s = 1 - (1 - 0.09) * t
            d = ((P[:, None, 0] - t * x1[None, :, 0]) ** 2 + (P[:, None, 1] - t * x1[None, :, 1]) ** 2)
            p = np.exp(-d / (2 * s * s)).mean(1).reshape(X.shape)
            ax[k].imshow(p, origin="lower", cmap=DENS, vmin=0); ax[k].set_xticks([]); ax[k].set_yticks([]); ax[k].grid(False)
            for sp in ax[k].spines.values(): sp.set_visible(True); sp.set_color(LINE)
            ax[k].set_xlabel(f"$t={t:g}$", fontsize=30)
        fig.subplots_adjust(wspace=0.06)
        save(fig, name + ".webp")


def density2d():
    g = np.linspace(-3.2, 3.2, 260); X, Y = np.meshgrid(g, g); Z = 0
    for w, mx, my, sx, sy, rho in [(0.5, -0.3, -0.2, 0.9, 0.7, 0.55), (0.3, 0.9, 0.9, 0.7, 0.6, 0.2), (0.2, -1.2, -0.9, 0.6, 0.8, -0.1)]:
        u, v = (X - mx) / sx, (Y - my) / sy
        Z = Z + w * np.exp(-(u * u - 2 * rho * u * v + v * v) / (2 * (1 - rho ** 2))) / (2 * np.pi * sx * sy * np.sqrt(1 - rho ** 2))
    fig, ax = plt.subplots(figsize=(8.4, 7))
    c = ax.contourf(X, Y, Z, 14, cmap=WARM); ax.contour(X, Y, Z, 14, colors="white", linewidths=1)
    ax.grid(False); ax.set_aspect("equal"); cb = fig.colorbar(c, fraction=0.046, pad=0.04); cb.outline.set_visible(False)
    cb.set_label("density at one fixed $t$")
    save(fig, "density2d.svg")


# ---------- vector fields ----------
def fields():
    g = np.linspace(-1, 1, 12); X, Y = np.meshgrid(g, g)
    fig, ax = plt.subplots(figsize=(7.6, 7.6))
    ax.quiver(X, Y, Y, X, color=BLUE, angles="xy", scale_units="xy", scale=8.5, width=0.0062)
    ax.set_aspect("equal"); ax.axis("off"); save(fig, "field.svg")

    fig, ax = plt.subplots(figsize=(8.8, 7.4))
    X, Y = np.meshgrid(np.linspace(-4, 6, 15), np.linspace(-5, 6, 15)); U, V = 2 * Y, -3 + 0 * Y
    ax.quiver(X, Y, U, V, color="#7cc9b1", angles="xy", scale_units="xy", scale=16, width=0.0042)
    t = np.linspace(0, 3.27, 300); y = 5.1 - 3 * t; x = -2.9 + (5.1 ** 2 - y ** 2) / 3
    ax.plot(x, y, color=ROSE); ax.annotate("", (x[150], y[150]), (x[140], y[140]), arrowprops=dict(arrowstyle="-|>", color=ROSE, lw=4, mutation_scale=34))
    ax.plot(-2.9, 5.1, "o", ms=14, color=INK); ax.text(-3.0, 5.45, "$P_0$", fontsize=32, ha="center", va="bottom")
    ax.set_xlim(-4.4, 7); ax.set_ylim(-5.6, 7); ax.set_xticks(range(-4, 7, 2)); save(fig, "field-ode1.svg")

    fig, ax = plt.subplots(figsize=(7.8, 7.4))
    g = np.linspace(-1, 1, 20); X, Y = np.meshgrid(g, g); w = np.sqrt(X + 1j * Y)
    ax.quiver(X, Y, w.real, w.imag, color="#8fbbe8", angles="xy", scale_units="xy", scale=12, width=0.0046)
    y = np.linspace(0, 1, 200)
    for c in [0.08, 0.19, 0.32, 0.46, 0.6, 0.75, 0.9]:
        x = y ** 2 / (4 * c) - c; k = x <= 1
        for s in (1, -1): ax.plot(x[k], s * y[k], color=ROSE, lw=2.6)
    ax.plot([0, 1], [0, 0], color=ROSE, lw=2.6)
    ax.set_xlim(-1.06, 1.12); ax.set_ylim(-1.1, 1.1); ax.set_aspect("equal")
    ax.set_xticks([-1, -0.5, 0, 0.5, 1]); ax.set_yticks([-1, -0.5, 0, 0.5, 1]); save(fig, "field-ode2.svg")


# ---------- conditional path and conditional trajectories ----------
def conditional():
    x1 = np.array([1.5, 1.5]); starts = [((0, 0), BLUE), ((0, 2), GREEN), ((0, 1), "#d264a8"), ((-1, 0), ROSE), ((2, 0), AMBER), ((1, 0), VIOLET), ((0, -1), "#8a5a3c")]
    g = np.linspace(-1, 3, 200); X, Y = np.meshgrid(g, g); base = np.exp(-(X ** 2 + Y ** 2) / 1.1)
    cm = LinearSegmentedColormap.from_list("b", ["#ffffff", "#b9cdea"])
    a = np.sin(np.linspace(0, np.pi / 2, 200))
    for name in ("diffusion", "ot"):
        fig, ax = plt.subplots(figsize=(7, 7)); ax.imshow(base, extent=[-1, 3, -1, 3], origin="lower", cmap=cm)
        for s, c in starts:
            s = np.array(s, float)
            p = np.outer(a, x1) + np.outer(np.sqrt(1 - a ** 2), s) if name == "diffusion" else np.outer(np.linspace(1, 0, 200), s) + np.outer(np.linspace(0, 1, 200), x1)
            ax.plot(*p.T, color=c, lw=5)
        ax.plot(0, 0, "s", ms=15, color=INK); ax.plot(*x1, "o", ms=17, color=INK, zorder=5)
        ax.text(1.62, 1.62 if name == "ot" else 1.72, "$x_1$", fontsize=36); ax.text(-0.12, -0.12, "$0$", fontsize=30, ha="right", va="top")
        ax.set_xlim(-1, 3); ax.set_ylim(-1, 3); ax.set_xticks([]); ax.set_yticks([]); ax.grid(False)
        for sp in ax.spines.values(): sp.set_visible(True)
        save(fig, f"traj-{name}.svg")

    fig, ax = plt.subplots(figsize=(9.6, 5)); th = np.linspace(0, 2 * np.pi, 200)
    for t, c in zip([0, 0.25, 0.5, 0.75, 1], ["#1d5fae", "#1b6b9a", "#15778a", "#0d7c76", "#087d66"]):
        m = np.array([4.6, 1.5]) * t; s = 1 - 0.88 * t
        for k, al in [(1.7, 0.10), (1.0, 0.24)]: ax.fill(m[0] + k * s * np.cos(th), m[1] + k * s * np.sin(th), color=c, alpha=al, lw=0)
        ax.plot(m[0] + 1.7 * s * np.cos(th), m[1] + 1.7 * s * np.sin(th), color=c, lw=2)
        ax.text(m[0], -2.0, f"${t:g}$", ha="center", va="top", fontsize=28, color=c)
    ax.plot(4.6, 1.5, "o", ms=11, color=INK); ax.text(4.95, 1.55, "$x_1$", fontsize=36, va="center")
    ax.plot([0, 4.6], [0, 1.5], color=INK, lw=1.8, ls=(0, (5, 5)))
    ax.text(-0.9, -2.0, "$t=$", ha="center", va="top", fontsize=28)
    ax.set_aspect("equal"); ax.axis("off"); save(fig, "conditional-path.svg")


# ---------- SD3: timestep samplers ----------
def logit_normal(t, m, s):
    return np.exp(-(np.log(t / (1 - t)) - m) ** 2 / (2 * s * s)) / (s * np.sqrt(2 * np.pi) * t * (1 - t))


def mode_density(s, n=700):
    u = np.linspace(0, 1, n); t = 1 - u - s * (np.cos(np.pi / 2 * u) ** 2 - 1 + u)
    return t, 1 / np.abs(-1 - s * (1 - np.pi / 2 * np.sin(np.pi * u)))


def samplers():
    t = np.linspace(0.0005, 0.9995, 900)
    for m in (0, 1):
        fig, ax = plt.subplots(figsize=(9, 6.6))
        for s, c in [(0.32, ROSE), (0.56, AMBER), (1, GREEN), (1.78, BLUE), (3.16, VIOLET)]: ax.plot(t, logit_normal(t, m, s), color=c, label=f"$s={s:g}$")
        ax.set_xlim(0, 1); ax.set_ylim(0, 7); ax.set_xlabel("$t$", fontsize=30); ax.set_ylabel("density"); ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=3, handlelength=1.3, columnspacing=1.4)
        save(fig, f"logitnormal-m{m}.svg")
    fig, ax = plt.subplots(figsize=(9, 6.4))
    for s, c in [(-0.54, BLUE), (0, AMBER), (0.81, GREEN), (1.29, ROSE)]:
        x, y = mode_density(s); ax.plot(x, y, color=c, label=f"$s={s:g}$"); ax.fill_between(x, y, color=c, alpha=0.08, lw=0)
    ax.set_xlim(0, 1); ax.set_ylim(0, 4.2); ax.set_xlabel("$t$", fontsize=30); ax.set_ylabel(r"$\pi_{\mathrm{mode}}(t;s)$", fontsize=30); ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=2, handlelength=1.3, columnspacing=1.6)
    save(fig, "mode.svg")
    fig, ax = plt.subplots(figsize=(9, 6.4))
    for m, s, c in [(0, 0.5, BLUE), (0, 1, AMBER), (0.5, 1, GREEN), (-0.5, 1, ROSE)]:
        y = logit_normal(t, m, s); ax.plot(t, y, color=c, label=f"$m={m:g},\\ s={s:g}$"); ax.fill_between(t, y, color=c, alpha=0.08, lw=0)
    ax.set_xlim(0, 1); ax.set_ylim(0, 4.2); ax.set_xlabel("$t$", fontsize=30); ax.set_ylabel(r"$\pi_{\ln}(t;m,s)$", fontsize=30); ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=2, handlelength=1.3, columnspacing=1.6)
    save(fig, "lognorm.svg")
    fig, ax = plt.subplots(figsize=(9, 5.6)); x = np.linspace(0, 1, 400)
    y = 2 / (np.pi - 2 * np.pi * x + 2 * np.pi * x ** 2); ax.plot(x, y, color=GREEN, label="CosMap"); ax.fill_between(x, y, color=GREEN, alpha=0.1, lw=0)
    ax.axhline(1, color=MUTED, lw=3, ls=(0, (4, 3)), label="uniform"); ax.set_xlim(0, 1); ax.set_ylim(0, 1.5)
    ax.set_xlabel("$t$", fontsize=30); ax.set_ylabel(r"$\pi_{\mathrm{CosMap}}(t)$", fontsize=30); ax.legend(loc="lower right", ncol=2, handlelength=1.5); save(fig, "cosmap.svg")


# ---------- SD3 Figure 3: values at 25 steps from the table on the slide before, the others read off the figure ----------
def steps():
    data = [("edm(-1.20, 1.20)", AMBER, "-", {10: 111, 25: 63.12, 50: 85}), ("v/linear", "#d264a8", "--", {5: 140, 10: 84, 25: 51.68, 50: 75.3}),
            ("eps/linear", BLUE, "-", {5: 134, 10: 70, 25: 48.42, 50: 69}), ("v/cos", "#d264a8", "-", {5: 108.5, 10: 57, 25: 50.74, 50: 75}),
            ("rf", GREEN, "--", {5: 90, 10: 55, 25: 49.70, 50: 73}), ("rf/lognorm(0.00, 1.00)", GREEN, "-", {5: 83, 10: 50.5, 25: 45.78, 50: 69})]
    fig, ax = plt.subplots(figsize=(12.6, 8))
    for n, c, ls, d in data: ax.plot(list(d), list(d.values()), color=c, ls=ls, marker="o", ms=11, label=n, lw=6 if "lognorm" in n else 3.6)
    ax.plot([10, 7.5], [111, 145], color=AMBER, lw=3.6)
    ax.set_xticks([5, 10, 25, 50]); ax.set_ylim(40, 145); ax.set_xlim(3, 52); ax.set_xlabel("number of sampling steps"); ax.set_ylabel("FID"); ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=3, handlelength=2, fontsize=22)
    save(fig, "sampling-steps.svg")


# ---------- DiT Figure 2: FID-50K and Gflops ----------
DIT = {"S": [(153.60, 0.36), (100.41, 1.41), (68.40, 6.06)], "B": [(122.74, 1.42), (68.38, 5.56), (43.47, 23.01)],
       "L": [(118.87, 5.01), (45.64, 19.70), (23.33, 80.71)], "XL": [(106.41, 7.39), (43.01, 29.05), (19.47, 118.64)]}


def bubbles():
    fig, ax = plt.subplots(1, 2, figsize=(18, 8), width_ratios=[1.25, 1]); k = 62
    for i, (n, c) in enumerate(zip(DIT, [ROSE, AMBER, GREEN, BLUE])):
        for (f, g), al in zip(DIT[n], (0.35, 0.55, 0.8)): ax[0].scatter(i, f, s=g * k, color=c, alpha=al, lw=0, zorder=3)
        ax[0].text(i, DIT[n][0][0] + 8, f"DiT-{n}", ha="center", va="bottom", fontsize=28, color=c, weight="bold")
    ax[0].set_ylim(-14, 180); ax[0].set_xlim(-0.6, 3.75); ax[0].set_ylabel("FID-50K, ImageNet 256×256"); ax[0].set_xlabel("Scaling Diffusion Transformers"); ax[0].set_xticks([])
    for x, n, f, g, c in RIGHT:
        ax[1].scatter(x, f, s=g * k, color=c, alpha=0.8 if c == BLUE else 0.45, lw=0, zorder=3)
    for x, y, n, c in [(0.0, 3.94, "ADM-U-G", INK), (1.55, 8.85, "LDM-8-G", INK), (1.55, 4.75, "LDM-4-G", INK), (2.45, 1.1, "DiT-XL/2-G", BLUE)]: ax[1].text(x, y, n, ha="center", va="center", fontsize=26, color=c, zorder=5, weight="bold")
    ax[1].set_ylim(0.2, 10); ax[1].set_xlim(-0.95, 3.1); ax[1].set_xticks([]); ax[1].set_xlabel("SOTA Diffusion Models w/ Guidance"); ax[1].set_ylabel("FID-50K")
    fig.subplots_adjust(wspace=0.14); save(fig, "dit-bubbles.svg")


RIGHT = [(0.0, "ADM-U-G", 3.94, 742, "#8b9a96"), (1.55, "LDM-8-G", 7.76, 57, "#8b9a96"), (1.55, "LDM-4-G", 3.60, 103.6, "#8b9a96"), (2.45, "DiT-XL/2-G", 2.27, 118.64, BLUE)]

if __name__ == "__main__":
    for f in (cover, flow1d, paths2d, density2d, fields, conditional, samplers, steps, bubbles): f(); print(f.__name__)
