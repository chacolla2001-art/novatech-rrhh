jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { GET, PUT, DELETE } from './route';

const empleado = prisma.employee as unknown as Record<'findUnique' | 'update', jest.Mock>;
const params = { params: { id: 'e1' } };

describe('ficha de empleado', () => {
  beforeEach(() => jest.clearAllMocks());

  it('responde 404 si no existe', async () => {
    empleado.findUnique.mockResolvedValue(null);
    expect((await GET(peticion('/api/empleados/e1'), params)).status).toBe(404);
  });

  it('no borra el salario si no se envía', async () => {
    empleado.update.mockResolvedValue({});
    await PUT(peticion('/api/empleados/e1', 'PUT', { city: 'El Alto' }), params);
    expect(empleado.update.mock.calls[0][0].data.salary).toBeUndefined();
  });

  it('da de baja sin borrar el historial', async () => {
    empleado.update.mockResolvedValue({});
    await DELETE(peticion('/api/empleados/e1', 'DELETE'), params);
    expect(empleado.update.mock.calls[0][0].data).toEqual({ isActive: false, terminationDate: expect.any(Date) });
  });
});
