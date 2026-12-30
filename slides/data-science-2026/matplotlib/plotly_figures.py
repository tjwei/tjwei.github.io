"""Draws the small Plotly and Bokeh charts in the gallery slides.

    pip install plotly bokeh scikit-learn statsmodels networkx scipy pandas
    python plotly_figures.py OUT_DIR

Writes OUT_DIR/<name>.html for each chart; open one to get the interactive version, or take a screenshot for img/.
"""
import sys, pathlib, warnings, numpy as np, pandas as pd, plotly.express as px, plotly.graph_objects as go, plotly.figure_factory as ff
warnings.filterwarnings("ignore"); OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
iris, tips, gap = px.data.iris(), px.data.tips(), px.data.gapminder(); g07 = gap[gap.year == 2007]; rng = np.random.default_rng(0); F = {}
F["scatter"] = px.scatter(iris, x="sepal_width", y="sepal_length", color="species")
F["line"] = px.line(gap[gap.continent == "Oceania"], x="year", y="lifeExp", color="country", markers=True)
F["bar"] = px.bar(px.data.medals_long(), x="nation", y="count", color="medal")
F["pie"] = px.pie(tips, values="tip", names="day")
F["bubble"] = px.scatter(g07, x="gdpPercap", y="lifeExp", size="pop", color="continent", log_x=True, size_max=45)
F["dot"] = px.scatter(gap[(gap.continent == "Americas") & gap.year.isin([1952, 2007])].head(24), y="country", x="lifeExp", color="year")
F["area"] = px.area(gap[gap.continent != "Oceania"].groupby(["year", "continent"], as_index=False)["pop"].sum(), x="year", y="pop", color="continent")
F["hbar"] = px.bar(tips, x="total_bill", y="day", color="sex", orientation="h")
F["gantt"] = px.timeline(pd.DataFrame([("Job A", "2026-01-01", "2026-02-28"), ("Job B", "2026-03-05", "2026-04-15"), ("Job C", "2026-02-20", "2026-05-30")], columns=["Task", "Start", "Finish"]), x_start="Start", x_end="Finish", y="Task", color="Task")
F["sunburst"] = px.sunburst(tips, path=["sex", "day", "time"], values="total_bill")
b = gap[(gap.country.isin(["Canada", "Brazil"]))]; F["errorbars"] = px.line(b.assign(e=b.lifeExp*.05), x="year", y="lifeExp", color="country", error_y="e")
F["box"] = px.box(tips, x="day", y="total_bill", color="smoker"); F["hist"] = px.histogram(tips, x="total_bill", color="sex", barmode="overlay")
F["distplot"] = px.histogram(pd.DataFrame(dict(x=np.r_[rng.normal(-1, .8, 200), rng.normal(1.5, 1, 200)], g=["A"]*200+["B"]*200)), x="x", color="g", marginal="rug", barmode="overlay", nbins=40)
F["hist2d"] = px.density_heatmap(tips, x="total_bill", y="tip", nbinsx=18, nbinsy=18, color_continuous_scale="Viridis")
F["splom"] = px.scatter_matrix(iris, dimensions=["sepal_width", "sepal_length", "petal_width", "petal_length"], color="species")
F["facet"] = px.scatter(tips, x="total_bill", y="tip", color="smoker", facet_col="sex", facet_row="time")
F["parcats"] = px.parallel_categories(tips, dimensions=["sex", "smoker", "day", "time"], color="size", color_continuous_scale=px.colors.sequential.Tealgrn)
X, Y, tx, ty = [], [], [], []
for d in range(4):
    for k in range(2**d):
        x = (k+.5)/2**d; tx.append(x); ty.append(-d)
        if d: X += [x, (k//2+.5)/2**(d-1), None]; Y += [-d, 1-d, None]
F["tree"] = go.Figure([go.Scatter(x=X, y=Y, mode="lines", line_color="#aab"), go.Scatter(x=tx, y=ty, mode="markers", marker_size=16)])
F["violin"] = px.violin(tips, x="day", y="total_bill", color="sex", box=True)
z = rng.multivariate_normal([0, 0], [[1, .5], [.5, 1]], 1500).T; F["hist2dcontour"] = go.Figure(go.Histogram2dContour(x=z[0], y=z[1], colorscale="Viridis"))
F["trend"] = px.scatter(tips, x="total_bill", y="tip", color="sex", trendline="lowess"); F["marginal"] = px.scatter(iris, x="sepal_width", y="sepal_length", color="species", marginal_y="violin", marginal_x="box")
F["strip"] = px.strip(tips, x="total_bill", y="time", color="sex")
t = np.linspace(0, 10, 60); F["errorband"] = go.Figure([q for k, c in enumerate(["99,110,250", "239,85,59"]) for q in (go.Scatter(x=np.r_[t, t[::-1]], y=np.r_[np.sin(t+k)+.35, (np.sin(t+k)-.35)[::-1]], fill="toself", fillcolor=f"rgba({c},.2)", line_width=0), go.Scatter(x=t, y=np.sin(t+k), line_color=f"rgb({c})"))])
F["dendrogram"] = ff.create_dendrogram(rng.random((14, 8))); a = np.round(rng.random((6, 6)), 1); F["heatmap"] = px.imshow(a, text_auto=True, color_continuous_scale="Purples")
F["ternary"] = px.scatter_ternary(px.data.election(), a="Joly", b="Coderre", c="Bergeron", color="winner", size="total", size_max=14)
F["parcoords"] = px.parallel_coordinates(iris, color="species_id", dimensions=["sepal_width", "sepal_length", "petal_width", "petal_length"], color_continuous_scale=px.colors.diverging.Tealrose)
gx, gy = np.meshgrid(np.linspace(-2, 2, 11), np.linspace(-2, 2, 11)); F["quiver"] = ff.create_quiver(gx, gy, -gy, gx, scale=.16)
s = np.linspace(-3, 3, 60); sx, sy = np.meshgrid(s, s); F["stream"] = ff.create_streamline(s, s, -1-sx**2+sy, 1+sx-sy**2, arrow_scale=.12)
import networkx as nx; G = nx.random_geometric_graph(70, .19, seed=3); pos = nx.get_node_attributes(G, "pos"); ex = [v for e in G.edges for v in (pos[e[0]][0], pos[e[1]][0], None)]; ey = [v for e in G.edges for v in (pos[e[0]][1], pos[e[1]][1], None)]
F["network"] = go.Figure([go.Scatter(x=ex, y=ey, mode="lines", line=dict(color="#999", width=1)), go.Scatter(x=[p[0] for p in pos.values()], y=[p[1] for p in pos.values()], mode="markers", marker=dict(size=11, color=[d for _, d in G.degree], colorscale="YlGnBu", line_width=1))])
ca, cb = np.meshgrid(np.arange(4, 13, 1.), np.arange(1, 7, 1.)); carpet = dict(a=ca.ravel(), b=cb.ravel(), y=(ca*1.2+cb**1.5).ravel(), x=(ca+.35*cb**1.4).ravel(), aaxis_showticklabels="none", baxis_showticklabels="none")
F["carpet"] = go.Figure(go.Carpet(**carpet)); F["contourcarpet"] = go.Figure([go.Contourcarpet(a=ca.ravel(), b=cb.ravel(), z=(np.sin(ca/2)+cb/3).ravel(), carpet="c", showscale=False), go.Carpet(carpet="c", **carpet)]); F["scattercarpet"] = go.Figure([go.Carpet(carpet="c", **carpet), go.Scattercarpet(a=[4.5, 6, 8, 11], b=[1.5, 2.5, 4.2, 5.6], carpet="c", line=dict(shape="spline", width=4), marker_size=12)])
from sklearn.datasets import make_moons, load_iris; from sklearn.neighbors import KNeighborsClassifier; from sklearn.linear_model import LogisticRegression; from sklearn.metrics import roc_curve; from sklearn.decomposition import PCA
F["ml_regression"] = px.scatter(iris, x="petal_length", y="petal_width", color="species", trendline="ols", trendline_scope="overall", marginal_x="histogram", marginal_y="histogram")
MX, My = make_moons(160, noise=.25, random_state=0); knn = KNeighborsClassifier(15).fit(MX, My); u = np.linspace(-1.8, 2.8, 90); v = np.linspace(-1.5, 2, 90); U, V = np.meshgrid(u, v)
F["knn"] = go.Figure([go.Contour(x=u, y=v, z=knn.predict_proba(np.c_[U.ravel(), V.ravel()])[:, 1].reshape(U.shape), colorscale="RdBu", opacity=.75, showscale=False), go.Scatter(x=MX[:, 0], y=MX[:, 1], mode="markers", marker=dict(color=My, colorscale="RdBu", size=9, line_width=1.5))])
noisy = np.c_[MX, rng.normal(size=(160, 2))]; roc = go.Figure([go.Scatter(x=[0, 1], y=[0, 1], mode="lines", line=dict(dash="dash", color="#888"))])
for cols in ([0], [0, 1], [2, 1]): p_, q_, _ = roc_curve(My, LogisticRegression().fit(noisy[:, cols], My).predict_proba(noisy[:, cols])[:, 1]); roc.add_scatter(x=p_, y=q_, mode="lines", line_shape="hv", line_width=3)
F["roc"] = roc; I = load_iris(); pc = PCA(2).fit(I.data); T = pc.transform(I.data); F["pca"] = px.scatter(x=T[:, 0], y=T[:, 1], color=I.target_names[I.target])
for k, w in zip(I.feature_names, pc.components_.T*2.4): F["pca"].add_shape(type="line", x0=0, y0=0, x1=w[0], y1=w[1], line_width=2)
for n, f in F.items():
    f.update_layout(showlegend=False, coloraxis_showscale=False, margin=dict(l=8, r=8, t=8, b=8), title=None, width=480, height=400, autosize=False, font_size=13)
    f.update_xaxes(title=None); f.update_yaxes(title=None); f.for_each_annotation(lambda q: q.update(text="") if n == "facet" else None)
    f.write_html(OUT / f"{n}.html", include_plotlyjs="plotly.min.js", config={"displayModeBar": False})
import plotly.offline as po; (OUT / "plotly.min.js").write_text(po.get_plotlyjs())

# ---------- Bokeh ----------
from bokeh.plotting import figure; from bokeh.resources import INLINE; from bokeh.embed import file_html; from bokeh.palettes import Viridis256, Category10, RdYlBu11; from bokeh.transform import linear_cmap; from bokeh.util.hex import hexbin
from scipy.integrate import odeint; B = {}; new = lambda **k: figure(width=480, height=400, toolbar_location=None, **k)
p = new(); p.grid.visible = False; h = hexbin(rng.standard_normal(6000), rng.standard_normal(6000), .22); p.hex_tile(q="q", r="r", size=.22, line_color=None, source=h, fill_color=linear_cmap("counts", Viridis256, 0, max(h.counts))); p.background_fill_color = "#440154"; B["bk_hexbin"] = p
sol = odeint(lambda s, t: (10*(s[1]-s[0]), s[0]*(28-s[2])-s[1], s[0]*s[1]-8/3*s[2]), (-10, -7, 35), np.arange(0, 60, .006)); p = new(); p.multi_line(np.array_split(sol[:, 0], 7), np.array_split(sol[:, 2], 7), color=["#c6dbef", "#9ecae1", "#6baed6", "#4292c6", "#2171b5", "#08519c", "#08306b"], line_alpha=.8, line_width=1.2); B["bk_lorenz"] = p
N = 3000; x, y = rng.random(N)*100, rng.random(N)*100; p = new(); p.circle(x, y, radius=rng.random(N)*1.5, fill_color=[f"#{int(50+2*a):02x}{int(30+2*c):02x}96" for a, c in zip(x, y)], fill_alpha=.6, line_color=None); B["bk_scatter"] = p
p = new(x_range=["2015", "2016", "2017"]); [p.vbar(x=pd.Series(range(3))+.25+.25*k, top=v, width=.2, color=c) for k, (v, c) in enumerate([([2, 1, 4], "#c9d9d3"), ([5, 3, 4], "#718dbf"), ([3, 2, 4], "#e84d60")])]; p.y_range.start = 0; B["bk_bars"] = p
q = np.linspace(0, 10, 300); xx, yy = np.meshgrid(q, q); p = new(x_range=(0, 10), y_range=(0, 10)); p.image(image=[np.sin(xx)*np.cos(yy)], x=0, y=0, dw=10, dh=10, palette="Spectral11"); B["bk_image"] = p
r = rng.normal(size=1500); hh, ed = np.histogram(r, 40, density=True); e = np.linspace(-3.5, 3.5, 200); p = new(); p.quad(top=hh, bottom=0, left=ed[:-1], right=ed[1:], fill_color="skyblue", line_color="white"); p.line(e, np.exp(-e**2/2)/np.sqrt(2*np.pi), line_width=3, line_color="navy"); B["bk_hist"] = p
for n, f in B.items(): (OUT / f"{n}.html").write_text(file_html(f, INLINE, n))
