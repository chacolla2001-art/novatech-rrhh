jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { POST } from './route';

const crear = prisma.contract.create as jest.Mock;

describe('contratos', () => {
  it('un contrato sin fecha final queda indefinido', async () => {
    crear.mockResolvedValue({});
    const res = await POST(peticion('/api/contratos', 'POST', { employeeId: 'e1', type: 'INDEFINIDO', startDate: '2026-04-15', salary: '5000' }));
    expect(res.status).toBe(201);
    expect(crear.mock.calls[0][0].data).toMatchObject({ endDate: null, salary: 5000 });
  });
});
