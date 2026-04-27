import { describe, expect, it } from 'vitest';
import { parseSwaPrincipal } from './current-user';

function encode(principal: unknown): string {
  return Buffer.from(JSON.stringify(principal), 'utf8').toString('base64');
}

describe('parseSwaPrincipal', () => {
  it('header assente → null', () => {
    expect(parseSwaPrincipal(null)).toBeNull();
    expect(parseSwaPrincipal(undefined)).toBeNull();
    expect(parseSwaPrincipal('')).toBeNull();
  });

  it('base64 valido + JSON valido + campi richiesti → CurrentUser completo', () => {
    const header = encode({
      userId: 'abc-123',
      userDetails: 'mario@example.com',
      identityProvider: 'aad',
      userRoles: ['authenticated', 'anonymous'],
    });
    const user = parseSwaPrincipal(header);
    expect(user).toEqual({
      id: 'abc-123',
      name: 'mario@example.com',
      identityProvider: 'aad',
      roles: ['authenticated', 'anonymous'],
    });
  });

  it('userRoles assente → roles defaulta a []', () => {
    const header = encode({
      userId: 'u1',
      userDetails: 'u1@x',
      identityProvider: 'github',
    });
    const user = parseSwaPrincipal(header);
    expect(user?.roles).toEqual([]);
  });

  it('campi obbligatori mancanti → null', () => {
    expect(parseSwaPrincipal(encode({ userDetails: 'x', identityProvider: 'aad' }))).toBeNull();
    expect(parseSwaPrincipal(encode({ userId: 'x', identityProvider: 'aad' }))).toBeNull();
    expect(parseSwaPrincipal(encode({ userId: 'x', userDetails: 'x' }))).toBeNull();
  });

  it('JSON malformato → null (no throw)', () => {
    const header = Buffer.from('non-json-payload', 'utf8').toString('base64');
    expect(parseSwaPrincipal(header)).toBeNull();
  });
});
