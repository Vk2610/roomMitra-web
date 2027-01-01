import { useAppState } from '../../../store/AppStateContext';

export function useMesses() {
  const {
    messes,
    messDietFilter,
    setMessDietFilter,
    messSearchDraft,
    setMessSearchDraft,
    messDetailModal,
    setMessDetailModal,
    myMessListings,
    refreshMesses,
  } = useAppState();

  return {
    messes,
    messDietFilter,
    setMessDietFilter,
    messSearchDraft,
    setMessSearchDraft,
    messDetailModal,
    setMessDetailModal,
    myMessListings,
    refreshMesses,
  };
}
