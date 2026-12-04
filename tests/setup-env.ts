process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??=
  'postgresql://swtest:swtest_password@127.0.0.1:55432/swmanager_test?schema=public';
process.env.JWT_SECRET ??= 'test-only-secret-000000000000000000000000';
process.env.USE_EXTERNAL_API = 'false';
process.env.RATE_LIMIT_MAX = '500';
process.env.JWT_EXPIRES_IN = '900';
process.env.TRUST_PROXY = '0';
process.env.SWAPI_BASE_URL = 'http://swapi.test/api';
process.env.NO_PROXY = [process.env.NO_PROXY, 'swapi.test', 'localhost', '127.0.0.1']
  .filter(Boolean)
  .join(',');
process.env.no_proxy = process.env.NO_PROXY;
