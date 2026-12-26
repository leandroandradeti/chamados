const { buildDialectOptions } = require('./database');

describe('PostgreSQL TLS options', () => {
  test.each(['production', 'staging'])(
    'requires TLS certificate verification in %s even if SSL and verification flags are false',
    (NODE_ENV) => {
      expect(buildDialectOptions({
        NODE_ENV,
        DB_SSL: 'false',
        DB_SSL_REJECT_UNAUTHORIZED: 'false'
      })).toEqual({ ssl: { rejectUnauthorized: true } });
    }
  );

  test('keeps certificate verification opt-in for local SSL development', () => {
    expect(buildDialectOptions({
      NODE_ENV: 'development',
      DB_SSL: 'true',
      DB_SSL_REJECT_UNAUTHORIZED: 'false'
    })).toEqual({ ssl: { rejectUnauthorized: false } });
  });

  test('does not configure TLS when SSL is disabled', () => {
    expect(buildDialectOptions({
      NODE_ENV: 'development',
      DB_SSL: 'false',
      DATABASE_URL: ''
    })).toBeUndefined();
  });
});
