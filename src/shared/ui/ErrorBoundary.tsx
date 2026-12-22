import { Component } from 'react';
import type { ReactNode } from 'react';

type Props = { fallback: ReactNode; children: ReactNode };

/** Çizim sırasında çöken ekranın yerine `fallback` gösterir; yoksa sayfa boş kalır. React bunu yalnız class ile destekler. */
export class ErrorBoundary extends Component<Props, { hasCrashed: boolean }> {
  override state = { hasCrashed: false };

  static getDerivedStateFromError() {
    return { hasCrashed: true };
  }

  override render() {
    return this.state.hasCrashed ? this.props.fallback : this.props.children;
  }
}
