import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { HfInference } from '@huggingface/inference';
import sharp from 'sharp';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const hf = new HfInference(process.env.HUGGING_FACE_TOKEN);

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const isGhibli = formData.get('ghibli') === 'true'; 

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    let buffer = Buffer.from(arrayBuffer);

    // =========================================
    // 🎨 FEATURE: ROBUST AI (Try A -> Then B)
    // =========================================
    if (isGhibli) {
      console.log("🎨 AI Request Started...");
      let aiSuccess = false;

      // --- PLAN A: Stability AI (Official Model - High Reliability) ---
      if (!aiSuccess) {
          try {
            console.log("👉 Trying Plan A: Stability AI 2.1...");
            const blob = await hf.imageToImage({
              model: 'stabilityai/stable-diffusion-2-1', 
              inputs: new Blob([buffer]),
              parameters: {
                prompt: "anime style, studio ghibli, hayao miyazaki, vibrant colors, magical, high quality, highly detailed",
                negative_prompt: "photorealistic, ugly, blurry, low quality, distorted, dark, horror, real photo",
                strength: 0.75, 
                guidance_scale: 8.0,
              },
            });
            buffer = Buffer.from(await blob.arrayBuffer());
            aiSuccess = true;
            console.log("✅ Plan A Worked!");
          } catch (e) {
            console.error("⚠️ Plan A Failed:", e.message);
          }
      }

      // --- PLAN B: CompVis (The "Old Faithful" Backup) ---
      if (!aiSuccess) {
          try {
            console.log("👉 Trying Plan B: CompVis 1.4...");
            const blob = await hf.imageToImage({
              model: 'CompVis/stable-diffusion-v1-4', 
              inputs: new Blob([buffer]),
              parameters: {
                prompt: "ghibli style, anime",
                negative_prompt: "real photo",
                strength: 0.7, 
              },
            });
            buffer = Buffer.from(await blob.arrayBuffer());
            aiSuccess = true;
            console.log("✅ Plan B Worked!");
          } catch (e) {
            console.error("⚠️ Plan B Failed:", e.message);
          }
      }

      if (!aiSuccess) {
        console.log("❌ All AI models busy. Uploading original image.");
      }
    }

    // =========================================
    // ✨ FEATURE: AUTO MAGIC EDIT (Sharp)
    // =========================================
    // This runs on your server, so it NEVER fails.
    console.log("✨ Applying Auto-Magic Edit...");
    const enhancedBuffer = await sharp(buffer)
      .modulate({ brightness: 1.1, saturation: 1.25 }) 
      .resize({ width: 1080, withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();

    // =========================================
    // ☁️ AWS UPLOAD
    // =========================================
    const fileName = `posts/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
    
    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileName,
      Body: enhancedBuffer,
      ContentType: 'image/jpeg',
    }));

    const publicUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    return NextResponse.json({ success: true, url: publicUrl });

  } catch (error) {
    console.error('🚨 SERVER ERROR:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}