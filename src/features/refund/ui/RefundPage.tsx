import { Button } from '../../../shared/ui/Button.tsx';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage.tsx';
import { useLocale } from '../../../shared/ui/LocaleProvider.tsx';
import type { RefundOptions } from '../refund.contract.ts';
import { MESSAGES } from './messages.ts';
import { RefundForm } from './RefundForm.tsx';
import { RefundLayout } from './RefundLayout.tsx';
import { useRefundOptions } from './useRefundOptions.ts';
import { useRefundPreview } from './useRefundPreview.ts';

export function RefundPage() {
  const { options, error, retry } = useRefundOptions();
  const { locale, setLocale } = useLocale();
  const messages = MESSAGES[locale];
  if (options) return <RefundCalculator options={options} />;
  return (
    <RefundLayout locale={locale} onLocaleChange={setLocale} result={null}>
      <div className="mt-8 space-y-5">
        {error ? (
          <>
            <ErrorMessage>{messages.generalErrors[error]}</ErrorMessage>
            <Button type="button" onClick={retry}>
              {messages.retry}
            </Button>
          </>
        ) : (
          <p role="status">{messages.loading}</p>
        )}
      </div>
    </RefundLayout>
  );
}

function RefundCalculator({ options }: { options: RefundOptions }) {
  const { result, changeLocale, ...form } = useRefundPreview(options);
  return (
    <RefundLayout locale={form.locale} onLocaleChange={changeLocale} result={result}>
      <RefundForm {...form} options={options} />
    </RefundLayout>
  );
}
