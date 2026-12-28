import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { getAsset } from '../../db/assetRepository';
import styles from './ProjectPages.module.css';

export function Poster({ assetId, blob, title }: { assetId?: string | null; blob?: Blob; title: string }) {
  const stored = useLiveQuery(() => (assetId ? getAsset(assetId) : undefined), [assetId]);
  const source = blob ?? stored?.thumbnail;
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!source) return setUrl(undefined);
    const next = URL.createObjectURL(source);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [source]);
  return url ? <img className={styles.poster} src={url} alt={`Poster ${title}`} />
    : <div className={styles.poster} aria-hidden="true">Tanpa poster</div>;
}
