import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Store } from '../application/store';
import type { LaunchOptions } from '../application/launchOptions';

export type AppContextValue = { store: Store; launch: LaunchOptions };

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value)
    throw new Error('AppContext fehlt – App muss innerhalb von <AppContext.Provider> laufen.');
  return value;
}
