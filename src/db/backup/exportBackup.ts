import { strToU8, zipSync } from 'fflate';
import { db } from '../database';
import { FORMAT_VERSION, sha256 } from './format';

export async function exportBackup(projectId?: string): Promise<Uint8Array> {
  // Satu transaksi baca supaya project dan asset berasal dari keadaan yang sama.
  const { projects, assets } = await db.transaction('r', db.projects, db.assets, async () => ({
    projects: (await db.projects.toArray()).filter((p) => !projectId || p.id === projectId),
    assets: (await db.assets.toArray()).filter((a) => !projectId || a.projectId === projectId),
  }));
  const files: Record<string, Uint8Array> = {
    'data/projects.json': strToU8(JSON.stringify(projects)),
    'data/assets.json': strToU8(JSON.stringify(assets.map(({ blob: _b, thumbnail: _t, ...meta }) => meta))),
  };
  for (const asset of assets) {
    files[`assets/${asset.id}`] = new Uint8Array(await asset.blob.arrayBuffer());
    files[`assets/${asset.id}.thumb`] = new Uint8Array(await asset.thumbnail.arrayBuffer());
  }
  const list = [];
  for (const [path, data] of Object.entries(files)) list.push({ path, size: data.length, sha256: await sha256(data) });
  const manifest = { app: 'naskahkan', formatVersion: FORMAT_VERSION, schemaVersion: db.verno, createdAt: Date.now(), files: list };
  return zipSync({ 'manifest.json': strToU8(JSON.stringify(manifest)), ...files }, { level: 0 });
}
