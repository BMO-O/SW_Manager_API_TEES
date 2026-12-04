const url = new URL(process.env.DATABASE_URL || '');
if (process.env.NODE_ENV !== 'test' || url.pathname !== '/swmanager_test' || !['localhost','127.0.0.1','postgres-test'].includes(url.hostname)) {
  throw new Error('Testes destrutivos exigem NODE_ENV=test e banco local exclusivo swmanager_test.');
}
