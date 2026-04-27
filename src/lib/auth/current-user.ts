import { headers } from 'next/headers';

export type CurrentUser = {
  id: string;
  name: string;
  identityProvider: string;
  roles: string[];
};

type SwaPrincipal = {
  userId?: string;
  userDetails?: string;
  identityProvider?: string;
  userRoles?: string[];
};

export function parseSwaPrincipal(headerValue: string | null | undefined): CurrentUser | null {
  if (!headerValue) return null;

  let decoded: string;
  try {
    decoded = Buffer.from(headerValue, 'base64').toString('utf8');
  } catch {
    return null;
  }

  let parsed: SwaPrincipal;
  try {
    parsed = JSON.parse(decoded) as SwaPrincipal;
  } catch {
    return null;
  }

  if (!parsed.userId || !parsed.userDetails || !parsed.identityProvider) {
    return null;
  }

  return {
    id: parsed.userId,
    name: parsed.userDetails,
    identityProvider: parsed.identityProvider,
    roles: parsed.userRoles ?? [],
  };
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const h = await headers();
  return parseSwaPrincipal(h.get('x-ms-client-principal'));
}

export async function requireCurrentUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Utente non autenticato');
  }
  return user;
}
