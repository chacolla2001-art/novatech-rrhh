jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { PUT } from './route';

const actualizar = prisma.leaveRequest.update as jest.Mock;
const resolver = async (status: string) => {
  actualizar.mockResolvedValue({});
  await PUT(peticion('/api/permisos/l1', 'PUT', { status, approvedBy: 'u1' }), { params: { id: 'l1' } });
  return actualizar.mock.calls[0][0].data;
};

describe('aprobación de permisos', () => {
  beforeEach(() => jest.clearAllMocks());

  it.each(['APROBADA', 'RECHAZADA'])('al marcar %s registra la fecha', async (status) => {
    expect((await resolver(status)).approvedAt).toBeInstanceOf(Date);
  });

  it('mientras siga pendiente no registra fecha', async () => {
    expect((await resolver('PENDIENTE')).approvedAt).toBeUndefined();
  });
});
