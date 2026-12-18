export function getImageSrc(imageUrl: string) {
  if (imageUrl.startsWith("/uploads/")) {
    return imageUrl.replace(/^\/uploads\//, "/api/uploads/");
  }
  return imageUrl;
}
