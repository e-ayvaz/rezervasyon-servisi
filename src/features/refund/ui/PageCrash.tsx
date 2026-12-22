import { Button } from '../../../shared/ui/Button.tsx';
import { useLocale } from '../../../shared/ui/LocaleProvider.tsx';
import { MESSAGES } from './messages.ts';

export function PageCrash() {
  const messages = MESSAGES[useLocale().locale];
  return (
    <main role="alert" className="mx-auto grid min-h-dvh max-w-md content-center gap-6 px-5">
      <p className="text-2xl leading-snug font-semibold">{messages.crashed}</p>
      <Button type="button" onClick={() => window.location.reload()}>
        {messages.reload}
      </Button>
    </main>
  );
}
