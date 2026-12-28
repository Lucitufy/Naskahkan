import type { JSONContent } from '@tiptap/core';
import { Document } from '@tiptap/extension-document';
import { Text } from '@tiptap/extension-text';
import { UndoRedo } from '@tiptap/extensions';
import { TextSelection } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { ArrowRightLeft, Clapperboard, House, MessageSquare, Moon, Parentheses, Save, Sun, Sunrise, Sunset, Trees, User, Zap } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { createAutosave, type Status } from './autosave';
import { Screenplay } from './editor/keymap';
import { composeHeading, INT_EXT, LABELS, nodes, parseHeading, suggestNames, TIMES, type ElementType, type Heading } from './editor/nodes';
import { save } from './storage';

const line = (type: ElementType, text: string) => ({ type, content: [{ type: 'text', text }] });
const sample = () => ({ type: 'doc', content: Array.from({ length: 330 }, (_, i) => [
  line('sceneHeading', `INT. ROOM ${i + 1} - NIGHT`),
  line('action', 'The lights are dim. Raka stares at the screen, then slowly pulls up a chair.'),
  line('character', 'Raka'), line('dialogue', 'One more take, then we go home.'),
  line('character', 'Sinta'), line('dialogue', 'You said that an hour ago.'),
]).flat() });

const ICONS = { action: Zap, sceneHeading: Clapperboard, character: User, dialogue: MessageSquare, parenthetical: Parentheses, transition: ArrowRightLeft };
const OPTION_ICONS: Record<string, typeof Sun> = { 'INT.': House, 'EXT.': Trees, 'INT./EXT.': ArrowRightLeft, MORNING: Sunrise, DAY: Sun, EVENING: Sunset, NIGHT: Moon };

function choose(view: EditorView, name: string) {
  const { state } = view;
  const { $from } = state.selection;
  const start = $from.start();
  const after = $from.after();
  const tr = state.tr.insertText(name, start, $from.end());
  const next = state.doc.nodeAt(after)?.type.name;
  if (next === 'dialogue' || next === 'parenthetical') tr.setSelection(TextSelection.create(tr.doc, start + name.length));
  else {
    const pos = tr.mapping.map(after);
    tr.insert(pos, state.schema.nodes.dialogue!.create());
    tr.setSelection(TextSelection.create(tr.doc, pos + 1));
  }
  view.dispatch(tr.scrollIntoView());
  view.focus();
}

const TEXT = { saved: 'Saved', saving: 'Saving…', failed: 'Save failed' };

function Icon({ type }: { type: ElementType }) {
  const Shape = ICONS[type];
  return <Shape size={15} aria-hidden="true" />;
}

export function App({ initial, readOnly }: { initial?: JSONContent; readOnly: boolean }) {
  const [status, setStatus] = useState<Status>('saved');
  const fail = useRef(false);
  const menu = useRef<{ names: string[]; index: number }>({ names: [], index: 0 });
  const [picked, setPicked] = useState(0);
  const [closed, setClosed] = useState(-1);
  const [autosave] = useState(() => createAutosave<() => JSONContent>(async (get) => {
    if (fail.current) throw new Error('simulasi');
    await save(get());
  }, setStatus));

  const editor = useEditor({
    extensions: [Document, Text, UndoRedo, ...nodes, Screenplay],
    content: initial ?? { type: 'doc', content: [{ type: 'sceneHeading' }] },
    editable: !readOnly, autofocus: 'end',
    editorProps: {
      attributes: { 'aria-label': 'Script', spellcheck: 'false' },
      handleKeyDown: (view, event) => {
        const { names, index } = menu.current;
        if (!names.length || event.ctrlKey || event.metaKey || event.altKey) return false;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          setPicked((index + (event.key === 'ArrowDown' ? 1 : -1) + names.length) % names.length);
        } else if (event.key === 'Enter') choose(view, names[index]!);
        else if (event.key === 'Escape') setClosed(view.state.selection.$from.start());
        else return false;
        return true;
      },
    },
    onCreate: ({ editor }) => { if (!initial) editor.view.dispatch(editor.state.tr.insertText('')); },
    onUpdate: ({ editor }) => { setPicked(0); autosave.schedule(() => editor.getJSON()); },
  });
  const info = useEditorState({ editor, selector: ({ editor }) => {
    let scenes = 0;
    const names: string[] = [];
    const { $from } = editor.state.selection;
    const start = $from.start();
    editor.state.doc.forEach((n, pos) => {
      if (n.type.name === 'sceneHeading') scenes++;
      if (n.type.name === 'character' && pos + 1 !== start) names.push(n.textContent);
    });
    const parent = editor.state.selection.$from.parent;
    return { type: parent.type.name, heading: parseHeading(parent.textContent), scenes,
      names, start, typed: parent.textContent, focused: editor.isFocused };
  } });

  useEffect(() => {
    const flush = () => void autosave.flush();
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); flush(); }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', flush); window.removeEventListener('pagehide', flush); };
  }, [autosave]);

  const names = !readOnly && info.focused && info.type === 'character' && closed !== info.start
    ? suggestNames(info.names, info.typed) : [];
  const index = Math.max(0, Math.min(picked, names.length - 1));
  menu.current = { names, index };
  const at = names.length ? editor.view.coordsAtPos(editor.state.selection.from) : null;

  function setHeading(key: 'intExt' | 'time', value: string) {
    const { $from } = editor.state.selection;
    const current: Heading = parseHeading($from.parent.textContent);
    const next = composeHeading({ ...current, [key]: current[key] === value ? '' : value });
    const start = $from.start();
    editor.chain().focus().command(({ tr }) => { tr.insertText(next.text, start, $from.end()); return true; })
      .setTextSelection(start + next.cursor).run();
  }

  return (
    <>
      <header>
        {Object.entries(LABELS).map(([type, label], i) => (
          <button key={type} aria-pressed={info.type === type} title={`Ctrl+Alt+${i + 1}`} disabled={readOnly}
            onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().setNode(type).run()}>
            <Icon type={type as ElementType} />{label}
          </button>
        ))}
        <button disabled={readOnly} title="Ctrl+S" onMouseDown={(e) => e.preventDefault()} onClick={() => void autosave.flush()}>
          <Save size={15} aria-hidden="true" />Save
        </button>
        <span role="status">{readOnly ? 'Read-only: the editor is open in another tab' : TEXT[status]} · {info.scenes} {info.scenes === 1 ? 'scene' : 'scenes'}</span>
        <label><input type="checkbox" onChange={(e) => (fail.current = e.target.checked)} />Simulate save failure</label>
        <button disabled={readOnly} onClick={() => editor.commands.setContent(sample(), { emitUpdate: true })}>Fill long script</button>
        <div className="heading-options" role="group" aria-label="Scene Heading options">
          {([['intExt', INT_EXT], ['time', TIMES]] as const).map(([key, values]) => (
            <Fragment key={key}>
              <span>{key === 'intExt' ? 'Location' : 'Time'}</span>
              {values.map((value) => {
                const OptionIcon = OPTION_ICONS[value]!;
                return (
                  <button key={value} disabled={readOnly || info.type !== 'sceneHeading'}
                    aria-pressed={info.type === 'sceneHeading' && info.heading[key] === value}
                    onMouseDown={(e) => e.preventDefault()} onClick={() => setHeading(key, value)}>
                    <OptionIcon size={15} aria-hidden="true" />{value}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </header>
      <main><EditorContent editor={editor} /></main>
      {at && (
        <ul className="names" role="listbox" aria-label="Characters" style={{ top: at.bottom + window.scrollY + 4, left: at.left + window.scrollX }}>
          {names.map((name, i) => (
            <li key={name} role="option" aria-selected={i === index}
              onMouseDown={(e) => { e.preventDefault(); choose(editor.view, name); }}>
              <User size={14} aria-hidden="true" />{name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
