import { NextRequest, NextResponse } from 'next/server';
import { GenerateSfxParams, GenerateSfxResponse } from '@djbuddy/shared';

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate and construct parameters
    const params: GenerateSfxParams = {
      prompt: body.prompt,
      seconds: body.seconds,
      style: body.style,
      complexity: body.complexity,
      loop: body.loop || false,
    };

    // Validate required fields
    if (!params.prompt || params.prompt.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Prompt is required and must be under 1000 characters',
          },
        },
        { status: 400 }
      );
    }

    if (params.seconds && (params.seconds < 0.1 || params.seconds > 30)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Duration must be between 0.1 and 30 seconds',
          },
        },
        { status: 400 }
      );
    }

    // Forward to MCP server
    const mcpResponse = await fetch(`${MCP_SERVER_URL}/api/tools/generate-sfx`, {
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
            message: 'SFX generation failed',
            details: errorData,
          },
        },
        { status: mcpResponse.status }
      );
    }

    const mcpData = await mcpResponse.json();

    // Return structured response
    const response: GenerateSfxResponse = {
      sfxId: mcpData.sfxId,
      url: mcpData.url,
      duration: mcpData.duration,
      loop: mcpData.loop,
      metadata: {
        prompt: params.prompt,
        complexity: params.complexity || 'medium',
        style: params.style,
      },
    };

    return NextResponse.json({
      success: true,
      data: response,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error in generate-sfx API:', error);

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