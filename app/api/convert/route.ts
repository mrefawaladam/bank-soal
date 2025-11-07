import { NextRequest, NextResponse } from 'next/server';
import { ocrMultipleImages } from '@/lib/services/ocr';
import { generateSoal } from '@/lib/services/ai';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds max

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files uploaded' },
        { status: 400 }
      );
    }

    // Validate file types and sizes
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.name}. Only JPG, JPEG, PNG allowed.` },
          { status: 400 }
        );
      }
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: `File too large: ${file.name}. Max size is 5MB.` },
          { status: 400 }
        );
      }
    }

    // Convert files to buffers
    const imageBuffers = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        return Buffer.from(arrayBuffer);
      })
    );

    // Step 1: OCR - Extract text from images
    const ocrResult = await ocrMultipleImages(imageBuffers);

    if (!ocrResult.text || ocrResult.text.trim().length === 0) {
      return NextResponse.json(
        {
          error: 'OCR failed: No text extracted from images',
          raw_text: '',
          soal: [],
        },
        { status: 200 }
      );
    }

    // Step 2: Generate soal using AI
    let soal = [];
    try {
      soal = await generateSoal(ocrResult.text);
    } catch (error) {
      console.error('AI generation error:', error);
      // Return OCR result even if AI fails
      return NextResponse.json(
        {
          raw_text: ocrResult.text,
          soal: [],
          error: error instanceof Error ? error.message : 'AI generation failed',
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      raw_text: ocrResult.text,
      soal,
      confidence: ocrResult.confidence,
    });
  } catch (error) {
    console.error('Error in convert endpoint:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal server error',
        raw_text: '',
        soal: [],
      },
      { status: 500 }
    );
  }
}

