#!/usr/bin/env node

/**
 * Test script for DJ Buddy MCP Server
 * Tests the MCP protocol endpoints to ensure ElevenLabs compatibility
 */

const axios = require('axios');

const MCP_BASE_URL = process.env.MCP_BASE_URL || 'http://localhost:3001/elevenlabs-mcp';

async function testEndpoint(description, method, url, data = null) {
  console.log(`\n🧪 Testing: ${description}`);
  console.log(`📍 ${method} ${url}`);

  try {
    const config = {
      method,
      url,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
      console.log(`📤 Request:`, JSON.stringify(data, null, 2));
    }

    const response = await axios(config);
    console.log(`✅ Status: ${response.status}`);
    console.log(`📥 Response:`, JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    if (error.response) {
      console.log(`📥 Error Response:`, JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

async function runTests() {
  console.log('🎵 DJ Buddy MCP Server Tests');
  console.log('================================');

  const tests = [
    // Basic health check
    {
      description: 'Health Check',
      method: 'GET',
      url: `${MCP_BASE_URL}/health`
    },

    // Server info
    {
      description: 'Server Information',
      method: 'GET',
      url: `${MCP_BASE_URL}/`
    },

    // Tools listing (direct endpoint)
    {
      description: 'Tools List (Direct)',
      method: 'GET',
      url: `${MCP_BASE_URL}/tools`
    },

    // MCP Protocol: Initialize
    {
      description: 'MCP Initialize',
      method: 'POST',
      url: `${MCP_BASE_URL}/`,
      data: {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          clientInfo: { name: 'Test Client', version: '1.0.0' }
        }
      }
    },

    // MCP Protocol: List Tools
    {
      description: 'MCP List Tools',
      method: 'POST',
      url: `${MCP_BASE_URL}/`,
      data: {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list',
        params: {}
      }
    },

    // MCP Protocol: Call Tool (compose_music)
    {
      description: 'MCP Call Tool: compose_music',
      method: 'POST',
      url: `${MCP_BASE_URL}/`,
      data: {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'compose_music',
          arguments: {
            prompt: 'upbeat electronic dance music for testing',
            bpm: 128,
            bars: 4,
            mood: 'energetic'
          }
        }
      }
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const success = await testEndpoint(test.description, test.method, test.url, test.data);
    if (success) {
      passed++;
    } else {
      failed++;
    }

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n📊 Test Summary');
  console.log('================');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed! Your MCP server is ready for ElevenLabs integration.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the server logs and configuration.');
  }
}

// Run the tests
runTests().catch(error => {
  console.error('💥 Test runner failed:', error.message);
  process.exit(1);
});