import { NextRequest, NextResponse } from 'next/server';
import { generateSoal } from '@/lib/services/ai';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds max

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (text.trim().length < 50) {
      return NextResponse.json(
        { error: 'Text terlalu pendek. Minimal 50 karakter.' },
        { status: 400 }
      );
    }

    // Generate soal using AI
    let soal = [];
    try {
      soal = await generateSoal(text.trim());
    } catch (error) {
      console.error('AI generation error:', error);
      return NextResponse.json(
        {
          raw_text: text,
          soal: [],
          error: error instanceof Error ? error.message : 'AI generation failed',
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      raw_text: text,
      soal,
    });
  } catch (error) {
    console.error('Error in generate-soal endpoint:', error);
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

