import { useContext } from 'react';
import AppearanceContext from './AppearanceContext';

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance jāizmanto AppearanceProvider iekšpusē.');
  }
  return context;
}
