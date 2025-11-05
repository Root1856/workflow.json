# Quick Start Guide

Get up and running with AI Pentest Coordinator in 5 minutes!

## ⚡ Prerequisites

Before starting, ensure you have:

- ✅ Node.js 18+ installed ([Download](https://nodejs.org/))
- ✅ LM Studio installed and running ([Download](https://lmstudio.ai/))
- ✅ A loaded model in LM Studio (recommend: Mistral 7B Instruct)
- ✅ Git (for cloning)

## 🚀 5-Minute Setup

### 1. Clone and Setup (1 minute)

```bash
cd /home/user/workflow.json

# Run automated setup
./setup.sh
```

The setup script will:
- ✅ Check Node.js installation
- ✅ Check LM Studio connection
- ✅ Install dependencies
- ✅ Build TypeScript
- ✅ Create necessary directories
- ✅ Provide Claude Desktop configuration

### 2. Configure Environment (1 minute)

Edit `.env` file:

```bash
nano .env  # or use your preferred editor
```

Minimum required configuration:
```bash
LM_STUDIO_ENDPOINT=http://localhost:1234/v1/chat/completions
LM_STUDIO_API_KEY=lm-studio
LM_STUDIO_MODEL=local-model
```

### 3. Test LM Studio Connection (30 seconds)

```bash
# Test LM Studio is accessible
curl http://localhost:1234/v1/models
```

If you see model information, you're good to go! ✅

### 4. Choose Your Interface (2 minutes)

**Option A: Claude Desktop (Recommended)**

1. Add to Claude Desktop config:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`

2. Add this configuration:
   ```json
   {
     "mcpServers": {
       "ai-pentest-coordinator": {
         "command": "node",
         "args": ["/absolute/path/to/workflow.json/dist/index.js"],
         "env": {
           "LM_STUDIO_ENDPOINT": "http://localhost:1234/v1/chat/completions",
           "LM_STUDIO_API_KEY": "lm-studio"
         }
       }
     }
   }
   ```

3. Restart Claude Desktop

**Option B: Direct MCP Server**

```bash
npm start
```

Then send JSON-RPC requests via stdin/stdout.

**Option C: n8n + Discord**

```bash
docker-compose up -d
```

Access n8n at http://localhost:5678 and follow [Discord Setup Guide](DISCORD_SETUP.md).

## 🎮 First Test Run

### Using Claude Desktop

Open Claude and try:

```
Create a pentest session for example.com with comprehensive scope, guided style, and advanced expertise
```

Claude will use the MCP tools to:
1. ✅ Create a new session
2. ✅ Generate AI coordination plan
3. ✅ Suggest first commands
4. ✅ Provide testing guidance

### Using Direct MCP Server

```bash
# Create a session
echo '{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_pentest_session",
    "arguments": {
      "target": "example.com",
      "scope": "comprehensive",
      "style": "guided",
      "expertise": "advanced"
    }
  }
}' | node dist/index.js
```

## ✅ Verify Everything Works

Run these checks:

### 1. MCP Server Health

```bash
# Should show available tools
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js | jq
```

### 2. LM Studio Connection

```bash
# Should return AI response
npm run dev &
sleep 2
echo '{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "query_llm",
    "arguments": {
      "query": "Say hello!"
    }
  }
}' | node dist/index.js
```

### 3. Session Creation

```bash
# Should create session and return sessionId
node dist/index.js << 'EOF'
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_pentest_session",
    "arguments": {
      "target": "test.example.com",
      "scope": "quick",
      "style": "autonomous",
      "expertise": "intermediate"
    }
  }
}
EOF
```

## 🎯 Your First Pentest

Now you're ready! Here's a typical workflow:

### 1. Create Session

```
Create a pentest session for mysite.com with focused scope
```

### 2. Get AI Plan

```
Generate the AI coordination plan for my session
```

### 3. Start Testing

```
Get the next action I should take
```

### 4. Execute Command

Run the suggested command in your terminal:
```bash
subfinder -d mysite.com -all -silent
```

### 5. Analyze Results

```
Analyze these subfinder results: [paste output]
```

### 6. Continue

The AI will suggest next steps. Repeat steps 3-5!

### 7. Generate Report

```
Generate a markdown report for my session
```

## 🐛 Quick Troubleshooting

### "Node not found"
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### "LM Studio connection failed"
1. Open LM Studio
2. Click "Local Server" in sidebar
3. Click "Start Server"
4. Verify URL is http://localhost:1234

### "Cannot find module"
```bash
npm install
npm run build
```

### "Permission denied: ./setup.sh"
```bash
chmod +x setup.sh
./setup.sh
```

### "MCP server not responding"
```bash
# Check if it starts
npm run dev

# View detailed logs
npm run dev 2>&1 | tee debug.log
```

## 📚 Next Steps

Now that you're set up:

1. **Read Usage Guide**: See [USAGE_GUIDE.md](USAGE_GUIDE.md) for detailed tool documentation
2. **Learn Best Practices**: Review README.md for methodology and tips
3. **Setup Discord** (optional): Follow [DISCORD_SETUP.md](DISCORD_SETUP.md)
4. **Customize Prompts**: Edit AI prompts in `src/index.ts`
5. **Add Tools**: Contribute new tools - see [CONTRIBUTING.md](CONTRIBUTING.md)

## 💡 Pro Tips

### Tip 1: Use MCP Inspector

```bash
npm run inspector
```

Provides interactive interface for testing all tools!

### Tip 2: Customize AI Temperature

Edit `src/index.ts` and adjust temperature values:
- Lower (0.1-0.3) = More focused, deterministic
- Higher (0.6-0.9) = More creative, varied

### Tip 3: Session Context

Always provide context when getting next actions:
```
Get next action with context: "Found 50 subdomains, 20 are live"
```

### Tip 4: Save Session IDs

Keep a file with your session IDs:
```bash
echo "mysite.com: pentest_1234567890_abc123" >> sessions.txt
```

### Tip 5: Parallel Testing

Create multiple sessions for different targets:
```
Create session for target1.com
Create session for target2.com
```

## 🎓 Learning Resources

- [MCP Documentation](https://modelcontextprotocol.io/introduction)
- [LM Studio Guide](https://lmstudio.ai/docs)
- [Penetration Testing Methodology](http://www.pentest-standard.org/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)

## 🆘 Getting Help

1. Check [README.md](README.md) - Comprehensive documentation
2. Read [USAGE_GUIDE.md](USAGE_GUIDE.md) - Detailed tool usage
3. Review [Troubleshooting section](#-quick-troubleshooting) above
4. Create GitHub issue with details

## 🎉 You're Ready!

You now have a professional AI-coordinated penetration testing setup!

**Remember:**
- ⚖️ Always get authorization before testing
- 🔒 Use responsibly and ethically
- 📚 Learn continuously
- 🤝 Contribute back to the project

Happy hacking! 🔐

---

**Total setup time: ~5 minutes** ⏱️
