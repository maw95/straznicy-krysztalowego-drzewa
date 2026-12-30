// What the player sees when a screen fails: words and a way out instead of a blank page. A part of the game fetched on demand (the manual, the novel, the
// Chronicle) also fails when a new version was published while the page stood open: its file is gone from the server, and a reload fetches the new game.

import { Component, type ReactNode } from 'react';

const missingFile = (e: Error) => /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload/i.test(e.message);

/** `onClose`: a window over the game (closing it goes back to the game); without it the whole screen has failed. */
export class ErrorBoundary extends Component<{ children: ReactNode; onClose?: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const { onClose } = this.props;
    const old = missingFile(error);
    return (
      <div role="alert" data-error-screen className="plate parch" style={{ margin: onClose ? 0 : 'calc(12 * var(--vh)) auto', width: 'min(560px, calc(92 * var(--vw)))', maxHeight: 'calc(80 * var(--vh))', overflow: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17 }}>
        <b style={{ fontSize: 22 }}>{old ? 'Jest nowa wersja gry' : 'Coś poszło nie tak'}</b>
        <span>{old ? 'Tej części gry nie udało się pobrać: wyszła nowa wersja albo nie ma połączenia z internetem.' : 'Ten ekran przestał działać przez błąd w grze.'} Trwająca partia jest zapisana: po odświeżeniu wróć do niej przez „Wczytaj grę”.</span>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn prim" style={{ padding: '8px 22px', fontSize: 18 }} onClick={() => window.location.reload()}>Odśwież grę</button>
          {onClose && <button className="btn plate parch" style={{ padding: '8px 22px', fontSize: 18 }} onClick={onClose}>Zamknij</button>}
        </div>
        {!old && <details><summary>Szczegóły błędu</summary><pre style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{error.message}{'\n'}{error.stack}</pre></details>}
      </div>
    );
  }
}
