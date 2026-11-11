import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

let s3ClientInstance: S3Client | null = null;

function getR2Config() {
  return {
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
    publicCdn: (process.env.NEXT_PUBLIC_CLOUDFLARE_CDN_URL || "").replace(/\/$/, ""),
  };
}

function getR2Client(): S3Client | null {
  if (s3ClientInstance) return s3ClientInstance;

  const { endpoint, bucket, accessKeyId, secretAccessKey } = getR2Config();
  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
    console.warn("[r2] Cloudflare R2 credentials not fully configured.");
    return null;
  }

  s3ClientInstance = new S3Client({
    region: "auto",
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return s3ClientInstance;
}

/**
 * Uploads a Buffer to Cloudflare R2 bucket and returns the public CDN URL.
 */
export async function uploadBufferToR2(
  buffer: Buffer,
  key: string,
  contentType = "image/jpeg",
): Promise<string | null> {
  const { bucket, publicCdn } = getR2Config();
  const client = getR2Client();
  if (!client || !bucket || !publicCdn) {
    return null;
  }

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    const publicUrl = `${publicCdn}/${key}`;
    console.log(`[r2] Uploaded to Cloudflare R2: ${publicUrl}`);
    return publicUrl;
  } catch (err) {
    console.error("[r2] Failed to upload buffer to Cloudflare R2:", err);
    return null;
  }
}

/**
 * Downloads an image from a remote URL (or decodes a base64 data URI) and
 * mirrors it to Cloudflare R2 so cover images stay permanently hosted on the CDN.
 * Falls back to the original `imageUrl` if R2 is unconfigured or fails.
 */
export async function mirrorImageToR2(
  imageUrl: string,
  slug: string,
): Promise<string> {
  if (!imageUrl) return imageUrl;

  const { publicCdn } = getR2Config();
  if (publicCdn && imageUrl.startsWith(publicCdn)) {
    return imageUrl;
  }

  const client = getR2Client();
  if (!client) {
    return imageUrl;
  }

  try {
    let buffer: Buffer;
    let contentType = "image/jpeg";

    if (imageUrl.startsWith("data:")) {
      const match = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) return imageUrl;
      contentType = match[1] || "image/png";
      buffer = Buffer.from(match[2], "base64");
    } else {
      const res = await fetch(imageUrl);
      if (!res.ok) {
        throw new Error(`Failed to download remote image: ${res.statusText}`);
      }
      const arrayBuffer = await res.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      contentType = res.headers.get("content-type") || "image/jpeg";
    }

    let ext = "jpg";
    if (contentType.includes("png")) ext = "png";
    else if (contentType.includes("webp")) ext = "webp";
    else if (contentType.includes("gif")) ext = "gif";

    const safeSlug = slug.replace(/[^a-zA-Z0-9-_]/g, "").slice(0, 50) || "cover";
    const key = `blog-covers/${safeSlug}-${Date.now()}.${ext}`;

    const cdnUrl = await uploadBufferToR2(buffer, key, contentType);
    return cdnUrl || imageUrl;
  } catch (err) {
    console.warn("[r2] Mirror upload failed; falling back to original image URL:", err);
    return imageUrl;
  }
}

