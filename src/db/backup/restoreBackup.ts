import { db } from '../database';
import type { Backup } from './format';

const channel = typeof window === 'undefined' ? null : new BroadcastChannel('naskahkan');
if (channel) channel.onmessage = () => location.reload();

/** Semua persiapan sudah selesai di parseBackup; di dalam transaksi hanya operasi database. */
export async function restoreBackup(backup: Backup, mode: 'merge' | 'replace', overwrite = new Set<string>()) {
  const result = await db.transaction('rw', db.projects, db.assets, async () => {
    if (mode === 'replace') { await db.projects.clear(); await db.assets.clear(); }
    const existing = new Set(await db.projects.toCollection().primaryKeys());
    const chosen = backup.projects.filter((p) => !existing.has(p.id) || overwrite.has(p.id));
    const ids = chosen.map((p) => p.id);
    await db.assets.where('projectId').anyOf(ids).delete();
    await db.projects.bulkPut(chosen);
    await db.assets.bulkAdd(backup.assets.filter((a) => ids.includes(a.projectId)));
    return { restored: chosen.length, skipped: backup.projects.length - chosen.length };
  });
  channel?.postMessage('restored');
  return result;
}
