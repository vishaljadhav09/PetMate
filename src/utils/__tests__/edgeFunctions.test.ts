import { describe, expect, it } from '@jest/globals';
import { LANGUAGES } from '@/i18n/language';
import { ownPhotoId } from '../../../supabase/functions/delete-photos/publicId';
import { pushMessage } from '../../../supabase/functions/send-push/messages';

// BUG-052
describe('push messages', () => {
  it('has different texts in every app language', () => {
    for (const event of ['request', 'accepted', 'declined'] as const) {
      const titles = LANGUAGES.map(({ code }) => pushMessage(event, code).title);
      expect(new Set(titles).size).toBe(LANGUAGES.length);
    }
  });

  it('names the pet, and falls back to English', () => {
    for (const { code } of LANGUAGES) {
      expect(pushMessage('request', code, 'Simba').body).toContain('Simba');
      expect(pushMessage('request', code).body).not.toContain('undefined');
    }
    expect(pushMessage('accepted', 'fr').title).toBe('Request accepted');
  });
});

// BUG-058
describe('ownPhotoId', () => {
  const me = '11111111-1111-4111-8111-111111111111';
  const base = 'https://res.cloudinary.com/kinly/image/upload/';
  const idOf = (url: unknown) => ownPhotoId(url, 'kinly', me);

  it('finds the id of my own photo', () => {
    expect(idOf(`${base}v1700000000/petmate/${me}/abc_1.jpg`)).toBe(`petmate/${me}/abc_1`);
    expect(idOf(`${base}petmate/${me}/abc.jpg`)).toBe(`petmate/${me}/abc`);
  });

  it.each([
    ['another user', `${base}v1/petmate/22222222-2222-4222-8222-222222222222/a.jpg`],
    ['a way out of the folder', `${base}v1/petmate/${me}/../other/a.jpg`],
    ['an encoded path', `${base}v1/petmate/${me}/..%2Fother.jpg`],
    ['another account', `https://res.cloudinary.com/other/image/upload/petmate/${me}/a.jpg`],
    ['extra signed parameters', `${base}petmate/${me}/a&type=private.jpg`],
    ['something else', 42],
  ])('refuses %s', (_name, url) => {
    expect(idOf(url)).toBeNull();
  });
});
