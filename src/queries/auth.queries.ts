import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/queries/query-keys';
import { authRepository } from '@/repositories/auth.repository';

import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  RegisterResponse,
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
  return useMutation<RegisterResponse, Error, RegisterInput>({
    mutationFn: (input) => authRepository.register(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

/**
 * Social login mutation.
 *
 * Unlike useLogin/useRegister, this hook deliberately does NOT auto-invalidate
 * the auth query on success. New-user social logins (isNewUser=true) show a
 * welcome modal before redirecting, and the caller is responsible for
 * invalidating the session query at the right moment so RootNavigator does
 * not redirect to /escanear before the user dismisses the modal.
 *
 * The tokens + user themselves ARE persisted in SecureStore by the repository
 * — only the query cache update is deferred.
 */
export function useSocialLogin() {
  return useMutation<SocialAuthSession, Error, SocialLoginInput>({
    mutationFn: (input) => authRepository.socialLogin(input),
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
 * Source of truth: the user object persisted in SecureStore at login
 * (auth.repository.ts → setUser). This is the fast, offline-friendly path.
 *
 * TODO(GET /me): when consumers need server-fresh user data (e.g. profile
 * screen needs the latest email/phone after the user changed them on
 * another device), wire `authApi.getMe()` here as a background refetch:
 *
 *   const stored = useQuery({ queryKey: queryKeys.auth.user(), queryFn:
 *     () => authRepository.getStoredUser(), staleTime: Infinity });
 *   const fresh = useQuery({ queryKey: queryKeys.auth.me(), queryFn:
 *     authApi.getMe, enabled: stored.data !== null, staleTime: 5 * 60_000 });
 *   return fresh.data ?? stored.data ?? null;
 *
 * Backend endpoint already exists at GET /users/me but the response shape
 * (first_name/last_name/photo_url) does NOT match UserSchema (nombres/
 * apellidos/...). That contract mismatch needs to be resolved before the
 * fresh refetch can be safely enabled.
 */
export function useCurrentUser(): User | null {
  const user = useQuery({
    queryKey: queryKeys.auth.user(),
    queryFn: () => authRepository.getStoredUser(),
    staleTime: Infinity,
  });
  return user.data ?? null;
}
