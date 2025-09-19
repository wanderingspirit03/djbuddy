// Quick test of specific exports
const shared = require('./packages/shared/dist/index.js');

console.log('Available exports:');
console.log(Object.keys(shared).sort());

console.log('\nChecking specific types:');
console.log('ConversationStatus:', shared.ConversationStatus);
console.log('MCPToolName:', shared.MCPToolName);
console.log('APIResponse:', shared.APIResponse);
console.log('McpErrorCode:', shared.McpErrorCode);