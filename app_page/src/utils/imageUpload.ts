import { app } from '../firebase';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB input limit

// Data-URL fallbacks are stored inline in the tournament document, which also holds teams,
// fixtures and audit logs under Firestore's 1 MB document cap, so keep them small.
// (firestore.rules caps any single data URL at 400,000 chars.)
const MAX_DATA_URL_LENGTH: Record<'logo' | 'banner', number> = {
  logo: 150_000,
  banner: 300_000,
};
const MIN_QUALITY = 0.4;
const MIN_WIDTH = 160;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => resolve(img);
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File, maxWidth: number, maxLength: number): Promise<string> {
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context unavailable for image compression.');
  }

  // Lower JPEG quality first, then shrink dimensions, until the data URL fits the budget.
  let width = Math.min(img.width, maxWidth);
  while (width >= MIN_WIDTH) {
    const scale = width / img.width;
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (let quality = 0.82; quality >= MIN_QUALITY; quality -= 0.14) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= maxLength) return dataUrl;
    }
    width = Math.floor(width * 0.75);
  }
  throw new Error('Image is too large even after compression. Please choose a smaller image.');
}

/**
 * Validates and uploads a tournament logo or banner image to Firebase Storage,
 * falling back to a compressed JPEG Data URL if Firebase Storage is not enabled.
 */
export async function uploadTournamentImage(
  tournamentId: string,
  file: File,
  type: 'logo' | 'banner'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WEBP, etc.).');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image size must be 5 MB or smaller.');
  }

  try {
    const safeExt = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'jpg';
    // Loaded on demand so the Storage SDK stays out of the spectator bundle.
    const { getStorage, ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
    const storageRef = ref(getStorage(app), `tournaments/${tournamentId}/${type}_${Date.now()}.${safeExt}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  } catch (storageErr) {
    console.warn('Firebase Storage upload unavailable, using compressed image fallback:', storageErr);
    const maxWidth = type === 'logo' ? 512 : 1280;
    return await compressImageToDataUrl(file, maxWidth, MAX_DATA_URL_LENGTH[type]);
  }
}
