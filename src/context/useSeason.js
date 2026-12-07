import { useContext } from 'react';
import SeasonContext from './SeasonContext';

export function useSeason() {
  const context = useContext(SeasonContext);
  if (!context) {
    throw new Error('useSeason jāizmanto SeasonProvider iekšpusē.');
  }
  return context;
}
