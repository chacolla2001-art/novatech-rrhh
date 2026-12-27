jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { GET, POST } from './route';

const asistencia = prisma.attendance as unknown as Record<'findMany' | 'create', jest.Mock>;
const marcar = (body: unknown) => POST(peticion('/api/asistencia', 'POST', body));
const registro = { employeeId: 'e1', date: '2026-04-15' };

describe('asistencia', () => {
  beforeEach(() => jest.clearAllMocks());

  it('al filtrar por fecha toma un solo día completo', async () => {
    asistencia.findMany.mockResolvedValue([]);
    await GET(peticion('/api/asistencia?date=2026-04-15T12:00:00'));
    const { gte, lt } = asistencia.findMany.mock.calls[0][0].where.date;
    expect(lt.getTime() - gte.getTime()).toBe(24 * 60 * 60 * 1000);
    expect(gte.getHours()).toBe(0);
  });

  it('marca presente y sin horas extra por defecto', async () => {
    asistencia.create.mockResolvedValue({});
    expect((await marcar(registro)).status).toBe(201);
    expect(asistencia.create.mock.calls[0][0].data).toMatchObject({ status: 'PRESENTE', overtime: 0, checkIn: null, hoursWorked: null });
  });

  it('no permite dos registros el mismo día', async () => {
    asistencia.create.mockRejectedValue({ code: 'P2002' });
    const res = await marcar(registro);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Ya existe registro para esta fecha' });
  });
});
