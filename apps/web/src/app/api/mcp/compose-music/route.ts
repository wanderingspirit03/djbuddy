import { NextRequest, NextResponse } from 'next/server';
import { ComposeMusicParams, ComposeMusicResponse } from '@djbuddy/shared';

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body against schema
    const params: ComposeMusicParams = {
      prompt: body.prompt,
      mood: body.mood,
      bpm: body.bpm,
      key: body.key,
      bars: body.bars || 8,
      seed: body.seed,
      vocals: body.vocals || false,
      intensity: body.intensity || 0.7,
      style: body.style,
    };

    // Validate required fields
    if (!params.prompt || params.prompt.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Prompt is required and must be under 2000 characters',
          },
        },
        { status: 400 }
      );
    }

    // Additional validation for BPM range
    if (params.bpm && (params.bpm < 60 || params.bpm > 200)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'BPM must be between 60 and 200',
          },
        },
        { status: 400 }
      );
    }

    // Forward to MCP server
    const mcpResponse = await fetch(`${MCP_SERVER_URL}/api/mcp/tools/compose_music`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MCP_API_KEY || ''}`,
      },
      body: JSON.stringify(params),
    });

    if (!mcpResponse.ok) {
      const errorData = await mcpResponse.text();
      console.error('MCP server error:', errorData);

      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MCP_ERROR',
            message: 'Music generation failed',
            details: errorData,
          },
        },
        { status: mcpResponse.status }
      );
    }

    const mcpData = await mcpResponse.json();

    // Return structured response
    const response: ComposeMusicResponse = {
      trackId: mcpData.trackId,
      streamUrl: mcpData.streamUrl,
      meta: {
        duration: mcpData.meta.duration,
        bpm: mcpData.meta.bpm,
        key: mcpData.meta.key,
        bars: mcpData.meta.bars,
        mood: mcpData.meta.mood || params.mood,
        style: mcpData.meta.style || params.style,
      },
    };

    return NextResponse.json({
      success: true,
      data: response,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error in compose-music API:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error',
        },
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST requests are allowed',
      },
    },
    { status: 405 }
  );
}