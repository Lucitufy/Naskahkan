import type { NewAsset } from '../../db/assetRepository';

async function scale(source: ImageBitmap, max: number) {
  const ratio = Math.min(1, max / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * ratio));
  canvas.height = Math.max(1, Math.round(source.height * ratio));
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.88));
  if (!blob) throw new Error('Gambar gagal diproses');
  return { blob, width: canvas.width, height: canvas.height };
}

export async function prepareImage(file: File): Promise<NewAsset> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Poster harus JPEG, PNG, atau WebP');
  if (file.size > 10 * 1024 * 1024) throw new Error('Poster maksimal 10 MB');
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('File gambar tidak bisa dibaca'); });
  const full = await scale(bitmap, 2560);
  const thumb = await scale(bitmap, 480);
  bitmap.close();
  return { blob: full.blob, thumbnail: thumb.blob, mime: full.blob.type, width: full.width, height: full.height };
}
