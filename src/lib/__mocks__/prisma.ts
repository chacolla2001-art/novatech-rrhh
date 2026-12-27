// Prisma simulado: ninguna prueba toca la base de datos
const modelo = () => ({
  findMany: jest.fn(),
  findUnique: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  count: jest.fn(),
});

export const prisma = {
  user: modelo(),
  employee: modelo(),
  payroll: modelo(),
  leaveRequest: modelo(),
  attendance: modelo(),
  expense: modelo(),
  contract: modelo(),
  department: modelo(),
  performanceReview: modelo(),
  trainingEnrollment: modelo(),
  applicant: modelo(),
};
