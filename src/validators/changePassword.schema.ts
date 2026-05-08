import { z } from 'zod';

import { passwordSchema } from '@/validators/auth.schema';

/**
 * Change Password form schema.
 *
 * - currentPassword: required, validated against the stored credential
 *   inside the screen's onSubmit (server side in the future).
 * - newPassword: must satisfy the shared password policy (min 8, 1
 *   uppercase, 1 digit) and differ from currentPassword.
 * - confirmPassword: must match newPassword.
 *
 * Error messages are i18n keys resolved by the screen with t().
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'cambiarContrasena.errors.currentRequired'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'cambiarContrasena.errors.confirmRequired'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'cambiarContrasena.errors.sameAsCurrent',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'cambiarContrasena.errors.confirmMismatch',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
