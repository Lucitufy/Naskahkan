import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { beforeEach, expect, test, vi } from 'vitest';
import { exportBackup } from '../src/db/backup/exportBackup';
import { restoreBackup } from '../src/db/backup/restoreBackup';
import { parseBackup } from '../src/db/backup/validateBackup';
import { db } from '../src/db/database';
import * as repo from '../src/db/projectRepository';

const input = { title: 'Senja', logline: '', synopsis: '', genre: '', targetMinutes: null,
  format: 'Film pendek', status: 'Development' } as const;
const png = () => new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1])], { type: 'image/png' });
const make = () => repo.createProject(input, { blob: png(), thumbnail: png(), mime: 'image/png', width: 1, height: 1 });

beforeEach(async () => { vi.restoreAllMocks(); await db.delete(); await db.open(); });

test('backup dipulihkan ke database kosong dengan data dan poster sama', async () => {
  await make();
  const before = await db.projects.toArray();
  const zip = await exportBackup();
  await db.delete(); await db.open();
  await restoreBackup(await parseBackup(zip), 'merge');
  expect(await db.projects.toArray()).toEqual(before);
  const [asset] = await db.assets.toArray();
  expect(asset!.blob.size).toBe(5);
});

test('file rusak, asing, lebih baru, atau diubah ditolak', async () => {
  await make();
  const zip = await exportBackup();
  await expect(parseBackup(strToU8('bukan zip'))).rejects.toThrow('ditolak');
  await expect(parseBackup(zip.slice(0, zip.length / 2))).rejects.toThrow('ditolak');
  const edit = (path: string, change: (s: string) => string) => {
    const files = unzipSync(zip);
    files[path] = strToU8(change(strFromU8(files[path]!)));
    return zipSync(files);
  };
  await expect(parseBackup(edit('manifest.json', (s) => s.replace('"formatVersion":1', '"formatVersion":99')))).rejects.toThrow('lebih baru');
  await expect(parseBackup(edit('data/projects.json', (s) => s.replace('Senja', 'Fajar')))).rejects.toThrow('checksum');
});

test('gabungkan melewati secara default, timpa bila dipilih', async () => {
  const id = await make();
  const backup = await parseBackup(await exportBackup());
  await repo.updateProject(id, { ...input, title: 'Baru' });
  await restoreBackup(backup, 'merge');
  expect((await repo.getProject(id))!.title).toBe('Baru');
  await restoreBackup(backup, 'merge', new Set([id]));
  expect((await repo.getProject(id))!.title).toBe('Senja');
  expect(await db.assets.count()).toBe(1);
});

test('ganti semua menghapus project yang tidak ada di backup', async () => {
  await make();
  const backup = await parseBackup(await exportBackup());
  await make();
  await restoreBackup(backup, 'replace');
  expect(await db.projects.count()).toBe(1);
  expect(await db.assets.count()).toBe(1);
});

test('restore gagal di tengah transaksi tidak mengubah data lama', async () => {
  await make();
  const backup = await parseBackup(await exportBackup());
  await make();
  vi.spyOn(db.assets, 'bulkAdd').mockImplementation(() => { throw new Error('kuota penuh'); });
  await expect(restoreBackup(backup, 'replace')).rejects.toThrow('kuota penuh');
  expect(await db.projects.count()).toBe(2);
  expect(await db.assets.count()).toBe(2);
});
