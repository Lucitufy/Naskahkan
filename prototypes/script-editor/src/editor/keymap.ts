import { Extension, type Editor } from '@tiptap/core';
import { Plugin, TextSelection } from '@tiptap/pm/state';
import { LABELS, type ElementType } from './nodes';
import { sceneIdPlugin } from './sceneIds';

const ENTER: Record<ElementType, ElementType> = {
  sceneHeading: 'action', action: 'action', character: 'dialogue',
  parenthetical: 'dialogue', dialogue: 'action', transition: 'sceneHeading',
};
const TAB: Partial<Record<ElementType, ElementType>> = {
  action: 'character', character: 'parenthetical', parenthetical: 'dialogue', dialogue: 'parenthetical',
};

function newLine(editor: Editor, type: ElementType) {
  return editor.commands.command(({ tr, state }) => {
    tr.deleteSelection();
    const { $from } = tr.selection;
    const node = state.schema.nodes[type]!;
    if ($from.parentOffset === 0 && $from.parent.content.size) {
      tr.insert($from.before(), state.schema.nodes.action!.create()); // Enter di awal baris
    } else {
      const atEnd = $from.parentOffset === $from.parent.content.size;
      tr.split($from.pos, 1, [{ type: atEnd ? node : $from.parent.type }]);
      tr.setSelection(TextSelection.near(tr.selection.$from));
    }
    tr.scrollIntoView();
    return true;
  });
}

// Tanda kurung Parenthetical digambar oleh CSS, jadi yang diketik atau ditempel dibuang.
const parenPlugin = new Plugin({
  props: {
    handleTextInput(view, from, _to, text) {
      const $from = view.state.doc.resolve(from);
      if ($from.parent.type.name !== 'parenthetical') return false;
      const line = $from.parent.textContent;
      return (text === '(' && $from.parentOffset === 0)
        || (text === ')' && $from.parentOffset === line.length && !line.includes('('));
    },
  },
  appendTransaction(transactions, _old, state) {
    if (!transactions.some((t) => t.docChanged)) return null;
    const tr = state.tr;
    state.doc.forEach((node, pos) => {
      const line = node.textContent;
      if (node.type.name !== 'parenthetical' || !line.startsWith('(') || !line.endsWith(')') || line.length < 2) return;
      const from = tr.mapping.map(pos) + 1;
      tr.delete(from + line.length - 1, from + line.length);
      tr.delete(from, from + 1);
    });
    return tr.docChanged ? tr : null;
  },
});

export const Screenplay = Extension.create({
  name: 'screenplay',
  addKeyboardShortcuts() {
    let release = false; // Escape lalu Tab keluar dari editor
    const current = () => this.editor.state.selection.$from.parent;
    const set = (type: ElementType) => this.editor.commands.setNode(type);
    return {
      Enter: () => {
        const { $from } = this.editor.state.selection;
        const type = current().type.name as ElementType;
        // Scene Heading tidak boleh terbelah saat kursor masih di nama tempat.
        if (type === 'sceneHeading' && $from.parentOffset > 0) this.editor.commands.setTextSelection($from.end());
        return newLine(this.editor, ENTER[type]);
      },
      Escape: () => (release = true),
      Tab: () => {
        if (release) return (release = false);
        const type = current().type.name as ElementType;
        const next = TAB[type];
        if (!next) return true;
        if (!current().content.size) set(next);
        else if (type !== 'action') {
          this.editor.commands.setTextSelection(this.editor.state.selection.$from.end());
          newLine(this.editor, next);
        }
        return true;
      },
      ...Object.fromEntries((Object.keys(LABELS) as ElementType[]).map((t, i) => [`Mod-Alt-${i + 1}`, () => set(t)])),
    };
  },
  addProseMirrorPlugins: () => [sceneIdPlugin, parenPlugin],
});
