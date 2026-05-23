import { z } from 'zod';

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;
const PHONE_MIN_DIGITS = 7;
const MIN_AGE_YEARS = 18;

function isOldEnough(birthDate: string): boolean {
  const date = new Date(birthDate);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    age -= 1;
  }
  return age >= MIN_AGE_YEARS;
}

export const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(NAME_MIN_LENGTH, 'Mínimo 2 caracteres')
    .max(NAME_MAX_LENGTH, 'Máximo 50 caracteres'),
  lastName: z
    .string()
    .trim()
    .min(NAME_MIN_LENGTH, 'Mínimo 2 caracteres')
    .max(NAME_MAX_LENGTH, 'Máximo 50 caracteres'),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]+$/, 'Solo dígitos')
    .min(PHONE_MIN_DIGITS, 'Teléfono inválido'),
  birthDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)')
    .refine(isOldEnough, 'Debes ser mayor de 18 años'),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
