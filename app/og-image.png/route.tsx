import generateOgImage from "../opengraph-image";

export async function GET() {
  return generateOgImage();
}
