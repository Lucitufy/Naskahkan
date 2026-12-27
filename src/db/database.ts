import Dexie, { type EntityTable } from 'dexie';
import type { Project } from '../domain/project';

export interface Asset {
  id: string;
  projectId: string;
  blob: Blob;
  thumbnail: Blob;
  mime: string;
  width: number;
  height: number;
  bytes: number;
}

export const db = new Dexie('naskahkan') as Dexie & {
  projects: EntityTable<Project, 'id'>;
  assets: EntityTable<Asset, 'id'>;
};

// Jangan ubah versi yang sudah dirilis. Perubahan skema = version(2) dan seterusnya.
db.version(1).stores({
  projects: 'id',
  assets: 'id, projectId',
});
