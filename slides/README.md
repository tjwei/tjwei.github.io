# 課程投影片

每份投影片是一個資料夾裡的 `index.html`，沒有建置步驟，改檔案、commit、push 就會更新。

## 修改

* **在瀏覽器改字**：開啟投影片按 `E`，直接點文字修改，再按「下載 HTML」，用下載的檔案取代原本的 `index.html`。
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
