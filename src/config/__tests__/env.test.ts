import { describe, expect, it } from '@jest/globals';
import { env, validateEnv } from '../env';

describe('env', () => {
  it('reports what is missing instead of crashing', () => {
    expect(validateEnv()).toHaveLength(2);
    expect(env.isDev).toBe(env.appEnv === 'development');
    expect(env.isProd).toBe(env.appEnv === 'production');
  });
});
