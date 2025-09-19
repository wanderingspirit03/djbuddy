#!/bin/bash

# ElevenLabs MCP Server Configuration Script
# This script configures your ElevenLabs agent to use the DJ Buddy MCP server

set -e  # Exit on any error

# Configuration
ELEVENLABS_API_KEY="sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
AGENT_ID="agent_9001k5c7ty80e8482j6xd3swzf26"
MCP_SERVER_URL="http://localhost:3001/elevenlabs-mcp"
API_BASE="https://api.elevenlabs.io/v1"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 ElevenLabs MCP Configuration${NC}"
echo "=================================================="

# Function to check if MCP server is running
check_mcp_server() {
    echo -e "${BLUE}🔌 Testing MCP server connection...${NC}"

    if curl -s --fail "$MCP_SERVER_URL" > /dev/null; then
        echo -e "${GREEN}✅ MCP server is accessible!${NC}"
        return 0
    else
        echo -e "${RED}❌ Cannot connect to MCP server at $MCP_SERVER_URL${NC}"
        echo -e "${YELLOW}⚠️  Please ensure your MCP server is running on localhost:3001${NC}"
        return 1
    fi
}

# Function to create MCP server in ElevenLabs
create_mcp_server() {
    echo -e "${BLUE}🔧 Creating MCP server configuration...${NC}"

    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE/convai/mcp-servers" \
        -H "xi-api-key: $ELEVENLABS_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "config": {
                "url": "'"$MCP_SERVER_URL"'",
                "name": "DJ Buddy Music Production MCP",
                "description": "MCP server providing music composition, editing, sound effects generation, and audio production tools for DJ Buddy application"
            }
        }')

    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')

    if [ "$HTTP_CODE" -eq 201 ]; then
        MCP_SERVER_ID=$(echo "$BODY" | grep -o '"mcp_server_id":"[^"]*"' | cut -d'"' -f4)
        echo -e "${GREEN}✅ MCP server created successfully!${NC}"
        echo -e "   Server ID: $MCP_SERVER_ID"
        echo -e "   Server URL: $MCP_SERVER_URL"
        return 0
    else
        echo -e "${RED}❌ Failed to create MCP server (HTTP $HTTP_CODE)${NC}"
        echo -e "   Response: $BODY"
        return 1
    fi
}

# Function to list MCP servers
list_mcp_servers() {
    echo -e "${BLUE}📋 Listing existing MCP servers...${NC}"

    RESPONSE=$(curl -s -X GET "$API_BASE/convai/mcp-servers" \
        -H "xi-api-key: $ELEVENLABS_API_KEY")

    echo -e "${GREEN}MCP Servers:${NC}"
    echo "$RESPONSE" | jq -r '.[] | "  - \(.name // "Unnamed") (ID: \(.mcp_server_id))\n    URL: \(.config.url // "N/A")"'
}

# Function to get MCP server tools
get_mcp_tools() {
    local server_id="$1"
    echo -e "${BLUE}🔍 Getting tools for MCP server $server_id...${NC}"

    RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API_BASE/convai/mcp-servers/$server_id/tools" \
        -H "xi-api-key: $ELEVENLABS_API_KEY")

    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')

    if [ "$HTTP_CODE" -eq 200 ]; then
        TOOL_COUNT=$(echo "$BODY" | jq length)
        echo -e "${GREEN}✅ Found $TOOL_COUNT tool(s):${NC}"
        echo "$BODY" | jq -r '.[] | "  - \(.name): \(.description // "No description")"'
        return 0
    else
        echo -e "${RED}❌ Failed to get tools (HTTP $HTTP_CODE)${NC}"
        echo -e "   Response: $BODY"
        return 1
    fi
}

# Function to configure tool approvals
configure_approvals() {
    local server_id="$1"
    echo -e "${BLUE}🔐 Configuring tool approval policies...${NC}"

    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE/convai/mcp-servers/$server_id/approval-policies" \
        -H "xi-api-key: $ELEVENLABS_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "approval_policy": {
                "mode": "always_ask"
            }
        }')

    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')

    if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 200 ]; then
        echo -e "${GREEN}✅ Tool approval policy set to: always_ask${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠️  Could not configure approval policy (HTTP $HTTP_CODE)${NC}"
        echo -e "   Response: $BODY"
        return 1
    fi
}

# Function to update agent with MCP server
update_agent() {
    local server_id="$1"
    echo -e "${BLUE}🤖 Updating agent $AGENT_ID to use MCP server...${NC}"

    RESPONSE=$(curl -s -w "\n%{http_code}" -X PATCH "$API_BASE/convai/agents/$AGENT_ID" \
        -H "xi-api-key: $ELEVENLABS_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "mcp_server_ids": ["'"$server_id"'"]
        }')

    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')

    if [ "$HTTP_CODE" -eq 200 ]; then
        echo -e "${GREEN}✅ Agent updated successfully with MCP server!${NC}"
        return 0
    else
        echo -e "${RED}❌ Failed to update agent (HTTP $HTTP_CODE)${NC}"
        echo -e "   Response: $BODY"
        return 1
    fi
}

# Main configuration flow
main() {
    # Check if required tools are available
    if ! command -v curl &> /dev/null || ! command -v jq &> /dev/null; then
        echo -e "${RED}❌ Required tools missing. Please install curl and jq${NC}"
        exit 1
    fi

    # Step 1: Test MCP server connection
    if ! check_mcp_server; then
        exit 1
    fi

    echo ""

    # Step 2: List existing MCP servers
    list_mcp_servers
    echo ""

    # Step 3: Create MCP server configuration
    if create_mcp_server; then
        echo ""

        # Step 4: Get available tools
        get_mcp_tools "$MCP_SERVER_ID"
        echo ""

        # Step 5: Configure tool approvals
        configure_approvals "$MCP_SERVER_ID"
        echo ""

        # Step 6: Update agent
        if update_agent "$MCP_SERVER_ID"; then
            echo ""
            echo -e "${GREEN}🎉 Configuration completed successfully!${NC}"
            echo "=================================================="
            echo -e "Agent ID: ${BLUE}$AGENT_ID${NC}"
            echo -e "MCP Server ID: ${BLUE}$MCP_SERVER_ID${NC}"
            echo -e "MCP Server URL: ${BLUE}$MCP_SERVER_URL${NC}"
            echo ""
            echo -e "${GREEN}Your agent is now configured to use the MCP server tools!${NC}"
            echo -e "${YELLOW}Note: Tool approval is set to 'always_ask' for security.${NC}"
        else
            exit 1
        fi
    else
        exit 1
    fi
}

# Handle command line arguments
case "${1:-}" in
    "test")
        check_mcp_server
        ;;
    "list")
        list_mcp_servers
        ;;
    "configure"|"")
        main
        ;;
    *)
        echo "Usage: $0 [test|list|configure]"
        echo "  test      - Test MCP server connection"
        echo "  list      - List existing MCP servers"
        echo "  configure - Run full configuration (default)"
        exit 1
        ;;
esac