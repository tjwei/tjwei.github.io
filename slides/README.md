# 課程投影片

每份投影片是一個資料夾裡的 `index.html`，沒有建置步驟，改檔案、commit、push 就會更新。

## 中文版與英文版

兩種語言是同一個資料夾裡的兩份檔案，頁數和順序相同，圖片共用：

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 原本的語言，網址不變 |
| `zh.html` 或 `en.html` | 另一種語言 |
| `demos.js`、`demos.zh.js` 或 `demos.en.js` | 動畫，只有畫面上的文字不同 |

* **修改時兩份都要改**：加一頁、刪一頁、換圖、改數字，都要在兩份檔案的同一個位置做，頁碼才對得起來。動畫的程式有改，也要改兩份。
* `<head>` 裡的 `<link rel="alternate" hreflang="…" href="…">` 指向另一種語言，控制列上的「English／中文」會帶到同一頁。
* `<link rel="up">` 指向同一種語言的目錄：中文是 `../`，英文是 `../en.html`。投影片之間的連結也指向同一種語言。
* 中文版保留常用的英文術語，寫法照現有的投影片。引用的原文保留，需要時附上翻譯。
* 入口頁和各層目錄的 `index.html` 是中文，`en.html` 是英文。網站根目錄的 `lang.js` 依瀏覽器的語言設定選擇，按過「English／中文」之後就記住那次的選擇。

## 目錄的縮圖

`thumbs/<課程>__<投影片>.<zh|en>.webp`，640×360。挑最能看出主題的那張圖，裁到圖本身，不用封面頁；沒有合適的就另外畫一張。換圖時用同樣的檔名取代。

## 修改

* **在瀏覽器改字**：開啟投影片按 `E`，直接點文字修改，再按「下載 HTML」，用下載的檔案取代原本的檔案（`index.html`、`zh.html` 或 `en.html`）。
* **改原始碼**：一頁是一個 `<section class="slide">`，移動、複製、刪除整個 section 就是調整頁面。頁碼與頁尾會自動產生。
* 公式寫成 `\( ... \)` 或 `\[ ... \]`（KaTeX），程式碼寫成 `<pre><code class="language-python">`。
* 加上 `data-step="1"`、`data-step="2"` 的元素會逐步出現。

## 操作

`→` `←` `Space` 換頁、`O` 總覽、`F` 全螢幕、`E` 編輯、`P` 列印或存 PDF；網址加 `#12` 直接到第 12 頁。

## 版型

畫布是 1920×1080，會自動縮放。樣式都在 `assets/deck.css`，改一次全部投影片一起變。

```html
<section class="slide">
  <p class="eyebrow">單元名稱</p>
  <h2>標題</h2>
  <div class="body">            <!-- 內容垂直置中；加 fill 用滿高度，加 top 靠上 -->
    <div class="cols" style="--n:3">
      <div class="card green"><h4>小標</h4><p>內容</p></div>
      <div class="card blue">…</div>
      <div class="card amber">…</div>
    </div>
    <div class="callout">重點句，<em>關鍵詞</em></div>
    <figure style="--h:600px"><img src="img/x.svg" alt=""><figcaption>圖說與出處</figcaption></figure>
  </div>
</section>
```

| 類別 | 用途 |
| --- | --- |
| `slide cover`、`slide section` | 封面、章節頁 |
| `cols`（`--n` 欄數，`mid` 垂直置中）、`stack`、`row` | 排版 |
| `card`、`callout`、`statement`、`num`、`tag` | 區塊，可加 `green` `blue` `amber` `rose` `violet` |
| `big`、`small`、`muted`、`src` | 文字大小、次要文字、出處 |
| `art` | 封面或章節頁右側的插圖，`<svg class="art" viewBox="…">` |

## 動畫

換頁時內容會輕輕浮現。列印、總覽和系統設定「減少動態效果」時，一律直接顯示完成的畫面。

| 類別 | 效果 |
| --- | --- |
| `data-step="1"` … | 按 `→` 逐步出現，用在推導、流程圖、先問再答 |
| `<div class="swap">` 裡放幾張圖，第二張起加 `data-step` | 同一個位置按 `→` 換圖來比較，按 `←` 換回去；總覽和列印時並排全部顯示。左邊要固定一張對照圖時，外面包一層 `class="cmp"` |
| `a-stagger` | 子元素依序出現 |
| `a-up`、`a-fade`、`a-pop` | 由下浮現、淡入、彈出 |
| `a-draw`（元素要有 `pathLength="1"`） | SVG 線條自己畫出來 |
| `a-grow`、`a-rise` | 橫條由左、直條由下長出來 |
| `a-flow`、`a-bob` | 虛線流動、輕輕上下浮動 |

`style="--d:.4s"` 設定延遲。會計算的動畫（取樣、梯度下降、訊號流動）寫在投影片資料夾的 `demos.js`：

```html
<canvas data-demo="walk" width="1000" height="600"></canvas>
…
<script src="../../assets/deck.js"></script>
<script src="../../assets/anim.js"></script>
<script src="demos.js"></script>
```

```js
demo('walk', ({ ctx, W, H, P }) => ({ dur: 5, draw(t) { /* 畫出第 t 秒的畫面，P 是配色 */ } }));
```

動畫在該頁開啟時播放，點一下重播。用法寫在 `assets/anim.js` 開頭。
