import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
} else {
  console.warn("⚠️ Warning: Cloudinary is not fully configured. File uploads will fall back to local disk storage (public/uploads/).");
}

export interface UploadResult {
  secure_url: string;
  public_id: string;
}

/**
 * Robust upload helper. Uploads a buffer to Cloudinary or falls back to saving it on local disk.
 */
export async function uploadBuffer(
  buffer: Buffer, 
  fileName: string, 
  folderName: string = "edustartup"
): Promise<UploadResult> {
  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folderName,
          resource_type: "auto",
          public_id: path.parse(fileName).name.replace(/[^a-zA-Z0-9]/g, "_") + "_" + Date.now(),
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload failed:", error);
            reject(error);
          } else if (result) {
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          } else {
            reject(new Error("Cloudinary returned empty result."));
          }
        }
      );
      uploadStream.end(buffer);
    });
  } else {
    // Local fallback: write to public/uploads
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const filePath = path.join(uploadsDir, safeFileName);
    fs.writeFileSync(filePath, buffer);

    const relativeUrl = `/uploads/${safeFileName}`;
    console.log(`💾 Saved file locally to fallback path: ${relativeUrl}`);
    return {
      secure_url: relativeUrl,
      public_id: safeFileName,
    };
  }
}
