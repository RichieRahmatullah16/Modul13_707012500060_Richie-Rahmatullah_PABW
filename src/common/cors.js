/**
 * Normalizes an origin URL by trimming whitespace and trailing slashes.
 *
 * @param {string} origin
 * @returns {string}
 */
export function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, '');
}

/**
 * Parses a comma-separated FRONTEND_URL string into normalized origin strings.
 *
 * @param {string | undefined} rawOrigins
 * @returns {string[]}
 */
export function parseAllowedOrigins(rawOrigins) {
  return (rawOrigins || 'http://localhost:5173')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
}

/**
 * Checks whether an origin is a local HTTP development server origin
 * (e.g. Vite falling back from port 5173 to 5174).
 *
 * @param {string} origin
 * @returns {boolean}
 */
export function isLocalDevOrigin(origin) {
  return /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
}

/**
 * Builds an Express CORS origin callback that permits configured origins
 * and, outside production, local localhost/loopback dev ports.
 *
 * @param {string | undefined} rawOrigins
 * @param {{ nodeEnv?: string }} [options]
 */
export function createCorsOriginValidator(rawOrigins, options = {}) {
  const allowedOrigins = new Set(parseAllowedOrigins(rawOrigins));
  const nodeEnv = options.nodeEnv ?? process.env.NODE_ENV;
  const allowAnyLocalDevOrigin = nodeEnv !== 'production';

  return (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    const normalized = normalizeOrigin(origin);
    const allowed =
      allowedOrigins.has(normalized) ||
      (allowAnyLocalDevOrigin && isLocalDevOrigin(normalized));

    return callback(null, allowed);
  };
}
