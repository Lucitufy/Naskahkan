import { beforeEach, expect, test, vi } from 'vitest';
import { db } from '../src/db/database';
import * as repo from '../src/db/projectRepository';
import type { ProjectInput } from '../src/domain/project';

const input: ProjectInput = {
  title: 'Senja', logline: '', synopsis: '', genre: 'Drama', targetMinutes: 12,
  format: 'Film pendek', status: 'Development',
};
const poster = () => ({ blob: new Blob(['asli']), thumbnail: new Blob(['kecil']), mime: 'image/png', width: 2, height: 3 });

beforeEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
  await db.open();
});

test('project dan poster bertahan setelah database dibuka ulang', async () => {
  const id = await repo.createProject(input, poster());
  db.close();
  await db.open();
  const project = await repo.getProject(id);
  expect(project?.title).toBe('Senja');
  const asset = await db.assets.get(project!.posterAssetId!);
  expect(await asset!.blob.text()).toBe('asli');
});

test('input tidak valid ditolak dan tidak tersimpan', async () => {
  await expect(repo.createProject({ ...input, title: '   ' })).rejects.toThrow('Judul wajib diisi');
  await expect(repo.createProject({ ...input, targetMinutes: 601 })).rejects.toThrow();
  expect(await db.projects.count()).toBe(0);
});

test('ganti dan hapus poster tidak meninggalkan asset yatim', async () => {
  const id = await repo.createProject(input, poster());
  await repo.updateProject(id, input, poster());
  expect(await db.assets.count()).toBe(1);
  await repo.updateProject(id, input);
  expect(await db.assets.count()).toBe(1);
  await repo.updateProject(id, input, null);
  expect(await db.assets.count()).toBe(0);
});

test('arsip, pulihkan, dan markOpened', async () => {
  const id = await repo.createProject(input);
  const { updatedAt } = (await repo.getProject(id))!;
  await repo.markOpened(id);
  expect((await repo.getProject(id))!.updatedAt).toBe(updatedAt);
  await repo.archiveProject(id);
  expect(await repo.listProjects()).toHaveLength(0);
  expect(await repo.listProjects({ archived: true })).toHaveLength(1);
  await repo.restoreProject(id);
  expect(await repo.listProjects()).toHaveLength(1);
});

test('hapus permanen hanya dari arsip, dengan judul tepat, tanpa menyentuh project lain', async () => {
  const id = await repo.createProject(input, poster());
  await repo.createProject(input, poster());
  await expect(repo.deleteProject(id, 'Senja')).rejects.toThrow('Arsipkan');
  await repo.archiveProject(id);
  await expect(repo.deleteProject(id, 'senja')).rejects.toThrow('tidak sama');
  await repo.deleteProject(id, 'Senja');
  expect(await db.projects.count()).toBe(1);
  expect(await db.assets.count()).toBe(1);
});

test('kegagalan di tengah hapus membatalkan seluruh transaksi', async () => {
  const id = await repo.createProject(input, poster());
  await repo.archiveProject(id);
  vi.spyOn(db.projects, 'delete').mockImplementation(() => { throw new Error('gagal'); });
  await expect(repo.deleteProject(id, 'Senja')).rejects.toThrow('gagal');
  expect(await db.assets.count()).toBe(1);
});
