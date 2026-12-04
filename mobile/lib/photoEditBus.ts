/** Hand edited photos from the editor screen back to the composer.
 * Module-level singleton: survives navigation, cleared by the consumer.
 */
export type PhotoEditResult = { uri: string; index: number };

let pending: PhotoEditResult[] = [];

export function pushPhotoEdits(results: PhotoEditResult[]) {
  pending = results;
}

export function takePhotoEdits(): PhotoEditResult[] {
  const out = pending;
  pending = [];
  return out;
}
