export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Page unavailable — Albastini</title>
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#093ee8">
  <link rel="stylesheet" href="/two-ways/support.css">
</head>
<body style="margin:0">
  <main class="game-frame">
    <a class="game-brand" href="/"><img src="/two-ways/assets/brandMark.webp" width="56" height="56" alt="">Albastini</a>
    <div class="game-inner">
      <div class="game-art" aria-hidden="true">
        <img src="/two-ways/assets/cardBlack.webp" alt="">
        <img src="/two-ways/assets/cardRed.webp" alt="">
        <img src="/two-ways/assets/cardBlue.webp" alt="">
      </div>
      <div class="game-message">
        <p class="game-label">Page unavailable</p>
        <h1>One more hand?</h1>
        <p>We couldn’t load this page. Give it another try.</p>
        <div class="game-actions"><button onclick="location.reload()">Try again</button><a href="/">Back to home</a></div>
      </div>
    </div>
  </main>
</body>
</html>`;
}
