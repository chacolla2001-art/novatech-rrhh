jest.mock('@/lib/prisma');
import { prisma } from '@/lib/prisma';
import { peticion } from '@/test/peticion';
import { GET, POST } from './route';

const empleado = prisma.employee as unknown as Record<'findMany' | 'create' | 'count', jest.Mock>;
const alta = (body: unknown) => POST(peticion('/api/empleados', 'POST', body));
const datos = { firstName: 'Ana', lastName: 'Quispe', email: 'ana@ejemplo.com', salary: '4200.50' };

describe('empleados', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    empleado.count.mockResolvedValue(20);
    empleado.create.mockResolvedValue({ id: 'e21' });
  });

  it('busca por nombre, apellido o correo sin distinguir mayúsculas', async () => {
    empleado.findMany.mockResolvedValue([]);
    await GET(peticion('/api/empleados?q=ana&dept=d1'));
    const where = empleado.findMany.mock.calls[0][0].where;
    expect(where.departmentId).toBe('d1');
    expect(where.OR).toHaveLength(3);
    expect(where.OR[0].firstName).toEqual({ contains: 'ana', mode: 'insensitive' });
  });

  it('asigna el código siguiente', async () => {
    expect((await alta(datos)).status).toBe(201);
    expect(empleado.create.mock.calls[0][0].data.employeeCode).toBe('NT-00021');
  });

  it('convierte el salario y completa valores por defecto', async () => {
    await alta(datos);
    expect(empleado.create.mock.calls[0][0].data).toMatchObject({ salary: 4200.5, contractType: 'INDEFINIDO', phone: null, birthDate: null });
  });

  it('avisa si el correo o el CI ya existen', async () => {
    empleado.create.mockRejectedValue({ code: 'P2002' });
    const res = await alta(datos);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'El email o CI ya está registrado' });
  });

  it('responde 500 ante otros errores', async () => {
    empleado.create.mockRejectedValue(new Error('x'));
    expect((await alta(datos)).status).toBe(500);
  });
});
