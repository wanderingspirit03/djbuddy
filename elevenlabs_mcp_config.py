#!/usr/bin/env python3
"""
ElevenLabs MCP Server Configuration Script

This script configures an ElevenLabs conversational AI agent to connect
to your local MCP (Model Context Protocol) server.

Requirements:
- ElevenLabs API key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df
- Agent ID: agent_9001k5c7ty80e8482j6xd3swzf26
- MCP Server: http://localhost:3001/elevenlabs-mcp
- Available tools: compose_music, edit_music_section, generate_sfx, mixdown, manage_session
"""

import requests
import json
import sys
from typing import Dict, Any, Optional

# Configuration
ELEVENLABS_API_KEY = "sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
AGENT_ID = "agent_9001k5c7ty80e8482j6xd3swzf26"
MCP_SERVER_URL = "http://localhost:3001/elevenlabs-mcp"
ELEVENLABS_API_BASE = "https://api.elevenlabs.io/v1"

# Headers for API requests
HEADERS = {
    "xi-api-key": ELEVENLABS_API_KEY,
    "Content-Type": "application/json"
}

class ElevenLabsMCPConfig:
    def __init__(self):
        self.mcp_server_id = None

    def create_mcp_server(self) -> Optional[str]:
        """Create MCP server configuration in ElevenLabs workspace"""
        print("🔧 Creating MCP server configuration...")

        payload = {
            "config": {
                "url": MCP_SERVER_URL,
                "name": "DJ Buddy Music Production MCP",
                "description": "MCP server providing music composition, editing, sound effects generation, and audio production tools for DJ Buddy application"
            }
        }

        try:
            response = requests.post(
                f"{ELEVENLABS_API_BASE}/convai/mcp-servers",
                headers=HEADERS,
                json=payload
            )

            if response.status_code == 201:
                result = response.json()
                self.mcp_server_id = result.get("mcp_server_id")
                print(f"✅ MCP server created successfully!")
                print(f"   Server ID: {self.mcp_server_id}")
                print(f"   Server URL: {MCP_SERVER_URL}")
                return self.mcp_server_id
            else:
                print(f"❌ Failed to create MCP server: {response.status_code}")
                print(f"   Response: {response.text}")
                return None

        except Exception as e:
            print(f"❌ Error creating MCP server: {str(e)}")
            return None

    def list_mcp_servers(self) -> None:
        """List all MCP servers in the workspace"""
        print("📋 Listing existing MCP servers...")

        try:
            response = requests.get(
                f"{ELEVENLABS_API_BASE}/convai/mcp-servers",
                headers=HEADERS
            )

            if response.status_code == 200:
                servers = response.json()
                print(f"Found {len(servers)} MCP server(s):")
                for i, server in enumerate(servers, 1):
                    print(f"   {i}. {server.get('name', 'Unnamed')} (ID: {server.get('mcp_server_id')})")
                    print(f"      URL: {server.get('config', {}).get('url', 'N/A')}")
            else:
                print(f"❌ Failed to list MCP servers: {response.status_code}")

        except Exception as e:
            print(f"❌ Error listing MCP servers: {str(e)}")

    def get_mcp_server_tools(self, server_id: str) -> Optional[list]:
        """Get available tools from MCP server"""
        print(f"🔍 Getting tools for MCP server {server_id}...")

        try:
            response = requests.get(
                f"{ELEVENLABS_API_BASE}/convai/mcp-servers/{server_id}/tools",
                headers=HEADERS
            )

            if response.status_code == 200:
                tools = response.json()
                print(f"✅ Found {len(tools)} tool(s):")
                for tool in tools:
                    print(f"   - {tool.get('name')}: {tool.get('description', 'No description')}")
                return tools
            else:
                print(f"❌ Failed to get tools: {response.status_code}")
                print(f"   Response: {response.text}")
                return None

        except Exception as e:
            print(f"❌ Error getting tools: {str(e)}")
            return None

    def configure_tool_approvals(self, server_id: str, approval_mode: str = "always_ask") -> bool:
        """Configure tool approval policies for the MCP server"""
        print(f"🔐 Configuring tool approval policies...")

        # Available approval modes:
        # - "always_ask": Maximum security, asks permission for each tool use
        # - "fine_grained": Individual tool-level approval settings
        # - "no_approval": Tools can run automatically without approval

        payload = {
            "approval_policy": {
                "mode": approval_mode
            }
        }

        try:
            response = requests.post(
                f"{ELEVENLABS_API_BASE}/convai/mcp-servers/{server_id}/approval-policies",
                headers=HEADERS,
                json=payload
            )

            if response.status_code in [200, 201]:
                print(f"✅ Tool approval policy set to: {approval_mode}")
                return True
            else:
                print(f"❌ Failed to set approval policy: {response.status_code}")
                print(f"   Response: {response.text}")
                return False

        except Exception as e:
            print(f"❌ Error setting approval policy: {str(e)}")
            return False

    def update_agent_with_mcp_server(self, server_id: str) -> bool:
        """Update the agent to use the MCP server"""
        print(f"🤖 Updating agent {AGENT_ID} to use MCP server...")

        # First, get the current agent configuration
        try:
            response = requests.get(
                f"{ELEVENLABS_API_BASE}/convai/agents/{AGENT_ID}",
                headers=HEADERS
            )

            if response.status_code != 200:
                print(f"❌ Failed to get agent details: {response.status_code}")
                return False

            agent_data = response.json()

            # Update agent with MCP server
            update_payload = {
                "mcp_server_ids": [server_id]  # Add the MCP server to the agent
            }

            response = requests.patch(
                f"{ELEVENLABS_API_BASE}/convai/agents/{AGENT_ID}",
                headers=HEADERS,
                json=update_payload
            )

            if response.status_code == 200:
                print(f"✅ Agent updated successfully with MCP server!")
                return True
            else:
                print(f"❌ Failed to update agent: {response.status_code}")
                print(f"   Response: {response.text}")
                return False

        except Exception as e:
            print(f"❌ Error updating agent: {str(e)}")
            return False

    def test_connection(self) -> bool:
        """Test connection to the MCP server"""
        print("🔌 Testing MCP server connection...")

        try:
            response = requests.get(MCP_SERVER_URL, timeout=10)
            if response.status_code == 200:
                print("✅ MCP server is accessible!")
                return True
            else:
                print(f"⚠️  MCP server returned status: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            print("❌ Cannot connect to MCP server. Is it running?")
            return False
        except Exception as e:
            print(f"❌ Error testing connection: {str(e)}")
            return False

    def run_full_configuration(self) -> bool:
        """Run the complete configuration process"""
        print("🚀 Starting ElevenLabs MCP Configuration")
        print("=" * 50)

        # Step 1: Test MCP server connection
        if not self.test_connection():
            print("\n❌ Configuration failed: MCP server not accessible")
            return False

        # Step 2: List existing MCP servers
        self.list_mcp_servers()
        print()

        # Step 3: Create MCP server configuration
        server_id = self.create_mcp_server()
        if not server_id:
            print("\n❌ Configuration failed: Could not create MCP server")
            return False

        print()

        # Step 4: Get available tools
        tools = self.get_mcp_server_tools(server_id)
        if not tools:
            print("\n⚠️  Warning: No tools found on MCP server")

        print()

        # Step 5: Configure tool approvals (recommended: always_ask for security)
        if not self.configure_tool_approvals(server_id, "always_ask"):
            print("\n⚠️  Warning: Could not configure tool approvals")

        print()

        # Step 6: Update agent with MCP server
        if not self.update_agent_with_mcp_server(server_id):
            print("\n❌ Configuration failed: Could not update agent")
            return False

        print("\n🎉 Configuration completed successfully!")
        print("=" * 50)
        print(f"Agent ID: {AGENT_ID}")
        print(f"MCP Server ID: {server_id}")
        print(f"MCP Server URL: {MCP_SERVER_URL}")
        print(f"Available Tools: {len(tools) if tools else 0}")
        print("\nYour agent is now configured to use the MCP server tools!")

        return True

def main():
    """Main function to run the configuration"""
    config = ElevenLabsMCPConfig()

    if len(sys.argv) > 1:
        command = sys.argv[1].lower()

        if command == "list":
            config.list_mcp_servers()
        elif command == "test":
            config.test_connection()
        elif command == "configure":
            config.run_full_configuration()
        else:
            print("Usage: python elevenlabs_mcp_config.py [list|test|configure]")
    else:
        # Run full configuration by default
        config.run_full_configuration()

if __name__ == "__main__":
    main()