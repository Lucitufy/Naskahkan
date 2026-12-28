import { Plugin } from '@tiptap/pm/state';

/** Heading asli mempertahankan ID-nya; duplikat atau heading tanpa ID mendapat ID baru. */
export function assignIds(found: { id: string | null; original: boolean }[], newId: () => string) {
  const owned = new Set(found.filter((f) => f.original).map((f) => f.id));
  const used = new Set<string>();
  return found.map((f) => {
    const id = f.id && !used.has(f.id) && (f.original || !owned.has(f.id)) ? f.id : newId();
    used.add(id);
    return id;
  });
}

export const sceneIdPlugin = new Plugin({
  appendTransaction(transactions, oldState, newState) {
    if (!transactions.some((t) => t.docChanged)) return null;
    const before = new Map<string, number>();
    oldState.doc.forEach((node, pos) => {
      if (!node.attrs.sceneId) return;
      let at = pos;
      for (const t of transactions) at = t.mapping.map(at, 1);
      before.set(node.attrs.sceneId, at);
    });
    const headings: { pos: number; id: string | null; original: boolean }[] = [];
    newState.doc.forEach((node, pos) => {
      if (node.type.name !== 'sceneHeading') return;
      const id: string | null = node.attrs.sceneId;
      headings.push({ pos, id, original: id !== null && before.get(id) === pos });
    });
    const ids = assignIds(headings, () => crypto.randomUUID());
    const tr = newState.tr;
    headings.forEach((h, i) => { if (h.id !== ids[i]) tr.setNodeAttribute(h.pos, 'sceneId', ids[i]); });
    return tr.docChanged ? tr : null;
  },
});
