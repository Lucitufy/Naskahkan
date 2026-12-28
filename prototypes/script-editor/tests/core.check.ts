import { expect, test, vi } from 'vitest';
import { createAutosave } from '../src/autosave';
import { composeHeading, parseHeading, suggestNames } from '../src/editor/nodes';
import { assignIds } from '../src/editor/sceneIds';

let n = 0;
const next = () => `baru${++n}`;

test('duplikat di atas aslinya tidak merebut ID', () => {
  n = 0;
  expect(assignIds([{ id: 'a', original: false }, { id: 'a', original: true }, { id: null, original: false }], next))
    .toEqual(['baru1', 'a', 'baru2']);
  expect(assignIds([{ id: 'a', original: false }], next)).toEqual(['a']); // pindah adegan
});

test('autosave tetap menyimpan saat mengetik terus, dan melaporkan kegagalan', async () => {
  vi.useFakeTimers();
  const save = vi.fn().mockResolvedValue(1);
  const status = vi.fn();
  const auto = createAutosave<number>(save, status);
  for (let i = 0; i < 12; i++) { auto.schedule(i); await vi.advanceTimersByTimeAsync(500); }
  expect(save).toHaveBeenCalledTimes(1);
  await auto.flush();
  expect(save).toHaveBeenLastCalledWith(11);
  save.mockRejectedValueOnce(new Error('x'));
  auto.schedule(99);
  await auto.flush();
  expect(status).toHaveBeenLastCalledWith('failed');
  await auto.flush();
  expect(save).toHaveBeenLastCalledWith(99);
  vi.useRealTimers();
});

test('INT./EXT. dan waktu bisa diganti tanpa mengubah nama tempat', () => {
  const h = parseHeading('int. kamar kos - malam');
  expect(h).toEqual({ intExt: 'INT.', place: 'kamar kos', time: 'NIGHT' });
  expect(composeHeading({ ...h, intExt: 'EXT.', time: '' }).text).toBe('EXT. kamar kos');
  expect(composeHeading(parseHeading(composeHeading({ intExt: 'INT.', place: '', time: 'MORNING' }).text)).cursor).toBe(5);
});

test('nama karakter unik dan tersaring', () => {
  expect(suggestNames(['Raka', 'RAKA (V.O.)', 'Sinta', ''], '')).toEqual(['RAKA', 'SINTA']);
  expect(suggestNames(['Raka', 'Sinta'], 's')).toEqual(['SINTA']);
  expect(suggestNames(['Raka'], 'raka')).toEqual([]);
});
