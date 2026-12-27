import { calculateAge, cn, formatCurrency, formatDate, generateEmployeeCode, getInitials } from './utils';

describe('utilidades de recursos humanos', () => {
  afterEach(() => jest.useRealTimers());

  it('muestra los montos en bolivianos', () => {
    expect(formatCurrency(3500)).toMatch(/Bs\s?3\.?500,00/);
  });

  it('formatea la fecha en español', () => {
    expect(formatDate(new Date(2026, 3, 15))).toMatch(/15 .*abr.*2026/);
  });

  it('genera códigos de empleado de cinco cifras', () => {
    expect(generateEmployeeCode(7)).toBe('NT-00007');
    expect(generateEmployeeCode(12345)).toBe('NT-12345');
  });

  it('saca hasta dos iniciales', () => {
    expect(getInitials('juan carlos mamani')).toBe('JC');
  });

  it('no suma el año antes del cumpleaños', () => {
    jest.useFakeTimers({ now: new Date(2026, 7, 2) });
    expect(calculateAge(new Date(2001, 7, 3))).toBe(24);
  });

  it('suma el año el día del cumpleaños', () => {
    jest.useFakeTimers({ now: new Date(2026, 7, 3) });
    expect(calculateAge(new Date(2001, 7, 3))).toBe(25);
  });

  it('resuelve clases de estilo en conflicto', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});
