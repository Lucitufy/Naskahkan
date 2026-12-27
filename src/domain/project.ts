import { z } from 'zod';

export const FORMATS = ['Film pendek', 'Film panjang', 'Web series', 'Iklan', 'Dokumenter', 'Lainnya'] as const;
export const STATUSES = ['Development', 'Pre-production', 'Production', 'Selesai'] as const;

export const projectInputSchema = z.object({
  title: z.string().trim().min(1, 'Judul wajib diisi').max(120, 'Judul maksimal 120 karakter'),
  logline: z.string().trim().max(300, 'Logline maksimal 300 karakter'),
  synopsis: z.string().trim().max(5000, 'Synopsis maksimal 5.000 karakter'),
  genre: z.string().trim(),
  targetMinutes: z.number().int('Durasi harus bilangan bulat').min(1, 'Durasi minimal 1 menit')
    .max(600, 'Durasi maksimal 600 menit').nullable(),
  format: z.enum(FORMATS),
  status: z.enum(STATUSES),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export interface Project extends ProjectInput {
  id: string;
  posterAssetId: string | null;
  archivedAt: number | null;
  lastOpenedAt: number | null;
  createdAt: number;
  updatedAt: number;
}
