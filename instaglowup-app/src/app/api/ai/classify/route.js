import { NextResponse } from 'next/server';
import { HfInference } from '@huggingface/inference';

const hf = new HfInference(process.env.HUGGING_FACE_TOKEN);

export async function POST(request) {
  try {
    const { text } = await request.json();
    console.log("Analyzing text:", text);
    
    // Zero-Shot Classification: simple, fast, and free
    const result = await hf.zeroShotClassification({
      model: 'facebook/bart-large-mnli',
      inputs: text,
      parameters: { candidate_labels: ['personal', 'family', 'nature', 'science', 'techno', 'drawing'] }
    });

    // Return the top label (most likely category)
    return NextResponse.json({ category: result.labels[0] });
  } catch (error) {
    return NextResponse.json({ category: 'personal' }); // Fallback
  }
}