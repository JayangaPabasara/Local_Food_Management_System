export const getImageUrl = (image, baseUrl) => {
  if (!image) return "";
  return image.startsWith("http") ? image : `${baseUrl}/images/${image}`;
};