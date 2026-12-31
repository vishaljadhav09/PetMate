import { createClient } from 'jsr:@supabase/supabase-js@2';
import { ownPhotoId } from './publicId.ts';

const MAX_PHOTOS = 20;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
};

async function sha1Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function destroyPhoto(cloudName: string, apiKey: string, apiSecret: string, id: string) {
  const timestamp = Math.floor(Date.now() / 1000);
  // Params in alphabetical order. `invalidate` also clears the copies on Cloudinary's CDN.
  const toSign = `invalidate=true&public_id=${id}&timestamp=${timestamp}`;
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: 'POST',
    body: new URLSearchParams({
      invalidate: 'true',
      public_id: id,
      timestamp: String(timestamp),
      api_key: apiKey,
      signature: await sha1Hex(toSign + apiSecret),
    }),
  });
  if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
}

/** Deletes the caller's own pet photos, given as `{ urls }`, unless one of their pets uses them. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401, headers: cors });

  const payload = (await req.json().catch(() => null)) as { urls?: unknown } | null;
  const urls = payload?.urls;
  if (!Array.isArray(urls) || urls.length > MAX_PHOTOS) {
    return new Response('Bad request', { status: 400, headers: cors });
  }

  try {
    const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME');
    const apiKey = Deno.env.get('CLOUDINARY_API_KEY');
    const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET');
    if (!cloudName || !apiKey || !apiSecret) throw new Error('Cloudinary is not configured');

    const { data: pets, error } = await client
      .from('pets')
      .select('photos')
      .eq('owner_id', user.id);
    if (error) throw error;
    const toId = (url: unknown) => ownPhotoId(url, cloudName, user.id);
    const inUse = new Set(pets.flatMap((pet) => (pet.photos as string[]).map(toId)));
    const ids = new Set(urls.map(toId).filter((id) => id !== null && !inUse.has(id)));

    await Promise.all([...ids].map((id) => destroyPhoto(cloudName, apiKey, apiSecret, id!)));
    return new Response(JSON.stringify({ deleted: ids.size }), {
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('delete-photos failed', error);
    return new Response('Could not delete the photos', { status: 500, headers: cors });
  }
});
