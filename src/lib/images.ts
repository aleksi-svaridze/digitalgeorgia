import { getSupabaseEnv } from "./supabase/env.ts";

export const IMAGE_BUCKET = "listing-images";
export const MAX_IMAGES = 8;

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
// "<user id>/<random id>.jpg". Storage lets each user upload only into the folder with their own id.
const IMAGE_PATH = new RegExp(`^${UUID}/${UUID}\\.jpg$`);

export const isOwnImage = (path: string, userId: string) => IMAGE_PATH.test(path) && path.startsWith(`${userId}/`);

/** Public addresses of a listing's images. Skips anything else a seller may have written to the column directly. */
export function imageUrls(paths: string[] = []) {
  const { url } = getSupabaseEnv();
  return paths
    .filter((path) => IMAGE_PATH.test(path))
    .slice(0, MAX_IMAGES)
    .map((path) => `${url}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`);
}
