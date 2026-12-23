import { describe, expect, it } from 'vitest';
import { USER_AGENT, mainApiHeaders } from '../src/sync/station-sync.js';

describe('main API headers', () => {
  it('names the service and sends the key when one is set', () => {
    expect(mainApiHeaders('af_service')).toEqual({
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
      'X-API-Key': 'af_service',
    });
    expect(USER_AGENT.startsWith('airframes-coverage/')).toBe(true);
  });

  it('sends no key header without a key', () => {
    expect(mainApiHeaders('')).not.toHaveProperty('X-API-Key');
  });
});
