const { validateEnv, maskUri, maskSecret } = require('../../utils/envValidator');

describe('utils/envValidator', () => {
  test('maskUri removes credentials and query string', () => {
    const uri = 'mongodb+srv://alice:s3cr3t@cluster0.example.mongodb.net/db?retryWrites=true';
    const masked = maskUri(uri);
    expect(masked).not.toContain('s3cr3t');
    expect(masked).not.toContain('alice');
    expect(masked).toBe('mongodb+srv://****:****@cluster0.example.mongodb.net/db');
  });

  test('maskSecret keeps at most 4 characters', () => {
    expect(maskSecret('abcdefghijkl')).toBe('abcd****');
  });

  test('reports missing required variables', () => {
    const { valid, errors } = validateEnv({ NODE_ENV: 'test' }, { silent: true });
    expect(valid).toBe(false);
    expect(errors.join(' ')).toMatch(/MONGODB_URI/);
    expect(errors.join(' ')).toMatch(/JWT_SECRET/);
  });

  test('flags placeholder values and short secrets', () => {
    const { valid, warnings } = validateEnv(
      {
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb://localhost/x',
        JWT_SECRET: 'short',
        CLIENT_URL: 'https://<<votre-url-vercel>>.vercel.app',
      },
      { silent: true }
    );
    expect(valid).toBe(true);
    expect(warnings).toEqual(
      expect.arrayContaining(['CLIENT_URL looks like a placeholder value', 'JWT_SECRET should be at least 32 characters'])
    );
  });
});
