import type { ComponentProps } from 'react';

export function Button(props: ComponentProps<'button'>) {
  return (
    <button
      {...props}
      className="h-13 w-full rounded-md bg-primary px-6 text-lg font-bold text-white outline-offset-3 outline-primary hover:bg-ink focus-visible:outline-3 disabled:opacity-60"
    />
  );
}
