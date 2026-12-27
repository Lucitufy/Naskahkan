import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main role="alert" style={{ padding: 32 }}>
        <h1>Aplikasi gagal ditampilkan</h1>
        <p>{this.state.error.message}</p>
        <button onClick={() => location.reload()}>Muat ulang</button>
      </main>
    );
  }
}
