import { useEffect, useState } from 'react';
import type { RefundOptions } from '../refund.contract.ts';
import { toErrorKeys } from '../logic/errorKeys.ts';
import type { GeneralErrorKey } from '../logic/errorKeys.ts';
import { fetchRefundOptions } from './refund.api.ts';

/** Form seçeneklerini sayfa açılırken bir kez alır; alınamazsa `retry` yeniden dener. */
export function useRefundOptions() {
  const [options, setOptions] = useState<RefundOptions | null>(null);
  const [error, setError] = useState<GeneralErrorKey | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    void fetchRefundOptions().then((response) => {
      if (!isCurrent) return;
      if ('data' in response) return setOptions(response.data);
      const keys = toErrorKeys(response.error);
      setError('general' in keys ? keys.general : 'unexpected');
    });
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  function retry() {
    setError(null);
    setAttempt((count) => count + 1);
  }

  return { options, error, retry };
}
