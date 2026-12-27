jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { POST } from './route';

const crear = prisma.leaveRequest.create as jest.Mock;
const solicitud = { employeeId: 'e1', leaveTypeId: 't1', startDate: '2026-04-20', endDate: '2026-04-22', totalDays: '3', reason: 'Trámite' };

describe('solicitud de permiso', () => {
  it('guarda las fechas y los días con su tipo correcto', async () => {
    crear.mockResolvedValue({ id: 'l1' });
    expect((await POST(peticion('/api/permisos', 'POST', solicitud))).status).toBe(201);
    const data = crear.mock.calls[0][0].data;
    expect(data.startDate).toBeInstanceOf(Date);
    expect(data.totalDays).toBe(3);
  });

  it('responde 500 con un mensaje claro si falla', async () => {
    crear.mockRejectedValue(new Error('x'));
    const res = await POST(peticion('/api/permisos', 'POST', solicitud));
    expect(await res.json()).toEqual({ error: 'Error al crear solicitud' });
  });
});
