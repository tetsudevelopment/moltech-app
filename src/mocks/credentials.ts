/**
 * Mock password store used while the backend is not wired.
 *
 * The User type does not (and must not) carry a password field — passwords
 * never travel from the API in cleartext. This module keeps the mock
 * credential separate so the User shape stays clean.
 *
 * Mutability: `setMockPassword` lets the Change Password screen update the
 * value in-memory. The change persists for the session only (resets on
 * app reload), matching the in-memory contract used by Editar Perfil.
 */
let mockPassword = 'Test1234';

export function getMockPassword(): string {
  return mockPassword;
}

export function setMockPassword(value: string): void {
  mockPassword = value;
}
