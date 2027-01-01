import { useAuthStore } from '../../../store/authStore';
import { useAppState } from '../../../store/AppStateContext';

export function useAuth() {
  const { user, hydrated } = useAuthStore();
  const { openAuth, logoutUser, requireAuth } = useAppState();
  return { user, hydrated, openAuth, logoutUser, requireAuth };
}
