jest.mock('next-auth/middleware', () => ({
  withAuth: (fn: unknown, opts: unknown) => Object.assign(fn as object, { opts }),
}));
jest.mock('@/lib/rate-limit', () => ({ checkRateLimit: jest.fn() }));
import { NextRequest } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import middleware from './middleware';

type Simulado = ((req: unknown) => Response) & {
  opts: { callbacks: { authorized: (a: { token: unknown; req: unknown }) => boolean } };
};
const mw = middleware as unknown as Simulado;
const limite = checkRateLimit as jest.Mock;
const req = (ruta: string, method = 'GET') => new NextRequest(new URL(ruta, 'http://localhost:3000'), { method });
const permitido = (ruta: string, token: unknown = null) => mw.opts.callbacks.authorized({ token, req: req(ruta) });

describe('control de acceso', () => {
  beforeEach(() => limite.mockReturnValue({ allowed: true, resetIn: 0 }));

  it.each(['/login', '/api/auth/session', '/favicon.ico'])('deja abierta la ruta %s', (ruta) => {
    expect(permitido(ruta)).toBe(true);
  });

  it.each(['/', '/empleados', '/planilla', '/api/empleados', '/api/planilla'])('pide sesión en %s', (ruta) => {
    expect(permitido(ruta)).toBe(false);
    expect(permitido(ruta, { sub: 'u1' })).toBe(true);
  });

  it('responde 429 cuando se agotan los intentos de acceso', () => {
    limite.mockReturnValue({ allowed: false, resetIn: 45_000 });
    const res = mw(req('/api/auth/callback/credentials', 'POST'));
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('45');
  });
});
