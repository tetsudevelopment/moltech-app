import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MOCK_USER } from '@/mocks/user';
import { queryKeys } from '@/queries/query-keys';
import { authRepository } from '@/repositories/auth.repository';

import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  SocialAuthSession,
  SocialLoginInput,
  User,
} from '@/validators/auth.schema';

/**
 * Auth query/mutation hooks.
 *
 * Reference: docs/ARCHITECTURE.md (Query layer wraps Repository layer).
 *
 * Hooks:
 * - useStoredSession: read persisted token pair at app boot to decide
 *   between login and main flow.
 * - useLogin / useRegister / useSocialLogin: credentialed mutations that
 *   persist tokens via the repository, then invalidate the session query.
 * - useLogout: best-effort logout — clears tokens locally regardless of
 *   API outcome (see authRepository.logout) and resets cached session.
 */

export function useStoredSession() {
  return useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: () => authRepository.getStoredTokens(),
    staleTime: Infinity,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation<AuthSession, Error, LoginInput>({
    mutationFn: (input) => authRepository.login(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation<AuthSession, Error, RegisterInput>({
    mutationFn: (input) => authRepository.register(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useSocialLogin() {
  const qc = useQueryClient();
  return useMutation<SocialAuthSession, Error, SocialLoginInput>({
    mutationFn: (input) => authRepository.socialLogin(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => authRepository.logout(),
    onSettled: () => {
      // Whether logout succeeded server-side or not, the client is signed out
      // (tokens cleared by repository). Reset cached session to reflect that.
      void qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

/**
 * Returns the current logged-in user, or null if no session.
 *
 * Currently returns MOCK_USER while USE_LOCAL_MOCK is true. When real
 * backend lands, replace body with useQuery(['me'], () => /me API)
 * keyed off the access token, or persist user in MMKV during login.
 */
export function useCurrentUser(): User | null {
  const session = useStoredSession();
  return session.data ? MOCK_USER : null;
}
