import { projectInputSchema, type Project, type ProjectInput } from '../domain/project';
import { addAsset, deleteAsset, type NewAsset } from './assetRepository';
import { db } from './database';

async function requireProject(id: string): Promise<Project> {
  const project = await db.projects.get(id);
  if (!project) throw new Error('Project tidak ditemukan');
  return project;
}

export async function createProject(input: ProjectInput, poster?: NewAsset): Promise<string> {
  const data = projectInputSchema.parse(input);
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.transaction('rw', db.projects, db.assets, async () => {
    const posterAssetId = poster ? await addAsset(id, poster) : null;
    await db.projects.add({
      ...data, id, posterAssetId, archivedAt: null, lastOpenedAt: null, createdAt: now, updatedAt: now,
    });
  });
  return id;
}

/** poster: undefined = tetap, null = hapus, NewAsset = ganti */
export async function updateProject(id: string, input: ProjectInput, poster?: NewAsset | null) {
  const data = projectInputSchema.parse(input);
  await db.transaction('rw', db.projects, db.assets, async () => {
    const old = await requireProject(id);
    let { posterAssetId } = old;
    if (poster !== undefined) {
      if (posterAssetId) await deleteAsset(posterAssetId);
      posterAssetId = poster ? await addAsset(id, poster) : null;
    }
    await db.projects.put({ ...old, ...data, posterAssetId, updatedAt: Date.now() });
  });
}

export const getProject = (id: string) => db.projects.get(id);

export async function listProjects({ archived = false } = {}): Promise<Project[]> {
  const all = await db.projects.toArray();
  return all.filter((p) => (p.archivedAt !== null) === archived).sort((a, b) => b.updatedAt - a.updatedAt);
}

async function patch(id: string, changes: Partial<Project>) {
  if (!(await db.projects.update(id, changes))) throw new Error('Project tidak ditemukan');
}

export const archiveProject = (id: string) => patch(id, { archivedAt: Date.now(), updatedAt: Date.now() });
export const restoreProject = (id: string) => patch(id, { archivedAt: null, updatedAt: Date.now() });
export const markOpened = (id: string) => patch(id, { lastOpenedAt: Date.now() });

export async function deleteProject(id: string, typedTitle: string) {
  await db.transaction('rw', db.projects, db.assets, async () => {
    const project = await requireProject(id);
    if (project.archivedAt === null) throw new Error('Arsipkan project sebelum menghapus permanen');
    if (typedTitle !== project.title) throw new Error('Judul yang diketik tidak sama');
    await db.assets.where('projectId').equals(id).delete();
    await db.projects.delete(id);
  });
}
