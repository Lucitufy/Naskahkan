import { createHashRouter } from 'react-router';
import { BackupPage } from '../features/backup/BackupPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage';
import { ProjectFormPage } from '../features/projects/ProjectFormPage';
import { NotFound } from './NotFound';
import { Shell } from './Shell';

export const router = createHashRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'project/new', element: <ProjectFormPage /> },
      { path: 'project/:id', element: <ProjectDetailPage /> },
      { path: 'project/:id/edit', element: <ProjectFormPage /> },
      { path: 'backup', element: <BackupPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
