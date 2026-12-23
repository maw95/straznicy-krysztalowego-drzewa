import { useState } from 'react';
import { changePassword, deleteAccount, signOutEverywhere } from '../online/api';
import { Frame, Modal, Ribbon } from './common';

const BUTTON = { padding: '6px 18px', fontSize: 17 };

/** One password field with its label. */
function Password({ label, value, onChange, fresh }: { label: string; value: string; onChange: (v: string) => void; fresh?: boolean }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 200px' }}>
      {label}
      <input type="password" value={value} autoComplete={fresh ? 'new-password' : 'current-password'} onChange={(e) => onChange(e.target.value)} style={{ fontSize: 17, padding: '5px 9px', minWidth: 0 }} />
    </label>
  );
}

/** "Moje konto": another password, logging out everywhere, deleting the account. `onGone`: this device is no longer logged in. */
export function AccountDialog({ open, nick, onClose, onGone }: { open: boolean; nick: string; onClose: () => void; onGone: () => void }) {
  const [password, setPassword] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [confirm, setConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const close = () => {
    for (const clear of [setPassword, setNext, setAgain, setConfirm]) clear('');
    setDeleting(false);
    setNote(null);
    onClose();
  };
  const run = async (work: () => Promise<void>, done: () => void) => {
    setBusy(true);
    setNote(null);
    try {
      await work();
      done();
    } catch (e) {
      setNote({ text: (e as Error).message, bad: true });
    } finally {
      setBusy(false);
    }
  };
  const change = (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== again) return setNote({ text: 'Nowe hasła różnią się od siebie.', bad: true });
    void run(() => changePassword(password, next), () => {
      for (const clear of [setPassword, setNext, setAgain]) clear('');
      setNote({ text: 'Hasło zmienione. Pozostałe urządzenia zostały wylogowane.', bad: false });
    });
  };
  return (
    <Modal open={open} onClose={close}>
      <div data-account style={{ width: 'min(620px, 94vw)' }}>
        <Frame innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17, maxHeight: '86dvh', overflowY: 'auto' }}>
          <Ribbon style={{ width: 'min(320px, 70vw)', alignSelf: 'center' }}>Moje konto</Ribbon>
          <div style={{ textAlign: 'center' }}>Nick: <b style={{ color: '#F3D27A' }}>{nick}</b></div>
          {note && <div role="alert" data-account-note style={{ textAlign: 'center', fontWeight: 700, color: note.bad ? '#F08A7A' : '#8FE3A0' }}>{note.text}</div>}
          <form onSubmit={change} className="well" style={{ padding: '10px 14px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'end' }}>
            <b style={{ flexBasis: '100%', color: '#F3D27A' }}>Zmiana hasła</b>
            <Password label="Obecne hasło" value={password} onChange={setPassword} />
            <Password label="Nowe hasło (co najmniej 8 znaków)" value={next} onChange={setNext} fresh />
            <Password label="Powtórz nowe hasło" value={again} onChange={setAgain} fresh />
            <button type="submit" className="btn prim" style={BUTTON} disabled={busy || !password || !next || !again}>Zmień hasło</button>
          </form>
          <div className="well" style={{ padding: '10px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 240px' }}><b style={{ color: '#F3D27A' }}>Wszystkie urządzenia</b><div style={{ fontSize: 15, color: 'var(--muted)' }}>Wylogowuje konto wszędzie, także tutaj.</div></div>
            <button className="btn plate parch" style={BUTTON} disabled={busy} onClick={() => void run(signOutEverywhere, onGone)}>Wyloguj wszędzie</button>
          </div>
          <div className="well" style={{ padding: '10px 14px', display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 240px' }}><b style={{ color: '#F08A7A' }}>Usunięcie konta</b><div style={{ fontSize: 15, color: 'var(--muted)' }}>Znikną zapisy online, punkty i miejsce w rankingu. Tego nie da się cofnąć.</div></div>
            {deleting ? (
              <>
                <Password label="Potwierdź hasłem" value={confirm} onChange={setConfirm} />
                <button className="btn plate parch" data-delete-account style={{ ...BUTTON, color: '#8A1A1A', fontWeight: 800 }} disabled={busy || !confirm} onClick={() => void run(() => deleteAccount(confirm), onGone)}>Usuń na zawsze</button>
              </>
            ) : (
              <button className="btn plate parch" style={BUTTON} disabled={busy} onClick={() => setDeleting(true)}>Usuń konto</button>
            )}
          </div>
          <button className="btn prim r" style={{ alignSelf: 'center', padding: '6px 30px', fontSize: 19 }} onClick={close}>Zamknij</button>
        </Frame>
      </div>
    </Modal>
  );
}
