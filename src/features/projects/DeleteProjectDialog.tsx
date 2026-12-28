import { useEffect, useRef, useState } from 'react';
import styles from './ProjectPages.module.css';

export function DeleteProjectDialog({ title, onConfirm, onClose }:
  { title: string; onConfirm: (typed: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState('');
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} aria-labelledby="delete-title">
      <h2 id="delete-title">Hapus permanen?</h2>
      <p>Project dan posternya tidak bisa dipulihkan. Ketik <strong>{title}</strong> untuk melanjutkan.</p>
      <input aria-label="Judul project" value={typed} onChange={(e) => setTyped(e.target.value)} />
      <div className={styles.actions}>
        <button className="danger" disabled={typed !== title} onClick={() => onConfirm(typed)}>Hapus permanen</button>
        <button onClick={() => ref.current?.close()}>Batal</button>
      </div>
    </dialog>
  );
}
