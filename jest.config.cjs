const config = {
  testEnvironment: 'node',
  transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }] },
  testMatch: ['<rootDir>/tests/unit/**/*.spec.ts', '<rootDir>/tests/integration/**/*.test.ts'],
  moduleNameMapper: { '^@domain/(.*)$': '<rootDir>/src/domain/$1', '^@application/(.*)$': '<rootDir>/src/application/$1', '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1', '^@main/(.*)$': '<rootDir>/src/main/$1', '^@tests/(.*)$': '<rootDir>/tests/$1' },
  setupFiles: ['<rootDir>/tests/setup-env.ts'],
  clearMocks: true,
  collectCoverageFrom: ['src/domain/entities/**/*.ts', 'src/domain/errors/**/*.ts', 'src/application/use-cases/**/*.ts'],
  coverageReporters: ['text', 'lcov', 'json-summary'],
  coverageThreshold: { global: { branches: 80, functions: 80, lines: 80, statements: 80 } },
  testTimeout: 30000,
};
module.exports = config;
