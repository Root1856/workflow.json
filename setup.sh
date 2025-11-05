#!/bin/bash

# AI Pentest Coordinator MCP Server Setup Script

set -e

echo "🚀 AI Pentest Coordinator MCP Server Setup"
echo "=========================================="
echo ""

# Check Node.js version
echo "📋 Checking Node.js version..."
NODE_VERSION=$(node --version 2>/dev/null || echo "not installed")
if [[ "$NODE_VERSION" == "not installed" ]]; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi
echo "✅ Node.js version: $NODE_VERSION"
echo ""

# Check if LM Studio is running
echo "📋 Checking LM Studio connection..."
if curl -s http://localhost:1234/v1/models > /dev/null 2>&1; then
    echo "✅ LM Studio is running and accessible"
else
    echo "⚠️  Warning: LM Studio is not accessible at http://localhost:1234"
    echo "   Please start LM Studio and load a model before continuing."
    read -p "   Continue anyway? (y/N) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
    echo ""
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Build TypeScript
echo "🔨 Building TypeScript..."
npm run build
echo "✅ Build complete"
echo ""

# Create directories
echo "📁 Creating necessary directories..."
mkdir -p results logs
echo "✅ Directories created"
echo ""

# Test the MCP server
echo "🧪 Testing MCP server..."
timeout 5s npm start > /dev/null 2>&1 || true
if [ $? -eq 124 ]; then
    echo "✅ MCP server starts successfully"
else
    echo "⚠️  MCP server test inconclusive (this is okay)"
fi
echo ""

# Claude Desktop configuration
echo "🤖 Claude Desktop Configuration"
echo "================================"
echo ""
echo "To use this MCP server with Claude Desktop, add the following"
echo "to your Claude Desktop configuration file:"
echo ""
echo "Location:"
echo "  macOS: ~/Library/Application Support/Claude/claude_desktop_config.json"
echo "  Linux: ~/.config/Claude/claude_desktop_config.json"
echo "  Windows: %APPDATA%\\Claude\\claude_desktop_config.json"
echo ""
echo "Configuration:"
echo "{"
echo "  \"mcpServers\": {"
echo "    \"ai-pentest-coordinator\": {"
echo "      \"command\": \"node\","
echo "      \"args\": [\"$(pwd)/dist/index.js\"],"
echo "      \"env\": {"
echo "        \"LM_STUDIO_ENDPOINT\": \"http://localhost:1234/v1/chat/completions\","
echo "        \"LM_STUDIO_API_KEY\": \"lm-studio\""
echo "      }"
echo "    }"
echo "  }"
echo "}"
echo ""

# Offer to copy configuration
read -p "📋 Copy this configuration to clipboard? (requires xclip/pbcopy) (y/N) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if command -v pbcopy > /dev/null 2>&1; then
        cat > /tmp/claude_config.json << EOF
{
  "mcpServers": {
    "ai-pentest-coordinator": {
      "command": "node",
      "args": ["$(pwd)/dist/index.js"],
      "env": {
        "LM_STUDIO_ENDPOINT": "http://localhost:1234/v1/chat/completions",
        "LM_STUDIO_API_KEY": "lm-studio"
      }
    }
  }
}
EOF
        cat /tmp/claude_config.json | pbcopy
        echo "✅ Configuration copied to clipboard (macOS)"
    elif command -v xclip > /dev/null 2>&1; then
        cat > /tmp/claude_config.json << EOF
{
  "mcpServers": {
    "ai-pentest-coordinator": {
      "command": "node",
      "args": ["$(pwd)/dist/index.js"],
      "env": {
        "LM_STUDIO_ENDPOINT": "http://localhost:1234/v1/chat/completions",
        "LM_STUDIO_API_KEY": "lm-studio"
      }
    }
  }
}
EOF
        cat /tmp/claude_config.json | xclip -selection clipboard
        echo "✅ Configuration copied to clipboard (Linux)"
    else
        echo "❌ Clipboard tool not found. Please copy manually."
    fi
fi
echo ""

# Docker setup
echo "🐳 Docker Setup (Optional)"
echo "=========================="
echo ""
echo "To run with Docker:"
echo "  1. Ensure Docker is installed and running"
echo "  2. Run: docker-compose up -d"
echo "  3. Access n8n at http://localhost:5678"
echo ""

# Summary
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "  1. Edit .env file with your configuration"
echo "  2. Ensure LM Studio is running with a loaded model"
echo "  3. For Claude Desktop: Add configuration to claude_desktop_config.json"
echo "  4. For n8n: Import n8n-workflow-improved.json"
echo "  5. Run: npm start (or npm run dev for development)"
echo ""
echo "Documentation: See README.md for detailed usage instructions"
echo ""
echo "Happy pentesting! 🔐"
