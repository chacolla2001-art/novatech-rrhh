/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.next/'],
  collectCoverageFrom: ['src/app/api/**/*.ts', 'src/lib/*.ts', 'src/middleware.ts', '!src/**/*.test.ts'],
  coverageDirectory: 'coverage',
};
