import { NavLink, Outlet } from 'react-router';
import styles from './Shell.module.css';

const links = [
  { to: '/', label: 'Project' },
  { to: '/backup', label: 'Backup' },
];

export function Shell() {
  return (
    <div className={styles.shell}>
      <header className={styles.rail}>
        <span className={styles.brand}>Naskahkan</span>
        <nav aria-label="Utama" className={styles.nav}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end
              className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
