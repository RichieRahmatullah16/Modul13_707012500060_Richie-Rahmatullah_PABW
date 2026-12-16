import {
  createCorsOriginValidator,
  isLocalDevOrigin,
  parseAllowedOrigins,
} from './cors';

function validateOrigin(validator, origin) {
  return new Promise((resolve, reject) => {
    validator(origin, (err, allowed) => {
      if (err) return reject(err);
      resolve(allowed);
    });
  });
}

describe('CORS helpers', () => {
  test('parseAllowedOrigins trims whitespace and trailing slashes', () => {
    expect(
      parseAllowedOrigins(' http://localhost:5173/ , http://localhost:5174 '),
    ).toEqual(['http://localhost:5173', 'http://localhost:5174']);
  });

  test('isLocalDevOrigin matches localhost, 127.0.0.1, and [::1]', () => {
    expect(isLocalDevOrigin('http://localhost:5173')).toBe(true);
    expect(isLocalDevOrigin('http://localhost:5174')).toBe(true);
    expect(isLocalDevOrigin('http://127.0.0.1:4173')).toBe(true);
    expect(isLocalDevOrigin('http://[::1]:5174')).toBe(true);
    expect(isLocalDevOrigin('https://example.com')).toBe(false);
  });

  test('allows fallback local dev ports outside production', async () => {
    const validator = createCorsOriginValidator('http://localhost:5173', {
      nodeEnv: 'development',
    });

    await expect(validateOrigin(validator, undefined)).resolves.toBe(true);
    await expect(
      validateOrigin(validator, 'http://localhost:5173'),
    ).resolves.toBe(true);
    await expect(
      validateOrigin(validator, 'http://localhost:5174'),
    ).resolves.toBe(true);
    await expect(
      validateOrigin(validator, 'http://127.0.0.1:5174'),
    ).resolves.toBe(true);
    await expect(
      validateOrigin(validator, 'https://evil.example.com'),
    ).resolves.toBe(false);
  });

  test('restricts to configured origins in production', async () => {
    const validator = createCorsOriginValidator('https://sipustaka.example', {
      nodeEnv: 'production',
    });

    await expect(
      validateOrigin(validator, 'https://sipustaka.example/'),
    ).resolves.toBe(true);
    await expect(
      validateOrigin(validator, 'http://localhost:5174'),
    ).resolves.toBe(false);
  });
});
