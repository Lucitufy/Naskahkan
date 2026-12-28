import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { NewAsset } from '../../db/assetRepository';
import { createProject, getProject, updateProject } from '../../db/projectRepository';
import { FORMATS, STATUSES, projectInputSchema, type Project } from '../../domain/project';
import { prepareImage } from '../../shared/lib/image';
import { Poster } from './PosterInput';
import styles from './ProjectPages.module.css';

export function ProjectFormPage() {
  const { id } = useParams();
  const project = useLiveQuery(async () => (id ? (await getProject(id)) ?? null : null), [id]);
  if (project === undefined || (project && project.id !== id)) return <p>Memuat…</p>;
  if (id && !project) return <p>Project tidak ditemukan. <Link to="/">Kembali</Link></p>;
  return <ProjectForm key={id ?? 'new'} project={project} />;
}

function ProjectForm({ project }: { project: Project | null }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    title: project?.title ?? '', logline: project?.logline ?? '', synopsis: project?.synopsis ?? '',
    genre: project?.genre ?? '', targetMinutes: String(project?.targetMinutes ?? ''),
    format: project?.format ?? FORMATS[0], status: project?.status ?? STATUSES[0],
  });
  const [poster, setPoster] = useState<NewAsset | null | undefined>(undefined);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    setError('');
    try { setPoster(await prepareImage(file)); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = projectInputSchema.safeParse({
      ...values, targetMinutes: values.targetMinutes === '' ? null : Number(values.targetMinutes),
    });
    if (!parsed.success) return setError(parsed.error.issues.map((i) => i.message).join('. '));
    setBusy(true);
    try {
      let id = project?.id;
      if (id) await updateProject(id, parsed.data, poster);
      else {
        id = await createProject(parsed.data, poster ?? undefined);
        void navigator.storage?.persist?.();
      }
      navigate(`/project/${id}`);
    } catch (e) {
      setError(`Gagal menyimpan: ${(e as Error).message}`);
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <h1>{project ? 'Ubah project' : 'Project baru'}</h1>
      <label>Judul<input {...bind('title')} autoFocus required /></label>
      <label>Logline<textarea {...bind('logline')} rows={2} /></label>
      <label>Synopsis<textarea {...bind('synopsis')} rows={6} /></label>
      <div className={styles.row}>
        <label>Genre<input {...bind('genre')} /></label>
        <label>Durasi target (menit)<input {...bind('targetMinutes')} type="number" min={1} max={600} /></label>
        <label>Format<select {...bind('format')}>{FORMATS.map((f) => <option key={f}>{f}</option>)}</select></label>
        <label>Status<select {...bind('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
      </div>
      <Poster assetId={poster === undefined ? project?.posterAssetId : null} blob={poster?.thumbnail} title={values.title} />
      <label>Poster (maksimal 10 MB)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {(poster || (poster === undefined && project?.posterAssetId)) &&
        <button type="button" onClick={() => setPoster(null)}>Hapus poster</button>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button className="primary" disabled={busy}>{busy ? 'Memproses…' : 'Simpan project'}</button>
        <Link to={project ? `/project/${project.id}` : '/'}>Batal</Link>
      </div>
    </form>
  );
}
