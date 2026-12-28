import { z } from 'zod';
import { projectInputSchema, type Project } from '../../domain/project';
import type { Asset } from '../database';

export const FORMAT_VERSION = 1;
export const MAX_FILE = 500 * 1024 * 1024;
const id = z.string().regex(/^[\w-]+$/);
const time = z.number().nullable();

export const projectSchema = projectInputSchema.extend({
  id, posterAssetId: id.nullable(), archivedAt: time, lastOpenedAt: time, createdAt: z.number(), updatedAt: z.number(),
});
export const assetSchema = z.object({
  id, projectId: id, mime: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  width: z.number(), height: z.number(), bytes: z.number(),
});
export const manifestSchema = z.object({
  app: z.literal('naskahkan'), formatVersion: z.literal(FORMAT_VERSION), schemaVersion: z.number(), createdAt: z.number(),
  files: z.array(z.object({ path: z.string(), size: z.number(), sha256: z.string() })),
});

export interface Backup { createdAt: number; projects: Project[]; assets: Asset[] }

export async function sha256(data: Uint8Array) {
  const hash = await crypto.subtle.digest('SHA-256', data as Uint8Array<ArrayBuffer>);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}
