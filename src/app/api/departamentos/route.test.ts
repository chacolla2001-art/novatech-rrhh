jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { GET, POST } from './route';

const departamento = prisma.department as unknown as Record<'findMany' | 'create', jest.Mock>;
const crear = (body: unknown) => POST(peticion('/api/departamentos', 'POST', body));

describe('departamentos', () => {
  beforeEach(() => jest.clearAllMocks());

  it('cuenta solo a los empleados activos', async () => {
    departamento.findMany.mockResolvedValue([]);
    await GET();
    expect(departamento.findMany.mock.calls[0][0].include.employees).toEqual({ where: { isActive: true } });
  });

  it('acepta un departamento sin presupuesto', async () => {
    departamento.create.mockResolvedValue({});
    expect((await crear({ name: 'Ventas', code: 'VEN' })).status).toBe(201);
    expect(departamento.create.mock.calls[0][0].data.budget).toBeNull();
  });

  it('no permite nombres o códigos repetidos', async () => {
    departamento.create.mockRejectedValue({ code: 'P2002' });
    expect((await crear({ name: 'Ventas', code: 'VEN' })).status).toBe(400);
  });
});
