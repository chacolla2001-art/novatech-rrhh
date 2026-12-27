// el módulo programa una limpieza periódica: se carga con el reloj ya simulado
jest.useFakeTimers();
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { checkRateLimit } = require('./rate-limit') as typeof import('./rate-limit');

export {};

describe('checkRateLimit', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date('2026-01-01T00:00:00Z') }));
  afterEach(() => jest.useRealTimers());

  it('permite la primera solicitud y descuenta el cupo', () => {
    expect(checkRateLimit('a', 3, 1000)).toEqual({ allowed: true, remaining: 2, resetIn: 1000 });
  });

  it('bloquea cuando se supera el máximo', () => {
    checkRateLimit('b', 2, 1000);
    checkRateLimit('b', 2, 1000);
    expect(checkRateLimit('b', 2, 1000)).toMatchObject({ allowed: false, remaining: 0 });
  });

  it('informa cuánto falta para volver a intentar', () => {
    checkRateLimit('c', 1, 1000);
    jest.advanceTimersByTime(400);
    expect(checkRateLimit('c', 1, 1000).resetIn).toBe(600);
  });

  it('vuelve a permitir al terminar la ventana', () => {
    checkRateLimit('d', 1, 1000);
    jest.advanceTimersByTime(1001);
    expect(checkRateLimit('d', 1, 1000).allowed).toBe(true);
  });

  it('cuenta por separado a cada cliente', () => {
    checkRateLimit('e', 1, 1000);
    expect(checkRateLimit('f', 1, 1000).allowed).toBe(true);
  });
});
