/**
 * The Cloudinary id of a photo URL, or `null` unless the file is directly in this user's own
 * folder (`petmate/<user id>/`, where `cloudinary-sign` uploads). Nothing else may be deleted.
 */
export function ownPhotoId(url: unknown, cloudName: string, userId: string): string | null {
  if (typeof url !== 'string') return null;
  const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
  if (!url.startsWith(prefix)) return null;
  const match = /^(?:v\d+\/)?petmate\/([0-9a-f-]+)\/([\w-]+)\.\w+$/i.exec(url.slice(prefix.length));
  return match && match[1] === userId ? `petmate/${userId}/${match[2]}` : null;
}
