import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { archiveProject, deleteProject, getProject, markOpened, restoreProject } from '../../db/projectRepository';
import { DeleteProjectDialog } from './DeleteProjectDialog';
import { Poster } from './PosterInput';
import styles from './ProjectPages.module.css';

export function ProjectDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const project = useLiveQuery(async () => (await getProject(id)) ?? null, [id]);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { markOpened(id).catch(() => {}); }, [id]);

  if (project === undefined) return <p>Memuat…</p>;
  if (!project) return <p>Project tidak ditemukan. <Link to="/">Kembali</Link></p>;
  const run = (action: Promise<unknown>) => action.catch((e: Error) => setError(e.message));

  return (
    <article className={styles.detail}>
      <Poster assetId={project.posterAssetId} title={project.title} />
      <div>
        <h1>{project.title}</h1>
        <p>{project.logline || 'Belum ada logline.'}</p>
        <dl className={styles.meta}>
          <dt>Format</dt><dd>{project.format}</dd>
          <dt>Status</dt><dd>{project.status}{project.archivedAt !== null && ' (diarsipkan)'}</dd>
          <dt>Genre</dt><dd>{project.genre || 'Belum diisi'}</dd>
          <dt>Durasi target</dt><dd>{project.targetMinutes ? `${project.targetMinutes} menit` : 'Belum diisi'}</dd>
          <dt>Dibuat</dt><dd>{new Date(project.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</dd>
          <dt>Terakhir diubah</dt><dd>{new Date(project.updatedAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</dd>
        </dl>
        {project.synopsis && <p className={styles.synopsis}>{project.synopsis}</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          <Link to={`/project/${id}/edit`}>Ubah</Link>
          {project.archivedAt === null
            ? <button onClick={() => run(archiveProject(id))}>Arsipkan</button>
            : <>
                <button onClick={() => run(restoreProject(id))}>Pulihkan</button>
                <button className="danger" onClick={() => setConfirming(true)}>Hapus permanen</button>
              </>}
        </div>
      </div>
      {confirming && <DeleteProjectDialog title={project.title} onClose={() => setConfirming(false)}
        onConfirm={(typed) => run(deleteProject(id, typed).then(() => navigate('/')))} />}
    </article>
  );
}
