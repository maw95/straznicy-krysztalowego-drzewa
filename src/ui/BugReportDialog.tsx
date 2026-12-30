// "Zgłoś błąd": the player describes what went wrong; the report is stored with the game
// (setup + actions), so the exact moment can be replayed later (scripts/report.ts). It goes to the
// development server's bug-reports/ when there is one, otherwise to the game server (make zgloszenia).

import { useState } from 'react';
import type { GameState } from '../engine/types';
import { Frame, Ribbon, GameButton } from './common';
import { sendReport, type BugReport, type SaveFile } from './saves';
import { submitReport } from '../online/api';

interface Props {
  game: GameState;
  /** The game so far, with earlier reports. */
  save: SaveFile;
  onSaved: (report: BugReport) => void;
  onClose: () => void;
  /** An online game: its moves are on the server, which adds them to the report. */
  roomCode?: string;
}

export function BugReportDialog({ game, save, onSaved, onClose, roomCode }: Props) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function submit() {
    const report: BugReport = {
      createdAt: new Date().toISOString(),
      // Online the browser keeps no moves: count them from the game itself.
      actionIndex: game.actionCount,
      round: game.round,
      screen: game.phase === 'battle' ? `battle:${game.battle?.stage}` : game.phase,
      text: text.trim(),
      recentLog: game.log.slice(-12).map((l) => `[${l.round}] ${l.text}`),
      viewport: `${window.innerWidth}×${window.innerHeight}`,
      userAgent: navigator.userAgent,
    };
    const full: SaveFile = { ...save, reports: [...(save.reports ?? []), report] };
    setBusy(true);
    onSaved(report);
    const file = await sendReport(full);
    const sent = !file && (await submitReport('bug', full, roomCode).then(() => true, () => false));
    if (file) {
      setDone(`Zapisano w projekcie: ${file}`);
    } else if (sent) {
      setDone('Zgłoszenie poszło prosto do twórcy gry.');
    } else {
      // No connection to the server: the report waits in this browser's tester journal ("Dla testerów").
      setDone('Zgłoszenie zapisało się w tej przeglądarce. Wyślesz je później: w menu głównym kliknij „Dla testerów” i „Wyślij do twórcy”.');
    }
    setBusy(false);
  }

  return (
    <div>
      <Frame paper style={{ width: 'min(600px, calc(94 * var(--vw)))' }} innerStyle={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 17 }}>
        <Ribbon>Zgłoś błąd</Ribbon>
        {done ? (
          <>
            <div>Dziękuję! {done}</div>
            <div style={{ fontSize: 15, color: 'var(--muted)' }}>Zgłoszenie zawiera całą partię aż do tej chwili, więc da się dokładnie odtworzyć, co było na ekranie.</div>
            <GameButton kind="main" data-enter autoFocus style={{ alignSelf: 'center' }} onClick={onClose}>Wróć do gry</GameButton>
          </>
        ) : (
          <>
            <div style={{ fontSize: 15, color: 'var(--muted)' }}>
              Opisz, co się stało i czego się spodziewałeś. Stan gry (runda {game.round}, akcja {save.actions.length}) zapisze się razem z opisem.
            </div>
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Opis błędu"
              placeholder="Np. kliknąłem pole obok wroga, a jednostka się nie ruszyła…"
              rows={6}
              style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: 17, padding: 10, borderRadius: 6, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <GameButton onClick={onClose}>Anuluj</GameButton>
              <GameButton kind="main" icon="zapis" disabled={!text.trim() || busy} onClick={submit}>Zapisz zgłoszenie</GameButton>
            </div>
          </>
        )}
      </Frame>
    </div>
  );
}
