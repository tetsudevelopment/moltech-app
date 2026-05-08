import type { User } from '@/validators/auth.schema';

/**
 * Mock user used while USE_LOCAL_MOCK is true in auth.repository and as the
 * value returned by useCurrentUser when a mock session exists.
 *
 * When real backend is wired:
 * - USE_LOCAL_MOCK flips to false → repository stops returning this user.
 * - useCurrentUser swaps to useQuery(['me']) → reads the real /me endpoint.
 * This file becomes obsolete and can be deleted.
 */
export const MOCK_USER: User = {
  id: 'mock-user-id-brayan',
  nombres: 'Brayan',
  apellidos: 'Marin',
  email: 'brayan@moltech.test',
  telefono: '3001234567',
  emailVerificado: true,
  telefonoVerificado: false,
  estado: 'activo',
  authProvider: 'email',
  fechaRegistro: new Date().toISOString(),
  fechaNacimiento: '1995-03-15',
  genero: 'masculino',
  documentoNumero: '1098765432',
};
