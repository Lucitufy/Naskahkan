import { strFromU8, unzipSync } from 'fflate';
import { z } from 'zod';
import { assetSchema, FORMAT_VERSION, manifestSchema, MAX_FILE, projectSchema, sha256, type Backup } from './format';

function fail(reason: string): never { throw new Error(`Backup ditolak: ${reason}`); }

const KNOWN = /^(manifest\.json|data\/(projects|assets)\.json|assets\/[\w-]+(\.thumb)?)$/;

function imageType(d: Uint8Array) {
  if (d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff) return 'image/jpeg';
  if (d[0] === 0x89 && d[1] === 0x50 && d[2] === 0x4e && d[3] === 0x47) return 'image/png';
  if (strFromU8(d.slice(0, 4)) === 'RIFF' && strFromU8(d.slice(8, 12)) === 'WEBP') return 'image/webp';
}

export async function parseBackup(bytes: Uint8Array): Promise<Backup> {
  if (bytes.length > MAX_FILE) fail('file lebih dari 500 MB');
  let count = 0, total = 0, files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, { filter: (f) => {
      total += f.originalSize;
      if (++count > 10000 || total > 2 * MAX_FILE || !KNOWN.test(f.name)) throw new Error('isi');
      return true;
    } });
  } catch { fail('bukan ZIP Naskahkan yang utuh'); }

  const json = (path: string): unknown => {
    try { return JSON.parse(strFromU8(files[path]!)); } catch { return fail(`${path} hilang atau rusak`); }
  };
  const raw = json('manifest.json') as { app?: unknown; formatVersion?: unknown } | null;
  if (raw?.app !== 'naskahkan') fail('bukan file backup Naskahkan');
  if (Number(raw.formatVersion) > FORMAT_VERSION) fail('dibuat oleh Naskahkan versi lebih baru');
  const manifest = manifestSchema.safeParse(raw);
  if (!manifest.success) fail('manifest tidak valid');

  if (manifest.data.files.length !== Object.keys(files).length - 1) fail('daftar file tidak cocok');
  for (const f of manifest.data.files) {
    const data = files[f.path];
    if (!data || data.length !== f.size || (await sha256(data)) !== f.sha256) fail(`checksum tidak cocok pada ${f.path}`);
  }

  const projects = z.array(projectSchema).safeParse(json('data/projects.json'));
  const metas = z.array(assetSchema).safeParse(json('data/assets.json'));
  if (!projects.success || !metas.success) fail('struktur data tidak valid');

  const owner = new Map(metas.data.map((a) => [a.id, a.projectId]));
  const ids = new Set(projects.data.map((p) => p.id));
  if (ids.size !== projects.data.length || owner.size !== metas.data.length) fail('ada ID ganda');
  if (metas.data.some((a) => !ids.has(a.projectId))) fail('ada gambar tanpa project');
  if (projects.data.some((p) => p.posterAssetId && owner.get(p.posterAssetId) !== p.id)) fail('poster tidak ditemukan');

  const image = (path: string) => {
    const data = files[path];
    const type = data && imageType(data);
    if (!type) fail(`${path} bukan gambar yang didukung`);
    return new Blob([data as Uint8Array<ArrayBuffer>], { type });
  };
  const assets = metas.data.map((a) => ({ ...a, blob: image(`assets/${a.id}`), thumbnail: image(`assets/${a.id}.thumb`) }));
  return { createdAt: manifest.data.createdAt, projects: projects.data, assets };
}
