import { createHashRouter } from 'react-router';
import { NotFound } from './NotFound';
import { Shell } from './Shell';

// Halaman sementara. Diganti pada 1.1c (Project) dan 1.1d (Backup).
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
      { index: true, element: <Pending title="Project" step="1.1c" /> },
      { path: 'backup', element: <Pending title="Backup" step="1.1d" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
