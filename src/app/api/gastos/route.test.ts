jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { POST } from './route';

const crear = prisma.expense.create as jest.Mock;

describe('registro de gastos', () => {
  it('guarda el monto como número y la fecha como fecha', async () => {
    crear.mockResolvedValue({});
    const res = await POST(peticion('/api/gastos', 'POST', { employeeId: 'e1', category: 'Viaje', amount: '85.90', date: '2026-04-15' }));
    expect(res.status).toBe(201);
    expect(crear.mock.calls[0][0].data.amount).toBe(85.9);
    expect(crear.mock.calls[0][0].data.date).toBeInstanceOf(Date);
  });
});
