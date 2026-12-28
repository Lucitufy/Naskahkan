import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { exportBackup } from '../../db/backup/exportBackup';
import type { Backup } from '../../db/backup/format';
import { MAX_FILE } from '../../db/backup/format';
import { restoreBackup } from '../../db/backup/restoreBackup';
import { parseBackup } from '../../db/backup/validateBackup';
import { db } from '../../db/database';
import styles from './BackupPage.module.css';

const LAST = 'naskahkan.lastBackup';
const when = (t: number) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

async function download(projectId?: string) {
  const data = await exportBackup(projectId);
  const url = URL.createObjectURL(new Blob([data as Uint8Array<ArrayBuffer>], { type: 'application/zip' }));
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const a = document.createElement('a');
  a.href = url;
  a.download = `naskahkan-backup-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  if (!projectId) localStorage.setItem(LAST, String(Date.now()));
}

export function BackupPage() {
  const projects = useLiveQuery(() => db.projects.toArray()) ?? [];
  const [scope, setScope] = useState('');
  const [backup, setBackup] = useState<Backup>();
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [overwrite, setOverwrite] = useState(new Set<string>());
  const [word, setWord] = useState('');
  const [safety, setSafety] = useState({ downloaded: false, saved: false });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [usage, setUsage] = useState('');

  useEffect(() => {
    navigator.storage?.estimate().then((e) => setUsage(`${((e.usage ?? 0) / 1048576).toFixed(1)} MB terpakai`));
  }, [projects.length, message]);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try { await task(); } catch (e) { setMessage((e as Error).message); }
    setBusy(false);
  }

  const reset = () => { setOverwrite(new Set()); setWord(''); setSafety({ downloaded: false, saved: false }); };

  const open = (file: File) => run(async () => {
    setBackup(undefined);
    reset();
    if (file.size > MAX_FILE) throw new Error('Backup ditolak: file lebih dari 500 MB');
    const parsed = await parseBackup(new Uint8Array(await file.arrayBuffer()));
    const estimate = await navigator.storage?.estimate();
    const needed = parsed.assets.reduce((sum, a) => sum + a.bytes, 0);
    if (estimate?.quota && needed > estimate.quota - (estimate.usage ?? 0)) throw new Error('Ruang penyimpanan browser tidak cukup');
    setBackup(parsed);
  });

  const destructive = projects.length > 0 && (mode === 'replace' || overwrite.size > 0);
  const ready = (mode === 'merge' || word === 'GANTI') && (!destructive || safety.saved);

  const restore = () => run(async () => {
    await navigator.locks.request('naskahkan-restore', { ifAvailable: true }, async (lock) => {
      if (!lock) throw new Error('Restore sedang berjalan di tab lain');
      const r = await restoreBackup(backup!, mode, overwrite);
      setMessage(`Restore berhasil: ${r.restored} project dipulihkan, ${r.skipped} dilewati.`);
      setBackup(undefined);
    });
  });

  const last = Number(localStorage.getItem(LAST));

  return (
    <div className={styles.page}>
      <h1>Backup</h1>
      <p>Backup lengkap terakhir diunduh: {last ? when(last) : 'belum pernah'}. {usage}</p>
      <section>
        <h2>Unduh backup</h2>
        <label>Isi backup
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="">Semua project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
        <button className="primary" disabled={busy || !projects.length} onClick={() => run(() => download(scope || undefined))}>Unduh backup</button>
      </section>
      <section>
        <h2>Pulihkan dari backup</h2>
        <label>File backup (.zip)
          <input type="file" accept=".zip" disabled={busy}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void open(f); }} />
        </label>
        {backup && <>
          <p>Dibuat {when(backup.createdAt)}, berisi {backup.projects.length} project.</p>
          <label>Cara pemulihan
            <select value={mode} onChange={(e) => { setMode(e.target.value as 'merge' | 'replace'); reset(); }}>
              <option value="merge">Gabungkan</option>
              <option value="replace">Ganti semua data</option>
            </select>
          </label>
          <ul>
            {backup.projects.map((p) => {
              const local = projects.find((x) => x.id === p.id);
              return (
                <li key={p.id}>
                  <strong>{p.title}</strong>
                  {mode === 'merge' && (!local ? <span>Baru, akan ditambahkan</span> : <>
                    <span>Sekarang: {when(local.updatedAt)}. Backup: {when(p.updatedAt)}.</span>
                    {p.updatedAt < local.updatedAt && <span className={styles.warn}>Backup lebih lama.</span>}
                    <select aria-label={`Tindakan untuk ${p.title}`} value={overwrite.has(p.id) ? 'o' : 's'}
                      onChange={(e) => {
                        const next = new Set(overwrite);
                        if (e.target.value === 'o') next.add(p.id); else next.delete(p.id);
                        setOverwrite(next);
                      }}>
                      <option value="s">Lewati</option>
                      <option value="o">Timpa</option>
                    </select>
                  </>)}
                </li>
              );
            })}
          </ul>
          {mode === 'replace' && <label>Semua data sekarang akan dihapus. Ketik GANTI<input value={word} onChange={(e) => setWord(e.target.value)} /></label>}
          {destructive && <>
            <button onClick={() => run(async () => { await download(); setSafety({ downloaded: true, saved: false }); })}>Unduh backup pengaman</button>
            <label className={styles.check}>
              <input type="checkbox" disabled={!safety.downloaded} checked={safety.saved}
                onChange={(e) => setSafety({ downloaded: true, saved: e.target.checked })} />
              File pengaman sudah tersimpan
            </label>
          </>}
          <button className="primary" disabled={busy || !ready} onClick={restore}>Pulihkan</button>
        </>}
      </section>
      <p role="status">{busy ? 'Memproses…' : message}</p>
    </div>
  );
}
