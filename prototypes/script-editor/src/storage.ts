import type { JSONContent } from '@tiptap/core';
import Dexie, { type EntityTable } from 'dexie';

const db = new Dexie('naskahkan-prototype') as Dexie & { docs: EntityTable<{ id: string; content: JSONContent }, 'id'> };
db.version(1).stores({ docs: 'id' });

export const load = async () => (await db.docs.get('script'))?.content;
export const save = (content: JSONContent) => db.docs.put({ id: 'script', content });
