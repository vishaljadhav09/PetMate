import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/integrations/supabase';

const PHOTO_WIDTH = 1080;
const CERTIFICATE_WIDTH = 1600;
const JPEG_QUALITY = 0.7;
const CERTIFICATE_BUCKET = 'pet-certificates';
export const CERTIFICATE_URL_SECONDS = 300;

interface CloudinarySignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the Supabase env vars to .env.');
  }
  return supabase;
}

/** Opens the gallery and returns the chosen image's local URI, or `null` if cancelled/denied. */
export async function pickImage(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 1,
  });
  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}

/** Resizes and compresses on the phone to save bandwidth and storage. */
async function compressImage(uri: string, width: number, base64 = false) {
  const rendered = await ImageManipulator.manipulate(uri).resize({ width }).renderAsync();
  return rendered.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG, base64 });
}

function base64ToBytes(base64: string): ArrayBuffer {
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)).buffer;
}

/** Uploads a pet photo to Cloudinary using a signature from the `cloudinary-sign` function. */
export async function uploadPetPhoto(localUri: string): Promise<string> {
  const client = requireSupabase();
  const { uri: compressedUri } = await compressImage(localUri, PHOTO_WIDTH);

  const { data, error } = await client.functions.invoke<CloudinarySignature>('cloudinary-sign');
  if (error || !data) throw error ?? new Error('Could not get an upload signature');

  const form = new FormData();
  form.append('file', { uri: compressedUri, type: 'image/jpeg', name: 'photo.jpg' } as never);
  form.append('api_key', data.apiKey);
  form.append('timestamp', String(data.timestamp));
  form.append('folder', data.folder);
  form.append('signature', data.signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const json = (await response.json()) as CloudinaryUploadResponse;
  if (!response.ok || !json.secure_url) {
    throw new Error(json.error?.message ?? 'Upload failed');
  }
  return json.secure_url;
}

/** Deletes my photos that no pet uses any more. The `delete-photos` function checks both. */
export async function removePetPhotos(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  const { error } = await requireSupabase().functions.invoke('delete-photos', { body: { urls } });
  if (error) throw error;
}

/**
 * Uploads a health/pedigree document to the private bucket. Returns its storage path.
 *
 * Every upload gets a new path: the database drops the verified badge when the path changes, so a
 * replaced document is reviewed again.
 */
export async function uploadCertificate(
  userId: string,
  petId: string,
  localUri: string
): Promise<string> {
  const client = requireSupabase();
  // Take the data from the manipulator: `fetch` on a local file URI fails on Android.
  const { base64 } = await compressImage(localUri, CERTIFICATE_WIDTH, true);
  if (!base64) throw new Error('Could not read the compressed image');
  const bytes = base64ToBytes(base64);

  const path = `${userId}/${petId}-${Date.now()}.jpg`;
  const { error } = await client.storage
    .from(CERTIFICATE_BUCKET)
    .upload(path, bytes, { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}

/** Removes a replaced document. Best effort: a leftover file must not fail the save. */
export async function removeCertificate(path: string): Promise<void> {
  await requireSupabase().storage.from(CERTIFICATE_BUCKET).remove([path]);
}

/** Short-lived link to a document. The server allows it for the owner, or anyone if shared. */
export async function createCertificateUrl(path: string): Promise<string> {
  const { data, error } = await requireSupabase()
    .storage.from(CERTIFICATE_BUCKET)
    .createSignedUrl(path, CERTIFICATE_URL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}
