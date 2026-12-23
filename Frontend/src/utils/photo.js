const SIZE = 256;

// Crops a picture to a centred square and shrinks it to a small JPEG. Drawing it
// again also drops hidden details such as where the photo was taken.
export async function toProfilePhoto(file) {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  context.fillStyle = "#FFFFFF"; // JPEG has no transparency
  context.fillRect(0, 0, SIZE, SIZE);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Couldn't read the photo"))), "image/jpeg", 0.85);
  });
}
