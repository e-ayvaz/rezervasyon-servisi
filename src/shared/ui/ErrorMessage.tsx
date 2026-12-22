import type { ReactNode } from 'react';

/** Tek bir alana ait olmayan hata; göründüğü anda ekran okuyucuya duyurulur. */
export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-md border-2 border-danger bg-white p-4 font-semibold text-danger">
      {children}
    </p>
  );
}
