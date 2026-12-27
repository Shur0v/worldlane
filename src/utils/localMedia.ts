import type { ImageSize } from '@/src/data/imagePositions';
import { validateImages } from './submissionValidation';

export function readImageSize(src: string): Promise<ImageSize> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([image.naturalWidth, image.naturalHeight]);
    image.onerror = () => reject(Error('This image could not be opened.'));
    image.src = src;
  });
}

export async function previewImages(files: File[]) {
  const error = validateImages(files);
  if (error) throw Error(error);
  const urls = files.map(file => URL.createObjectURL(file));
  try {
    return await Promise.all(files.map(async (file, index) => {
      const src = urls[index];
      const [width, height] = await readImageSize(src);
      return { src, name: file.name, width, height, id: crypto.randomUUID(), size: file.size };
    }));
  } catch (error) {
    urls.forEach(url => URL.revokeObjectURL(url));
    throw error;
  }
}
