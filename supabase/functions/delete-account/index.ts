import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';

const CERTIFICATE_BUCKET = 'pet-certificates';
const PAGE_SIZE = 100;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
};

/** Files are not covered by the database cascade, so remove the user's folder first. */
async function deleteCertificates(admin: SupabaseClient, userId: string) {
  const bucket = admin.storage.from(CERTIFICATE_BUCKET);
  while (true) {
    const { data: files, error } = await bucket.list(userId, { limit: PAGE_SIZE });
    if (error) throw error;
    if (files.length === 0) return;
    const { data: removed, error: removeError } = await bucket.remove(
      files.map((file) => `${userId}/${file.name}`)
    );
    if (removeError) throw removeError;
    // Nothing removed means the next pass would list the same files forever.
    if (removed.length === 0) throw new Error('Certificates could not be removed');
  }
}

/** Deletes everything under `petmate/<user id>/`, the folder `cloudinary-sign` uploads to. */
async function deletePhotos(userId: string) {
  const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME');
  const apiKey = Deno.env.get('CLOUDINARY_API_KEY');
  const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET');
  if (!cloudName || !apiKey || !apiSecret) throw new Error('Cloudinary is not configured');

  let cursor: string | undefined;
  do {
    const params = new URLSearchParams({ prefix: `petmate/${userId}/` });
    if (cursor) params.set('next_cursor', cursor);
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload?${params}`,
      { method: 'DELETE', headers: { Authorization: `Basic ${btoa(`${apiKey}:${apiSecret}`)}` } }
    );
    if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
    cursor = ((await response.json()) as { next_cursor?: string }).next_cursor;
  } while (cursor);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } }
  );
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401, headers: cors });

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
  try {
    // Files first: once the user is gone they could not sign in to try again.
    await deleteCertificates(admin, user.id);
    await deletePhotos(user.id);
    const { error } = await admin.auth.admin.deleteUser(user.id); // cascades to all PetMate tables
    if (error) throw error;
  } catch (error) {
    console.error('delete-account failed', error);
    return new Response('Could not delete the account', { status: 500, headers: cors });
  }

  return new Response(JSON.stringify({ deleted: true }), {
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
});
