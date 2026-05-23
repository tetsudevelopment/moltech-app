import type { User } from '@/validators/auth.schema';

/**
 * Mock user used by MSW handlers (when EXPO_PUBLIC_USE_MSW=true) and by
 * the forgot-password demo screen.
 *
 * Once the real backend covers all flows we use locally, this file
 * becomes obsolete and can be deleted.
 */
export const MOCK_USER: User = {
  id: 'mock-user-id-brayan',
  firstName: 'Brayan',
  lastName: 'Marin',
  email: 'brayan@moltech.test',
  phone: '3001234567',
  emailVerified: true,
  phoneVerified: false,
  status: 'active',
  authProvider: 'email',
  role: 'user',
  createdAt: new Date().toISOString(),
  birthDate: '1995-03-15',
  gender: 'male',
  documentNumber: '1098765432',
};
