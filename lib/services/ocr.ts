export interface OCRResult {
  text: string;
  confidence: number;
}

/**
 * Extract text from image using Tesseract.js OCR
 * Supports Indonesian and English
 * Uses dynamic import for better Next.js compatibility
 */
export async function ocrImage(imageBuffer: Buffer): Promise<OCRResult> {
  // Dynamic import to avoid SSR issues
  const tesseract = await import('tesseract.js');
  const { createWorker } = tesseract;
  
  // Create worker - tesseract.js will auto-detect server-side
  const worker = await createWorker('ind+eng', 1, {
    logger: (m: any) => {
      // Suppress verbose logging in production
      if (process.env.NODE_ENV === 'development') {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      }
    },
  });
  
  try {
    const { data } = await worker.recognize(imageBuffer);
    
    return {
      text: data.text,
      confidence: data.confidence || 0,
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  } finally {
    await worker.terminate();
  }
}

/**
 * Process multiple images and combine OCR results
 */
export async function ocrMultipleImages(
  imageBuffers: Buffer[]
): Promise<OCRResult> {
  const results = await Promise.all(
    imageBuffers.map((buffer) => ocrImage(buffer))
  );

  const combinedText = results
    .map((result) => result.text)
    .filter((text) => text.trim().length > 0)
    .join('\n\n');

  const avgConfidence =
    results.reduce((sum, r) => sum + r.confidence, 0) / results.length;

  return {
    text: combinedText,
    confidence: avgConfidence,
  };
}

