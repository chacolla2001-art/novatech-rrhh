jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { POST } from './route';

const crear = prisma.performanceReview.create as jest.Mock;

describe('evaluación de desempeño', () => {
  it('guarda la calificación como número entero', async () => {
    crear.mockResolvedValue({});
    const res = await POST(peticion('/api/desempeno', 'POST', { employeeId: 'e1', reviewerId: 'e2', period: '2026-Q1', rating: '4' }));
    expect(res.status).toBe(201);
    expect(crear.mock.calls[0][0].data.rating).toBe(4);
  });
});
