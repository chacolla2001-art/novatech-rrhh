jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { PUT } from './route';

const actualizar = prisma.expense.update as jest.Mock;

describe('aprobación de gastos', () => {
  it('solo cambia el estado y quién aprobó, nunca el monto', async () => {
    actualizar.mockResolvedValue({});
    await PUT(peticion('/api/gastos/g1', 'PUT', { status: 'APROBADO', approvedBy: 'u1', amount: 9999 }), { params: { id: 'g1' } });
    expect(actualizar.mock.calls[0][0].data).toEqual({ status: 'APROBADO', approvedBy: 'u1' });
  });
});
