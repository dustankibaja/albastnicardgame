import type { ReactNode } from "react";

/** Shared frame for standalone pages outside the scroll experience. */
export function GameFrame({ children }: { children: ReactNode }) {
  return (
    <main className="game-frame">
      <a href="/" className="game-brand">
        <img src="/two-ways/assets/brandMark.webp" width="56" height="56" alt="" />
        Albastini
      </a>
      <div className="game-inner">
        <div className="game-art" aria-hidden="true">
          <img src="/two-ways/assets/cardBlack.webp" alt="" />
          <img src="/two-ways/assets/cardRed.webp" alt="" />
          <img src="/two-ways/assets/cardBlue.webp" alt="" />
        </div>
        {children}
      </div>
    </main>
  );
}

export function Recovery({ retry }: { retry?: () => void }) {
  return (
    <GameFrame>
      <div className="game-message">
        <p className="game-label">{retry ? "Page unavailable" : "404 · Page not found"}</p>
        <h1>{retry ? "One more hand?" : "Lost in the shuffle?"}</h1>
        <p>{retry ? "We couldn’t load this page. Give it another try." : "This page has moved or no longer exists."}</p>
        <div className="game-actions">
          {retry && <button type="button" onClick={retry}>Try again</button>}
          <a href="/">Back to home</a>
          {!retry && <a href="/shop">Visit the shop</a>}
        </div>
      </div>
    </GameFrame>
  );
}
