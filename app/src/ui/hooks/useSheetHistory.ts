import { useEffect } from 'preact/hooks';
import type { Store } from '../../application/store';

const isSheetEntry = () => (history.state as { nzSheet?: number } | null)?.nzSheet === 1;

/** Zurück-Taste und Escape schließen die Fahrkarte (wie bei einer nativen App). */
export function useSheetHistory(store: Store, sheetOpen: boolean): void {
  useEffect(() => {
    if (sheetOpen && !isSheetEntry()) history.pushState({ nzSheet: 1 }, '');
    if (!sheetOpen && isSheetEntry()) history.back();
  }, [sheetOpen]);

  useEffect(() => {
    const onPop = () => store.closeSheet();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') store.closeSheet();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
    };
  }, [store]);
}
