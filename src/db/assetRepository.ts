import { db, type Asset } from './database';

export type NewAsset = Pick<Asset, 'blob' | 'thumbnail' | 'mime' | 'width' | 'height'>;

export async function addAsset(projectId: string, data: NewAsset): Promise<string> {
  const id = crypto.randomUUID();
  await db.assets.add({ ...data, id, projectId, bytes: data.blob.size + data.thumbnail.size });
  return id;
}

export const getAsset = (id: string) => db.assets.get(id);
export const deleteAsset = (id: string) => db.assets.delete(id);
