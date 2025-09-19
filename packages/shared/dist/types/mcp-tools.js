"use strict";
/**
 * MCP Tool Types for DJ Buddy
 * Defines the interfaces for all 5 MCP tools as specified in the implementation plan
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPToolName = void 0;
// Tool names enum
var MCPToolName;
(function (MCPToolName) {
    MCPToolName["COMPOSE_MUSIC"] = "compose_music";
    MCPToolName["EDIT_MUSIC_SECTION"] = "edit_music_section";
    MCPToolName["GENERATE_SFX"] = "generate_sfx";
    MCPToolName["MIXDOWN"] = "mixdown";
    MCPToolName["MANAGE_SESSION"] = "manage_session";
})(MCPToolName || (exports.MCPToolName = MCPToolName = {}));
