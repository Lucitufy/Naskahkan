import { createHashRouter } from 'react-router';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage';
import { ProjectFormPage } from '../features/projects/ProjectFormPage';
import { NotFound } from './NotFound';
import { Shell } from './Shell';

// Halaman sementara. Diganti pada 1.1d.
function Pending({ title, step }: { title: string; step: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p>Halaman ini belum dibuat. Isinya dikerjakan pada langkah {step}.</p>
    </>
  );
}

export const router = createHashRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'project/new', element: <ProjectFormPage /> },
      { path: 'project/:id', element: <ProjectDetailPage /> },
      { path: 'project/:id/edit', element: <ProjectFormPage /> },
      { path: 'backup', element: <Pending title="Backup" step="1.1d" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
