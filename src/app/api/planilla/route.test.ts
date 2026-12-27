jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { GET, POST } from './route';

const empleados = prisma.employee.findMany as jest.Mock;
const crear = prisma.payroll.create as jest.Mock;
const generar = () => POST(peticion('/api/planilla', 'POST', { month: 4, year: 2026 }));
const calcular = async (salary: number | null) => {
  empleados.mockResolvedValue([{ id: 'e1', salary }]);
  await generar();
  return crear.mock.calls[0][0].data;
};

describe('planilla', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    crear.mockImplementation(({ data }) => Promise.resolve(data));
  });

  it('genera una boleta por cada empleado activo', async () => {
    empleados.mockResolvedValue([{ id: 'e1', salary: 3000 }, { id: 'e2', salary: 5000 }]);
    const res = await generar();
    expect(res.status).toBe(201);
    expect(crear).toHaveBeenCalledTimes(2);
    expect(empleados.mock.calls[0][0].where).toEqual({ isActive: true });
  });

  it('identifica el periodo con año y mes de dos cifras', async () => {
    expect((await calcular(3000)).period).toBe('2026-04');
  });

  it('descuenta el 12,71 % de AFP', async () => {
    expect((await calcular(4000)).afp).toBeCloseTo(508.4, 2);
  });

  it('no cobra RC-IVA a los salarios bajos', async () => {
    expect((await calcular(2000)).tax).toBe(0);
  });

  it('cobra RC-IVA del 13 % sobre el excedente', async () => {
    expect((await calcular(10_000)).tax).toBeCloseTo((10_000 - 1271 - 2000) * 0.13, 2);
  });

  it('el líquido es el salario menos los descuentos', async () => {
    const p = await calcular(7350);
    expect(p.netSalary).toBeCloseTo(p.baseSalary - p.deductions, 6);
  });

  it('el detalle de la boleta cuadra con el total de descuentos', async () => {
    const p = await calcular(7350);
    const detalle = p.items.create.filter((i: { type: string }) => i.type === 'DESCUENTO');
    expect(detalle.reduce((s: number, i: { amount: number }) => s + i.amount, 0)).toBeCloseTo(p.deductions, 6);
  });

  it('trata como cero a un empleado sin salario', async () => {
    expect(await calcular(null)).toMatchObject({ baseSalary: 0, netSalary: 0 });
  });

  it('responde 500 con un mensaje claro si falla la base', async () => {
    empleados.mockRejectedValue(new Error('sin conexión'));
    const res = await generar();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'Error al generar planilla' });
  });

  it('filtra por mes y año solo cuando llegan los dos', async () => {
    const listar = prisma.payroll.findMany as jest.Mock;
    listar.mockResolvedValue([]);
    await GET(peticion('/api/planilla?month=4&year=2026'));
    await GET(peticion('/api/planilla?month=4'));
    expect(listar.mock.calls.map(([a]) => a.where)).toEqual([{ month: 4, year: 2026 }, {}]);
  });
});
