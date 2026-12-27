import { Link } from 'react-router';

export function NotFound() {
  return (
    <>
      <h1>Halaman tidak ditemukan</h1>
      <Link to="/">Kembali ke Project</Link>
    </>
  );
}
