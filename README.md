# AI-Orchestrated Penetration Testing Coordinator

A professional MCP (Model Context Protocol) server integrated with LM Studio for AI-coordinated penetration testing workflows.

## 🎯 Overview

This project provides a comprehensive solution for AI-assisted penetration testing, combining:

- **MCP Server**: Professional Model Context Protocol server with specialized pentest tools
- **LM Studio Integration**: Local LLM coordination for privacy and control
- **n8n Workflow**: Automated workflow orchestration with Discord integration
- **Real-time AI Guidance**: Continuous AI coordination throughout the testing process

## 🚀 Features

### MCP Server Tools

1. **Session Management**
   - `create_pentest_session` - Initialize new pentest sessions
   - `get_session_status` - Monitor session progress
   - `list_sessions` - View all sessions

2. **AI Coordination**
   - `get_ai_coordination_plan` - Generate comprehensive testing strategies
   - `get_next_action` - Get immediate next steps
   - `adapt_strategy` - Dynamic strategy adaptation
   - `query_llm` - Direct LLM queries with context

3. **Command Analysis**
   - `analyze_command_results` - AI-powered result analysis
   - Automatic finding identification
   - Intelligent next-step suggestions

4. **Finding Management**
   - `record_finding` - Document security findings
   - Severity classification
   - Evidence tracking

5. **Reporting**
   - `generate_report` - Comprehensive report generation
   - Multiple formats (Markdown, JSON, HTML)
   - Timeline tracking

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- LM Studio with a loaded model
- n8n instance (local or cloud)
- Discord bot (optional, for Discord integration)
- Penetration testing tools (nmap, subfinder, httpx, nuclei, etc.)

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
cd /path/to/workflow.json
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Build the MCP Server

```bash
npm run build
```

### 4. Start LM Studio

1. Open LM Studio
2. Load your preferred model (recommend: Mistral 7B, Llama 3, or similar)
3. Start the local server (default: http://localhost:1234)
4. Verify the endpoint matches your `.env` configuration

## 🎮 Usage

### Method 1: Direct MCP Server Usage

Run the MCP server:

```bash
npm start
# or for development
npm run dev
```

Use with Claude Desktop or any MCP-compatible client by adding to your config:

```json
{
  "mcpServers": {
    "ai-pentest-coordinator": {
      "command": "node",
      "args": ["/path/to/workflow.json/dist/index.js"],
      "env": {
        "LM_STUDIO_ENDPOINT": "http://localhost:1234/v1/chat/completions",
        "LM_STUDIO_API_KEY": "lm-studio"
      }
    }
  }
}
```

### Method 2: n8n Workflow Integration

1. Import the workflow:
   - Open n8n
   - Import `n8n-workflow-improved.json`
   - Configure environment variables in n8n

2. Set up Discord bot (optional):
   - Create a Discord application
   - Add bot token to environment
   - Configure webhook URL

3. Activate the workflow

4. Use Discord commands or HTTP webhooks to trigger

### Method 3: Claude Desktop Integration

The MCP server can be used directly with Claude Desktop:

1. Install the server as shown above
2. Configure in Claude Desktop settings
3. Use natural language commands:
   - "Create a pentest session for example.com"
   - "Get the AI coordination plan for my session"
   - "Analyze these command results..."

## 📖 Example Workflow

### 1. Create a Session

```typescript
// Using MCP tool
create_pentest_session({
  target: "example.com",
  scope: "comprehensive",
  style: "guided",
  expertise: "advanced"
})
```

### 2. Get AI Coordination Plan

```typescript
get_ai_coordination_plan({
  sessionId: "pentest_1234567890_abc123"
})
```

### 3. Get Next Action

```typescript
get_next_action({
  sessionId: "pentest_1234567890_abc123"
})
```

### 4. Execute Commands and Analyze

```bash
# Execute the suggested command
subfinder -d example.com -all -silent
```

```typescript
// Analyze results
analyze_command_results({
  sessionId: "pentest_1234567890_abc123",
  command: "subfinder -d example.com -all -silent",
  output: "sub1.example.com\nsub2.example.com\n...",
  exitCode: 0
})
```

### 5. Record Findings

```typescript
record_finding({
  sessionId: "pentest_1234567890_abc123",
  severity: "high",
  title: "Exposed Admin Panel",
  description: "Admin panel found at admin.example.com without authentication",
  evidence: "HTTP 200 response on /admin with login form",
  remediation: "Implement IP whitelist and strong authentication"
})
```

### 6. Generate Report

```typescript
generate_report({
  sessionId: "pentest_1234567890_abc123",
  format: "markdown"
})
```

## 🏗️ Architecture

```
┌─────────────────┐
│  Discord Bot    │
│  (Optional UI)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   n8n Workflow  │
│  (Orchestrator) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌─────────────────┐
│   MCP Server    │◄────►│   LM Studio     │
│  (Coordinator)  │      │  (Local LLM)    │
└────────┬────────┘      └─────────────────┘
         │
         ▼
┌─────────────────┐
│  Pentest Tools  │
│  (nmap, etc.)   │
└─────────────────┘
```

## 🔧 Configuration

### LM Studio Models

Recommended models for penetration testing coordination:

1. **Mistral 7B Instruct** - Great balance of speed and quality
2. **Llama 3 8B Instruct** - Excellent instruction following
3. **Mixtral 8x7B** - Superior quality for complex analysis
4. **CodeLlama 13B** - Good for command generation

### MCP Server Configuration

Edit `src/index.ts` to customize:

- Session storage (add Redis/Database)
- Additional tools
- AI prompts and temperature settings
- Timeout configurations

### n8n Workflow Customization

The workflow can be extended with:

- Additional notification channels (Slack, Email)
- Automated tool execution
- Result parsing and visualization
- Integration with ticketing systems

## 🔒 Security Considerations

⚠️ **Important Security Notes:**

1. **Authorization**: Always ensure proper authorization before testing targets
2. **Scope**: Respect defined scope boundaries
3. **Data Storage**: Session data stored in memory by default (consider encryption for production)
4. **API Keys**: Never commit `.env` file with real credentials
5. **Network**: Run LM Studio locally to keep data private
6. **Tool Execution**: Implement safeguards for command execution

## 🧪 Testing the MCP Server

### Using MCP Inspector

```bash
npm run inspector
```

This launches the MCP Inspector for interactive testing of all tools.

### Manual Testing

```bash
# Start the server
npm run dev

# In another terminal, send test requests
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
```

## 📊 Monitoring and Logging

The MCP server logs to stderr:

```bash
# View logs in real-time
npm run dev 2>&1 | tee server.log

# Filter for errors
npm run dev 2>&1 | grep ERROR
```

## 🚢 Docker Deployment

```bash
# Build the container
docker build -t ai-pentest-coordinator .

# Run with LM Studio
docker run -d \
  -e LM_STUDIO_ENDPOINT=http://host.docker.internal:1234/v1/chat/completions \
  -v ./results:/app/results \
  ai-pentest-coordinator
```

## 🤝 Contributing

Contributions are welcome! Areas for improvement:

- Additional MCP tools
- More AI prompts and templates
- Integration with other platforms
- Enhanced reporting capabilities
- Database/Redis session storage

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Troubleshooting

### LM Studio Connection Issues

```bash
# Test LM Studio endpoint
curl http://localhost:1234/v1/models

# Check if model is loaded
# Verify CORS settings in LM Studio
```

### MCP Server Not Starting

```bash
# Check TypeScript compilation
npm run build

# Verify dependencies
npm install

# Check Node version
node --version  # Should be 18+
```

### n8n Workflow Errors

- Verify environment variables are set in n8n
- Check MCP server is running
- Review n8n execution logs
- Ensure Discord bot token is valid

## 📚 Resources

- [Model Context Protocol Documentation](https://modelcontextprotocol.io)
- [LM Studio Documentation](https://lmstudio.ai/docs)
- [n8n Documentation](https://docs.n8n.io)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [PTES Technical Guidelines](http://www.pentest-standard.org/index.php/Main_Page)

## 🎓 Educational Use

This tool is designed for:

- ✅ Authorized penetration testing
- ✅ Security research and education
- ✅ CTF competitions
- ✅ Personal learning environments
- ❌ Unauthorized access or testing
- ❌ Malicious activities

**Always obtain proper authorization before testing any systems you don't own.**

---

**Made with ❤️ for the cybersecurity community**
