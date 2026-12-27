jest.mock('@/lib/prisma');
import { hashSync } from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { authOptions } from './auth';

type Autorizar = (c?: Record<string, string>) => Promise<Record<string, unknown> | null>;
const authorize = (authOptions.providers[0] as unknown as { options: { authorize: Autorizar } }).options.authorize;
const buscar = prisma.user.findUnique as jest.Mock;
const usuario = { id: 'u1', email: 'rrhh@ejemplo.com', name: 'Rita', role: 'HR', avatar: null, employeeId: 'e1', isActive: true, password: hashSync('clave-de-prueba', 4) };
const entrar = (password = 'clave-de-prueba') => authorize({ email: usuario.email, password });

describe('inicio de sesión', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rechaza si faltan datos', async () => {
    expect(await authorize({ email: usuario.email })).toBeNull();
    expect(buscar).not.toHaveBeenCalled();
  });

  it('rechaza a un usuario desactivado aunque la contraseña sea correcta', async () => {
    buscar.mockResolvedValue({ ...usuario, isActive: false });
    expect(await entrar()).toBeNull();
  });

  it('rechaza una contraseña incorrecta', async () => {
    buscar.mockResolvedValue(usuario);
    expect(await entrar('otra')).toBeNull();
  });

  it('acepta credenciales correctas sin devolver la contraseña', async () => {
    buscar.mockResolvedValue(usuario);
    const res = await entrar();
    expect(res).toMatchObject({ id: 'u1', role: 'HR', employeeId: 'e1' });
    expect(res).not.toHaveProperty('password');
  });

  it('lleva rol y empleado al token y a la sesión', async () => {
    const token = await authOptions.callbacks!.jwt!({ token: { sub: 'u1' }, user: { role: 'HR', employeeId: 'e1' } } as never);
    const sesion = await authOptions.callbacks!.session!({ session: { user: {} }, token } as never);
    expect(sesion.user).toMatchObject({ id: 'u1', role: 'HR', employeeId: 'e1' });
  });
});
