import { mergeAttributes, Node } from '@tiptap/core';

// Urutan penting: elemen pertama (action) adalah jenis bawaan, termasuk untuk teks tempelan.
export const LABELS = {
  action: 'Action', sceneHeading: 'Scene Heading', character: 'Character',
  dialogue: 'Dialogue', parenthetical: 'Parenthetical', transition: 'Transition',
};
export type ElementType = keyof typeof LABELS;

export const nodes = (Object.keys(LABELS) as ElementType[]).map((name) => Node.create({
  name, group: 'block', content: 'text*', marks: '',
  addAttributes() {
    if (name !== 'sceneHeading') return {};
    return { sceneId: {
      default: null, keepOnSplit: false,
      parseHTML: (el) => el.getAttribute('data-scene-id'),
      renderHTML: (a) => (a.sceneId ? { 'data-scene-id': a.sceneId } : {}),
    } };
  },
  parseHTML: () => [{ tag: `p[data-el="${name}"]` }, ...(name === 'action' ? [{ tag: 'p', priority: 40 }] : [])],
  renderHTML: ({ HTMLAttributes }) => ['p', mergeAttributes(HTMLAttributes, { 'data-el': name }), 0],
}));

export const INT_EXT = ['INT.', 'EXT.', 'INT./EXT.'] as const;
export const TIMES = ['MORNING', 'DAY', 'EVENING', 'NIGHT'] as const;
export interface Heading { intExt: string; place: string; time: string }

// Kata lama tetap dikenali supaya naskah yang sudah ditulis tidak rusak.
const OLD: Record<string, string> = { PAGI: 'MORNING', SIANG: 'DAY', SORE: 'EVENING', MALAM: 'NIGHT' };

export function parseHeading(text: string): Heading {
  const m = /^\s*(INT\.\/EXT\.|INT\.|EXT\.)?\s*(.*?)(?:\s*-\s*(MORNING|DAY|EVENING|NIGHT|PAGI|SIANG|SORE|MALAM))?\s*$/i.exec(text);
  return { intExt: m?.[1]?.toUpperCase() ?? '', place: m?.[2] ?? text, time: OLD[m?.[3]?.toUpperCase() ?? ''] ?? m?.[3]?.toUpperCase() ?? '' };
}

/** cursor = posisi di akhir nama tempat, supaya bisa langsung diketik. */
export function composeHeading({ intExt, place, time }: Heading) {
  const prefix = intExt ? `${intExt} ` : '';
  return { text: prefix + place + (time ? ` - ${time}` : ''), cursor: prefix.length + place.length };
}

/** Nama unik tanpa keterangan (V.O.), disaring dari huruf yang sudah diketik. */
export function suggestNames(names: string[], typed: string) {
  const query = typed.trim().toUpperCase();
  const unique = new Set(names.map((n) => n.replace(/\s*\(.*$/, '').trim().toUpperCase()).filter(Boolean));
  return [...unique].filter((n) => n !== query && n.startsWith(query)).slice(0, 8);
}
