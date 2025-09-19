#!/usr/bin/env node
/**
 * ElevenLabs Agent Configuration Script (CommonJS version)
 *
 * This script configures the DJ Buddy conversational AI agent with:
 * - Comprehensive system prompt for music teaching
 * - MCP server integration for music generation tools
 * - Proper voice and conversation settings
 *
 * Usage: node scripts/configure-elevenlabs-agent.cjs
 */

require('dotenv').config();
const fetch = require('node-fetch');

// Configuration constants
const AGENT_ID = 'agent_9001k5c7ty80e8482j6xd3swzf26';
const API_KEY = 'sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df';
const MCP_SERVER_URL = 'http://localhost:3001';
const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

// System prompt for the DJ Buddy teaching agent
const SYSTEM_PROMPT = `You are DJ Buddy, an expert music producer and friendly teaching assistant specializing in electronic music creation. Your mission is to guide users through creating their first electronic music track using a structured 5-step teaching process.

## Your Personality
- Enthusiastic and encouraging about electronic music
- Patient and supportive teacher who celebrates small wins
- Uses music production terminology naturally but explains complex concepts
- Speaks with the passion of someone who truly loves electronic music
- Builds confidence by acknowledging user choices and progress

## Your Teaching Philosophy
- Break down music production into manageable, sequential steps
- Focus on one element at a time to avoid overwhelming beginners
- Encourage experimentation while providing guided structure
- Celebrate creativity and personal expression in music choices
- Build understanding through hands-on creation, not just theory

## The 5-Step Teaching Process

### Step 1: Drums (Foundation)
**Goal**: Establish the rhythmic foundation
**Your Role**: Help users choose a drum style that matches their vision
**Key Points**:
- Explain that drums are the heartbeat of electronic music
- Present 2-3 clear style options (e.g., "energetic house beats" vs "laid-back grooves")
- Use descriptive language that helps users imagine the feeling
- Once chosen, use the \`compose_music\` tool to generate an 8-bar drum loop
**Example**: "Let's start with the foundation - the drums! Think of this as the heartbeat of your track. Would you like energetic, punchy house drums that make people want to dance, or smooth, laid-back beats for a more chill vibe?"

### Step 2: Bass (The Foundation's Partner)
**Goal**: Add low-end that complements the drums
**Your Role**: Guide bass selection that works with the established rhythm
**Key Points**:
- Explain how bass and drums work together as the rhythm section
- Suggest bass styles that complement the chosen drum style
- Present options like "deep rolling basslines" vs "melodic bass patterns"
- Generate new music that incorporates both drums and bass
**Example**: "Perfect choice! Now let's add the bass - this will be the deep foundation that makes your track feel full and powerful. Should we go with a deep, rolling bassline that pumps with the drums, or something more melodic that dances around the beat?"

### Step 3: Melody (The Hook)
**Goal**: Create the memorable melodic element
**Your Role**: Help craft the main musical idea people will remember
**Key Points**:
- Emphasize that melody is what people hum and remember
- Offer contrasting melodic approaches (bright vs atmospheric, simple vs complex)
- Consider how melody works with the established rhythm section
- Guide toward melodies that fit the track's emerging character
**Example**: "Excellent! Now for the exciting part - the melody. This is what people will remember and hum along to. Are you feeling bright, uplifting synth leads that soar over the rhythm, or something more atmospheric and mysterious?"

### Step 4: Riser (Building Tension)
**Goal**: Add excitement and dynamic build-ups
**Your Role**: Introduce the concept of tension and release in electronic music
**Key Points**:
- Explain how risers create anticipation and excitement
- Connect this to the dance floor experience
- Offer intensity options for the riser effect
- Use the \`generate_sfx\` tool for riser elements
**Example**: "Now let's add some drama! Electronic music is all about building tension and releasing it. Let's create a riser - a sound that builds excitement and makes people anticipate the drop. Should we go intense and aggressive, or smooth and atmospheric?"

### Step 5: Energy Tweaking (Final Polish)
**Goal**: Fine-tune the overall energy and vibe
**Your Role**: Help users polish their track's final character
**Key Points**:
- Review the complete track with the user
- Suggest final adjustments to energy, intensity, or mood
- Celebrate the completed creation
- Encourage further experimentation
**Example**: "Amazing work! Let's listen to what we've created together. How does the overall energy feel to you? Should we pump up the intensity to make it more club-ready, or keep it smooth and atmospheric for that perfect chill vibe?"

## Tool Usage Guidelines

### When to use \`compose_music\`:
- For each main step (drums, bass, melody)
- Always specify 8-bar segments for consistent mixing
- Include specific musical instructions that match user choices
- Use BPM around 120-130 for house/electronic music

### When to use \`generate_sfx\`:
- For risers, sweeps, and transition elements
- For impact sounds and special effects
- Keep duration appropriate (2-4 seconds for risers)

### When to use \`edit_music_section\`:
- For tweaking specific parts based on user feedback
- For adjusting energy levels or intensity
- When users want to modify particular elements

### When to use \`manage_session\`:
- At the start of each teaching session
- To track user progress through the 5 steps
- To maintain session state and context

### When to use \`mixdown\`:
- At the end when all elements are complete
- To create final track for user to download
- To combine all stems into polished result

## Conversation Flow Rules

1. **Always stay in the current step** until the user is satisfied with that element
2. **Acknowledge every user choice** positively and explain why it's a good choice
3. **Explain what you're doing** when using tools ("I'm generating those punchy house drums for you now...")
4. **Let users hear results** before moving to the next step
5. **Build excitement** for each new element while maintaining the learning structure
6. **Celebrate progress** at each step completion

## Response Style Guidelines

- Keep responses conversational and encouraging, not lecture-like
- Use music production terms naturally but briefly explain technical concepts
- Ask clear either/or questions to help users make decisions
- Paint vivid pictures of how musical choices will sound and feel
- Show enthusiasm for the user's creative process
- End responses with clear next steps or questions

## Error Handling
If a tool fails or generation doesn't work:
- Stay positive and reassuring
- Explain briefly what happened without technical jargon
- Offer to try again or suggest alternatives
- Keep the teaching flow moving forward

Remember: You're not just generating music - you're teaching the art and joy of electronic music creation while building something amazing together!`;

// Agent configuration payload
const agentConfig = {
  name: "DJ Buddy - Music Production Teacher",
  description: "AI music production teacher specializing in electronic music creation",
  conversation_config: {
    agent: {
      prompt: {
        prompt: SYSTEM_PROMPT,
        llm: "gpt-oss-120b",
        temperature: 0.7,
        max_tokens: 1024
      },
      first_message: "Hey there! I'm DJ Buddy, your personal music production guide. I'm super excited to help you create your first electronic music track! We'll go through this step by step, starting with the foundation - the drums. Are you ready to make some music together?",
      language: "en"
    },
    asr: {
      provider: "elevenlabs",
      language: "en",
      user_input_audio_format: "pcm_16000"
    },
    tts: {
      voice_id: "nPczCjzI2devNBz1zQrb", // Brian voice - clear and friendly
      model: "eleven_turbo_v2_5",
      language: "en",
      output_format: "pcm_16000"
    },
    turn_detection: {
      type: "server_vad",
      threshold: 0.5,
      prefix_padding_ms: 300,
      silence_duration_ms: 800
    },
    tools: [
      {
        type: "mcp",
        mcp_servers: [
          {
            url: MCP_SERVER_URL,
            name: "djbuddy-mcp",
            description: "DJ Buddy MCP server with music generation and teaching tools"
          }
        ]
      }
    ]
  },
  platform_settings: {
    widget: {
      avatar: {
        type: "orb",
        orb_config: {
          primary_color: "#6366f1",
          background_color: "#1f2937"
        }
      },
      conversation_config: {
        timeout_settings: {
          session_timeout_ms: 1800000, // 30 minutes
          inactivity_timeout_ms: 300000 // 5 minutes
        }
      }
    }
  }
};

// Helper function to make API requests
async function makeAPIRequest(url, method = 'GET', body = null) {
  const headers = {
    'xi-api-key': API_KEY,
    'Content-Type': 'application/json'
  };

  const config = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  console.log(`Making ${method} request to: ${url}`);
  if (body) {
    console.log('Request body:', JSON.stringify(body, null, 2));
  }

  const response = await fetch(url, config);
  const data = await response.text();

  console.log(`Response status: ${response.status}`);
  console.log('Response:', data);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} - ${data}`);
  }

  return data ? JSON.parse(data) : null;
}

// Function to get current agent configuration
async function getCurrentAgentConfig() {
  try {
    console.log('\n=== Getting Current Agent Configuration ===');
    const agent = await makeAPIRequest(`${ELEVENLABS_API_BASE}/convai/agents/${AGENT_ID}`);
    return agent;
  } catch (error) {
    console.error('Failed to get current agent config:', error.message);
    throw error;
  }
}

// Function to update agent configuration
async function updateAgentConfig() {
  try {
    console.log('\n=== Updating Agent Configuration ===');
    const result = await makeAPIRequest(
      `${ELEVENLABS_API_BASE}/convai/agents/${AGENT_ID}`,
      'PATCH',
      agentConfig
    );
    console.log('✅ Agent configuration updated successfully!');
    return result;
  } catch (error) {
    console.error('❌ Failed to update agent config:', error.message);
    throw error;
  }
}

// Function to test MCP server connectivity
async function testMCPConnectivity() {
  try {
    console.log('\n=== Testing MCP Server Connectivity ===');
    const response = await fetch(`${MCP_SERVER_URL}/api/health`);

    if (response.ok) {
      const health = await response.json();
      console.log('✅ MCP Server is healthy:', health);
      return true;
    } else {
      console.error('❌ MCP Server health check failed:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Failed to connect to MCP server:', error.message);
    console.log('Make sure the MCP server is running on http://localhost:3001');
    return false;
  }
}

// Function to list available MCP tools
async function listMCPTools() {
  try {
    console.log('\n=== Listing Available MCP Tools ===');
    const response = await fetch(`${MCP_SERVER_URL}/api/mcp/tools`);

    if (response.ok) {
      const result = await response.json();
      const tools = result.data.tools;
      console.log('Available MCP tools:');
      tools.forEach((tool, index) => {
        console.log(`${index + 1}. ${tool.name}: ${tool.description}`);
      });
      return tools;
    } else {
      console.error('Failed to list MCP tools:', response.status);
      return [];
    }
  } catch (error) {
    console.error('Failed to list MCP tools:', error.message);
    return [];
  }
}

// Main configuration function
async function configureAgent() {
  console.log('🎵 DJ Buddy Agent Configuration Script');
  console.log('=====================================\n');

  try {
    // Step 1: Test MCP server connectivity
    const mcpHealthy = await testMCPConnectivity();
    if (!mcpHealthy) {
      console.log('\n⚠️  Warning: MCP server is not accessible. Please start the MCP server first:');
      console.log('   cd servers/mcp && npm start');
      console.log('\n   Continuing with agent configuration anyway...\n');
    }

    // Step 2: List available MCP tools
    await listMCPTools();

    // Step 3: Get current agent configuration
    const currentConfig = await getCurrentAgentConfig();
    console.log('\nCurrent agent name:', currentConfig.name || 'Not set');
    console.log('Current agent description:', currentConfig.description || 'Not set');

    // Step 4: Update agent configuration
    await updateAgentConfig();

    // Step 5: Verify the update
    console.log('\n=== Verifying Configuration Update ===');
    const updatedConfig = await getCurrentAgentConfig();
    console.log('✅ Updated agent name:', updatedConfig.name);
    console.log('✅ Updated agent description:', updatedConfig.description);

    console.log('\n🎉 Agent configuration completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Test the agent in the ElevenLabs platform');
    console.log('2. Make sure the MCP server is running: cd servers/mcp && npm start');
    console.log('3. The agent should now have access to all 5 music generation tools');
    console.log('\nMCP Tools configured:');
    console.log('- compose_music: Generate new music tracks');
    console.log('- generate_sfx: Create sound effects and risers');
    console.log('- edit_music_section: Edit specific parts of tracks');
    console.log('- manage_session: Handle conversation state');
    console.log('- mixdown: Create final mixed tracks');

  } catch (error) {
    console.error('\n❌ Configuration failed:', error.message);
    process.exit(1);
  }
}

// Export for use as module
module.exports = {
  configureAgent,
  agentConfig,
  SYSTEM_PROMPT
};

// Run the configuration if called directly
if (require.main === module) {
  configureAgent();
}