"""Draws every plot used in this deck.

    pip install matplotlib seaborn scipy pandas svgpath2mpl
    git clone --depth 1 https://github.com/matplotlib/matplotlib      # gallery examples
    git clone --depth 1 https://github.com/mwaskom/seaborn            # gallery examples
    git clone --depth 1 https://github.com/mwaskom/seaborn-data
    python figures.py MATPLOTLIB_DIR SEABORN_DIR SEABORN_DATA_DIR [name ...]

Images go to img/. Name one or more figures to redraw only those.
"""
import sys, re, pathlib, warnings
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np, pandas as pd, seaborn as sns
warnings.filterwarnings("ignore")
MPL, SNS, DATA = map(pathlib.Path, sys.argv[1:4]); ONLY = set(sys.argv[4:])
HERE = pathlib.Path(__file__).parent; IMG = HERE / "img"; EX = MPL / "galleries/examples"
KW = dict(header=[0, 1, 2], index_col=0)
_order = {"day": ["Thur", "Fri", "Sat", "Sun"], "time": ["Lunch", "Dinner"], "sex": ["Male", "Female"], "smoker": ["Yes", "No"]}
def load(name, **k):
    k.pop("cache", None); df = pd.read_csv(DATA / f"{name}.csv", **k)
    if name == "tips":
        for c, v in _order.items(): df[c] = pd.Categorical(df[c], v)
    if name == "flights": df["month"] = pd.Categorical(df["month"].str[:3], df["month"].str[:3].unique())
    return df
sns.load_dataset = load
FIGS = {}
def fig(f): FIGS[f.__name__] = f; return f
def save(name, f=None, ext="svg", dpi=200, **k):
    (f or plt.gcf()).savefig(IMG / f"{name}.{ext}", bbox_inches="tight", dpi=dpi, **k)
    if ext == "png":                                   # plots with many points are kept as small WebP files
        from PIL import Image
        p = IMG / f"{name}.png"; im = Image.open(p); im.thumbnail((1600, 1600)); im.convert("RGB").save(p.with_suffix(".webp"), quality=88); p.unlink()
def gallery(name, path, picks=None, ext="svg", root=EX, dpi=200, size=None, style="default", edit=None):
    """Run one gallery example and keep the figures listed in picks (1-based)."""
    def run():
        plt.close("all"); plt.style.use(style); src = (root / path).read_text()
        if edit: src = edit(src)
        show, plt.show = plt.show, lambda *a, **k: None
        try: exec(compile(src, path, "exec"), {"__name__": "__main__", "__file__": str(root / path)})
        finally: plt.show = show
        nums = plt.get_fignums()
        for k, n in enumerate(picks or [1]):
            f = plt.figure(nums[n - 1])
            if size: f.set_size_inches(*size)
            save(name if len(picks or [1]) == 1 else f"{name}-{k+1}", f, ext, dpi)
    FIGS[name] = run

# ---------- 01-pyplot_intro.ipynb ----------
def curves():
    x = np.linspace(0, 3, 30)
    plt.plot(x, x**2, "b.", label="x^2"); plt.plot(x, np.sin(x), "g", label="sin(x)"); plt.plot(x, np.abs(x), "k", label="|x|"); plt.legend()
@fig
def sin(): x = np.linspace(0, 2*np.pi, 1000); plt.plot(x, np.sin(x)); save("sin")
@fig
def circle(): x = np.linspace(0, 2*np.pi, 1000); plt.figure(figsize=(5, 5)); plt.plot(np.cos(x), np.sin(x)); save("circle")
@fig
def hexagon(): plt.figure(figsize=(5, 5)); t = np.linspace(0, 2*np.pi, 7); plt.plot(np.cos(t+.1*np.pi), np.sin(t+.1*np.pi)); save("hexagon")
@fig
def star(): plt.figure(figsize=(5, 5)); t = np.linspace(np.pi/2, np.pi/2+2*np.pi, 11); r = np.array([1, .3]*5+[1]); plt.plot(np.cos(t)*r, np.sin(t)*r); save("star")
@fig
def rose(): plt.figure(figsize=(5, 5)); t = np.linspace(0, 4*np.pi, 1000); r = np.cos(5/2*t); plt.plot(np.cos(t)*r, np.sin(t)*r); save("rose")
@fig
def legend(): curves(); save("legend")
@fig
def style_dark():
    with plt.style.context("dark_background"): plt.figure(); curves(); save("style-dark")
@fig
def style_ggplot():
    with plt.style.context("ggplot"): plt.figure(); curves(); save("style-ggplot")
@fig
def boxplot():
    sns.set_theme(style="ticks"); tips = load("tips")
    sns.boxplot(x="day", y="total_bill", hue="smoker", data=tips, palette="PRGn"); sns.despine(offset=10, trim=True); save("boxplot")
@fig
def violin():
    sns.set_theme(style="whitegrid"); df = load("brain_networks", **KW)
    used = [1, 3, 4, 5, 6, 7, 8, 11, 12, 13, 16, 17]
    df = df.loc[:, df.columns.get_level_values("network").astype(int).isin(used)]
    c = df.corr().groupby(level="network").mean(); c.index = c.index.astype(int); c = c.sort_index().T
    f, ax = plt.subplots(figsize=(11, 6)); sns.violinplot(data=c, palette="Set3", bw_adjust=.5, cut=1, linewidth=1)
    ax.set(ylim=(-.7, 1.05)); sns.despine(left=True, bottom=True); save("violin")
@fig
def imshow():
    sns.set_theme(style="whitegrid"); plt.figure(figsize=(6, 6)); plt.imshow(plt.imread(HERE / "src/e_crop.png")); save("imshow", ext="png", dpi=150)
@fig
def bezier():
    from matplotlib.path import Path; from matplotlib.patches import PathPatch
    v = [(0, 0), (.2, 1), (1, .8), (.8, 0)]; f, ax = plt.subplots(figsize=(6, 4.6))
    ax.add_patch(PathPatch(Path(v, [1, 4, 4, 4]), facecolor="none", lw=2.5)); xs, ys = zip(*v); ax.plot(xs, ys, "x--", lw=1.5, color="black", ms=9)
    for (x, y), n, d in zip(v, "P0 P1 P2 P3".split(), [(-.07, -.06), (.03, .03), (.03, .03), (.03, -.06)]): ax.text(x+d[0], y+d[1], n)
    ax.set(xlim=(-.13, 1.13), ylim=(-.13, 1.13)); save("bezier")
@fig
def arrow():
    from matplotlib.path import Path; from matplotlib.patches import PathPatch
    P = Path; d = [(P.MOVETO, (247.094, 297)), (P.CURVE3, (244.263, 297)), (P.CURVE3, (236.924, 290.203)), (P.LINETO, (154.259, 207.335)), (P.LINETO, (119.354, 267.783)),
      (P.CURVE4, (117.308, 271.327)), (P.CURVE4, (111.417, 273.393)), (P.CURVE4, (106.336, 273.098)), (P.LINETO, (.825, 14.632)), (P.CURVE4, (-.755, 10.667)), (P.CURVE4, (.177, 6.144)), (P.CURVE4, (3.194, 3.129)),
      (P.LINETO, (258.511, 101.86)), (P.CURVE4, (262.31, 103.375)), (P.CURVE4, (264.908, 106.927)), (P.CURVE4, (265.203, 111.006)), (P.CURVE4, (263.142, 114.996)), (P.LINETO, (202.707, 149.925)),
      (P.LINETO, (285.546, 232.803)), (P.CURVE4, (289.714, 236.972)), (P.CURVE4, (289.714, 243.729)), (P.CURVE4, (285.546, 247.897)), (P.CLOSEPOLY, (247.094, 297))]
    c, v = zip(*d); f, ax = plt.subplots(figsize=(6, 6)); ax.add_patch(PathPatch(Path(v, c), facecolor="red", lw=4)); ax.set(xlim=(-10, 300), ylim=(-10, 310), aspect=1); ax.axis("off"); save("arrow")
@fig
def svg_drawing():
    """src/lighthouse.svg, read path by path with svgpath2mpl, as in the notebook."""
    import xml.etree.ElementTree as ET; from svgpath2mpl import parse_path; from matplotlib.patches import PathPatch
    f, ax = plt.subplots(figsize=(7, 7)); ns = "{http://www.w3.org/2000/svg}"
    for p in ET.parse(HERE / "src/lighthouse.svg").iter(ns + "path"):
        a = p.attrib; ax.add_patch(PathPatch(parse_path(a["d"]), facecolor=a.get("fill", "none"), edgecolor=a.get("stroke", "none"), lw=float(a.get("stroke-width", 0)) * .8, capstyle="round", joinstyle="round"))
    ax.set(aspect=1, xlim=(0, 600), ylim=(600, 0)); save("svg-drawing")
# ---------- 02-seaborn.ipynb ----------
@fig
def anscombe():
    sns.set_theme(style="ticks")
    sns.lmplot(x="x", y="y", col="dataset", hue="dataset", data=load("anscombe"), col_wrap=2, ci=None, palette="muted", height=3.4, aspect=1.25, scatter_kws={"s": 50, "alpha": 1}); save("anscombe")
@fig
def relplot(): sns.set_theme(); sns.relplot(data=load("tips"), x="total_bill", y="tip", hue="smoker", style="smoker"); save("relplot")
@fig
def lineplot(): sns.set_theme(); plt.figure(figsize=(7.4, 5)); sns.lineplot(x="timepoint", y="signal", hue="region", style="event", data=load("fmri")); save("lineplot")
@fig
def displot(): sns.set_theme(); sns.displot(load("penguins"), x="flipper_length_mm", hue="species", kind="kde", fill=True, aspect=1.15); save("displot")
# ---------- 04-magic-circle.ipynb, 05-effect.ipynb ----------
def Blur(s):
    from scipy.ndimage import gaussian_filter
    return lambda img, dpi: (gaussian_filter(img, (s, s, 0)), 0, 0)
def glow(*a, linewidth=2, alpha=1.0, **k):
    plt.plot(*a, **k, linewidth=12*linewidth, alpha=alpha*.3, agg_filter=Blur(10)); plt.plot(*a, **k, linewidth=5*linewidth, alpha=alpha*.6, agg_filter=Blur(6)); plt.plot(*a, **k, linewidth=linewidth, alpha=alpha)
def ring(center, n, amp, rng):
    t = np.linspace(0, 2*np.pi, n)
    for d in range(10):
        shift, noise, freq = rng.uniform(0, 2*np.pi), rng.uniform(-.05, .05, t.shape), rng.uniform(.5, 2); r = rng.uniform(.5, 2, t.shape); c = tuple(rng.uniform(.8, 1, 3))
        z = center+.05*r*np.sin(freq*t+shift+noise)+noise; z[-1] = z[0]
        for w, a, b in [(12, .1, 14), (7, .3, 10), (2, .5, 2)]: plt.plot(z*np.cos(t), z*np.sin(t), c=c, linewidth=w, alpha=a, agg_filter=Blur(b))
def base(line, color, text=True, bg="black"):
    ax = plt.gca(); ax.set_facecolor(bg); t = np.linspace(0, 2*np.pi, 101)
    line(np.cos(t), np.sin(t), "--", color=color); line(.7*np.cos(t), .7*np.sin(t), color=color); line(1.3*np.cos(t), 1.3*np.sin(t), color=color)
    T = "NCTUγAIλ"
    for i, ch in enumerate(T):
        s = 2*np.pi*i/len(T); x, y = 1.15*np.cos(s), 1.15*np.sin(s)
        if text: ax.text(x, y, ch, color=color, va="center", ha="center", rotation=np.degrees(s)-90, fontsize=20)
        line(.15*np.cos(t)+x, .15*np.sin(t)+y, color=color)
    t = np.linspace(0, 4*np.pi, 6)+np.pi/10; line(.7*np.cos(t), .7*np.sin(t), color=color)
    t = np.linspace(0, 2*np.pi, 5); line(np.cos(t), np.sin(t), ":", color=color); line(np.cos(t+np.pi/4), np.sin(t+np.pi/4), ":", color=color)
    ax.set(xlim=(-1.5, 1.5), ylim=(-1.5, 1.5))
@fig
def magic1(): plt.figure(figsize=(6, 6)); base(plt.plot, "red", False, "white"); save("magic-1")
@fig
def magic2(): plt.figure(figsize=(6, 6)); base(plt.plot, "white"); save("magic-2", ext="png")
@fig
def magic3(): plt.figure(figsize=(6, 6)); base(lambda *a, **k: glow(*a, **{"linewidth": 1, **k}), (.8, 1, 1)); save("magic-3", ext="png")
@fig
def magic4():
    plt.figure(figsize=(8, 8)); ring(1.33, 101, .05, np.random.default_rng(4)); base(lambda *a, **k: glow(*a, **{"linewidth": 1.6, **k}), (.8, 1, 1)); save("magic-4", ext="png", dpi=150)
@fig
def effect(): plt.figure(figsize=(8, 8)); plt.gca().set_facecolor("black"); ring(1, 51, .05, np.random.default_rng(1)); save("effect", ext="png", dpi=130)
@fig
def font_icons():
    """Needs the Font Awesome Free solid font as fa-solid-900.ttf next to this file."""
    from matplotlib.font_manager import FontProperties; f, ax = plt.subplots(figsize=(8, 4.4))
    for k, ch in enumerate("\uf0f3\uf188\uf013\uf001\uf004"): ax.text(.1+.2*k, .5, ch, fontproperties=FontProperties(fname=HERE / "fa-solid-900.ttf", size=58), ha="center", va="center")
    save("font-icons")
@fig
def subplots():
    f, axs = plt.subplots(2, 2, figsize=(7, 5), layout="constrained")
    for i in range(2):
        for j in range(2): axs[i, j].text(.5, .5, f"axs[{i}, {j}]", ha="center", va="center", fontsize=22, color="darkgray")
    f.suptitle("plt.subplots(2, 2)"); save("subplots")
@fig
def othello():
    f, ax = plt.subplots(figsize=(6, 6)); ax.set_facecolor("#0a9a2f"); ax.set(xlim=(0, 8), ylim=(0, 8), aspect=1, xticks=range(9), yticks=range(9)); ax.grid(color="black", lw=1.2); ax.tick_params(labelbottom=False, labelleft=False, length=0)
    rows = ["........", "..BWWW..", "..WBWB..", ".BBWBBB.", "..WWBW..", "..BBBWW.", "....W...", "........"]
    for r, row in enumerate(rows):
        for c, v in enumerate(row):
            if v != ".": ax.add_patch(plt.Circle((c+.5, 7.5-r), .42, fc="black" if v == "B" else "white", ec="black"))
    save("othello")
@fig
def hatch_hist():
    """Stacked, hatch-filled step histograms, after an example in the matplotlib gallery."""
    rng = np.random.default_rng(19680801); edges = np.linspace(-3, 3, 20); data = [np.histogram(d, edges)[0] for d in rng.normal(size=(4, 12250))]
    f, (a, b) = plt.subplots(1, 2, figsize=(11, 5), layout="constrained"); colors = ["#5f9fd0", "#ffa556", "#6abd6a", "#e2696a"]
    for ax, ori, hatches, lab in [(a, "vertical", ["/", "*", "+", "|"], "set"), (b, "horizontal", [None]*4, "dflt set")]:
        low = np.zeros(19)
        for k, (v, c, h) in enumerate(zip(data, colors, hatches)):
            ax.stairs(low+v, edges, baseline=low, fill=True, facecolor=c, edgecolor="black" if h else "white", hatch=h, orientation=ori, label=f"{lab} {k}"); low = low+v
        ax.legend()
    a.set(xlabel="x", ylabel="counts"); b.set(xlabel="counts", ylabel="x"); save("hatch-hist")
@fig
def animation():
    from matplotlib.animation import FuncAnimation, PillowWriter
    f, ax = plt.subplots(figsize=(8, 4.2), layout="constrained"); x = np.linspace(0, 4*np.pi, 400); a, = ax.plot([], [], lw=3); b, = ax.plot([], [], "o", ms=12, color="#d9541e"); ax.set(xlim=(0, 4*np.pi), ylim=(-1.6, 1.6)); ax.grid(alpha=.3)
    def update(k):
        p = 2*np.pi*k/60; y = np.sin(x-p)+.45*np.sin(3*x+p); a.set_data(x, y); b.set_data([2*np.pi], [np.sin(2*np.pi-p)+.45*np.sin(6*np.pi+p)]); return a, b
    FuncAnimation(f, update, 60).save(IMG / "animation.gif", PillowWriter(fps=20), dpi=110)

L = "lines_bars_and_markers/"; S = "statistics/"; C = "images_contours_and_fields/"; P = "pie_and_polar_charts/"
gallery("anatomy", "showcase/anatomy.py"); gallery("surface3d", "mplot3d/surface3d.py", ext="png"); gallery("wire3d", "mplot3d/wire3d.py")
for n in "bar_colors bar_label_demo bar_stacked barchart barh broken_barh capstyle categorical_variables joinstyle scatter_hist scatter_demo2".split(): gallery(n, L + n + ".py")
gallery("likert", L + "horizontal_barchart_distribution.py")
gallery("interactive_adjustment", C + "colormap_interactive_adjustment.py", ext="png"); gallery("contour_image", C + "contour_image.py"); gallery("contour_demo", C + "contour_demo.py"); gallery("contourf_hatching", C + "contourf_hatching.py", picks=[2])
gallery("streamplot", C + "plot_streamplot.py", ext="png"); gallery("quiver", C + "quiver_demo.py", picks=[3], ext="png")
gallery("time_series_histogram", S + "time_series_histogram.py", ext="png"); gallery("errorbar_subsample", S + "errorbar_subsample.py"); gallery("errorbar_limits", S + "errorbar_limits_simple.py")
gallery("confidence_ellipse", S + "confidence_ellipse.py", picks=[1, 2, 3]); gallery("violinplot", S + "violinplot.py"); gallery("boxplot_styles", S + "boxplot.py")
gallery("polar_bar", P + "polar_bar.py"); gallery("polar_scatter", P + "polar_scatter.py"); gallery("bar_of_pie", P + "bar_of_pie.py")
for n in """errorband_lineplots faceted_histogram grouped_barplot grouped_violinplots hexbin_marginals kde_ridgeplot layered_bivariate_plot many_pairwise_correlations
  multiple_conditional_kde pairgrid_dotplot radial_facets scatterplot_matrix scatterplot_categorical spreadsheet_heatmap structured_heatmap timeseries_facets palette_choices joint_kde""".split():
    gallery("sns_" + n, n + ".py", root=SNS / "examples", ext="png", dpi=160 if n == "kde_ridgeplot" else 80)

if __name__ == "__main__":
    IMG.mkdir(exist_ok=True)
    for n, f in FIGS.items():
        if ONLY and n not in ONLY: continue
        plt.close("all"); matplotlib.rcParams.update(matplotlib.rcParamsDefault); matplotlib.use("Agg")
        try: f()
        except Exception as e: print("FAILED", n, repr(e)[:200])
