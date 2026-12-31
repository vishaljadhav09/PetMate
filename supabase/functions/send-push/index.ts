import { createClient } from 'jsr:@supabase/supabase-js@2';
import { pushMessage, type PushEvent } from './messages.ts';

interface MatchRequestRow {
  id: string;
  pet_id: string;
  sender_id: string;
  recipient_id: string;
  status: string;
}

interface WebhookPayload {
  type: 'INSERT' | 'UPDATE';
  record: MatchRequestRow;
  old_record: MatchRequestRow | null;
}

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const payload = (await req.json()) as WebhookPayload;
  const r = payload.record;

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  let userId = r.sender_id;
  let event: PushEvent;
  if (payload.type === 'INSERT') {
    userId = r.recipient_id;
    event = 'request';
  } else if (
    payload.old_record?.status !== r.status &&
    (r.status === 'accepted' || r.status === 'declined')
  ) {
    event = r.status;
  } else {
    return new Response('skipped');
  }

  const [{ data: priv }, { data: pet }] = await Promise.all([
    admin
      .from('profile_private')
      .select('push_token, match_alerts, language')
      .eq('id', userId)
      .single(),
    admin.from('pets').select('pet_name').eq('id', r.pet_id).single(),
  ]);
  if (!priv?.push_token) return new Response('no token');
  // The profile switch mutes new invitations; replies to your own requests still arrive.
  if (payload.type === 'INSERT' && !priv.match_alerts) return new Response('muted');

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const expoToken = Deno.env.get('EXPO_ACCESS_TOKEN'); // optional
  if (expoToken) headers['Authorization'] = `Bearer ${expoToken}`;

  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      to: priv.push_token,
      ...pushMessage(event, priv.language, pet?.pet_name),
      sound: 'default',
      data: { requestId: r.id },
    }),
  });
  return new Response(await res.text(), { status: res.status });
});
