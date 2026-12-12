export const imageTypes = "image/jpeg,image/png,image/webp,image/gif";

export async function checkImages(files: File[]) {
  if (files.length > 10) throw new Error("Select up to 10 images at a time.");
  for (const file of files) {
    if (!imageTypes.split(",").includes(file.type)) {
      throw new Error("Choose a JPEG, PNG, WebP or GIF image.");
    }
    if (file.size >= 10 * 1024 * 1024) throw new Error("Each image must be under 10 MB.");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
    } catch {
      throw new Error("Cannot read this image. Try exporting it as JPEG or PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export async function uploadError(res: Response) {
  const body = await res.json().catch(() => null);
  return new Error(body?.error || "Image upload failed. Please try again.");
}
