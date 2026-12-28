import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { listProjects } from '../../db/projectRepository';
import type { Project } from '../../domain/project';
import { Poster } from '../projects/PosterInput';
import styles from './DashboardPage.module.css';

const List = ({ items }: { items: Project[] }) => (
  <ul className={styles.list}>
    {items.map((p) => (
      <li key={p.id}><Link to={`/project/${p.id}`}>{p.title}</Link><span>{p.format}</span><span>{p.status}</span></li>
    ))}
  </ul>
);

export function DashboardPage() {
  const data = useLiveQuery(async () => ({ active: await listProjects(), archived: await listProjects({ archived: true }) }));
  if (!data) return <p>Memuat…</p>;
  const featured = [...data.active].sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0))[0];
  const others = data.active.filter((p) => p !== featured);

  return (
    <>
      <header className={styles.head}>
        <h1>Project</h1>
        <Link to="/project/new">Buat project</Link>
      </header>
      {featured ? (
        <section className={styles.featured}>
          <Poster assetId={featured.posterAssetId} title={featured.title} />
          <div>
            <h2><Link to={`/project/${featured.id}`}>{featured.title}</Link></h2>
            <p>{featured.logline || 'Belum ada logline.'}</p>
            <p>{featured.format}, {featured.status}</p>
          </div>
        </section>
      ) : <p>Belum ada project aktif. Pilih “Buat project” untuk memulai filmmu.</p>}
      {others.length > 0 && <List items={others} />}
      {data.archived.length > 0 && (
        <details><summary>Arsip ({data.archived.length})</summary><List items={data.archived} /></details>
      )}
    </>
  );
}
