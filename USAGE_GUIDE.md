# AI Pentest Coordinator - Complete Usage Guide

## 🎯 Quick Start

### Method 1: Claude Desktop (Recommended for Interactive Use)

1. **Setup MCP Server**
   ```bash
   ./setup.sh
   ```

2. **Configure Claude Desktop**
   - Edit your Claude Desktop config file:
     - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
     - Linux: `~/.config/Claude/claude_desktop_config.json`
     - Windows: `%APPDATA%\Claude\claude_desktop_config.json`

   - Add the MCP server configuration (see `claude_desktop_config.example.json`)

3. **Start LM Studio**
   - Open LM Studio
   - Load a model (recommend: Mistral 7B Instruct or Llama 3 8B)
   - Start the local server (verify it's running at http://localhost:1234)

4. **Use with Claude**
   Open Claude Desktop and start using commands like:

   ```
   Create a pentest session for example.com with comprehensive scope
   ```

   ```
   Get me the AI coordination plan for session pentest_123456
   ```

   ```
   Analyze these subfinder results: [paste results]
   ```

### Method 2: Direct MCP Server

1. **Start the Server**
   ```bash
   npm start
   ```

2. **Send JSON-RPC Requests**
   ```bash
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

### Method 3: n8n Workflow (Best for Automation)

1. **Start Services**
   ```bash
   docker-compose up -d
   ```

2. **Access n8n**
   - Open http://localhost:5678
   - Login (default: admin/changeme)
   - The workflow is auto-imported

3. **Configure Discord Bot** (optional)
   - Create Discord application at https://discord.com/developers
   - Create a bot and copy token
   - Add token to `.env` file
   - Invite bot to your server

4. **Activate Workflow**
   - In n8n, activate the "AI Pentest Coordinator" workflow
   - Test with webhook or Discord command

## 🔧 Detailed Tool Usage

### 1. Creating a Pentest Session

**Purpose**: Initialize a new penetration testing session with AI coordination

**Parameters**:
- `target` (string, required): Domain or IP to test
- `scope` (string, required): `comprehensive`, `focused`, `quick`, or `deep`
- `style` (string, required): `autonomous`, `guided`, or `interactive`
- `expertise` (string, required): `beginner`, `intermediate`, `advanced`, or `expert`

**Example**:
```typescript
create_pentest_session({
  target: "testsite.com",
  scope: "comprehensive",
  style: "guided",
  expertise: "advanced"
})
```

**Response**:
```json
{
  "success": true,
  "sessionId": "pentest_1234567890_abc123",
  "message": "Penetration testing session created successfully",
  "nextStep": "Call get_ai_coordination_plan to generate the testing strategy"
}
```

### 2. Getting AI Coordination Plan

**Purpose**: Generate comprehensive AI-driven testing strategy

**Parameters**:
- `sessionId` (string, required): Session ID from create_pentest_session

**Example**:
```typescript
get_ai_coordination_plan({
  sessionId: "pentest_1234567890_abc123"
})
```

**Response**: Complete testing plan including:
- Target analysis
- Methodology and framework
- Phase-by-phase breakdown
- Suggested commands with priorities
- Educational context
- Coordination strategy

### 3. Getting Next Action

**Purpose**: Get immediate next recommended action from AI

**Parameters**:
- `sessionId` (string, required): Active session ID
- `currentContext` (string, optional): Current situation or context

**Example**:
```typescript
get_next_action({
  sessionId: "pentest_1234567890_abc123",
  currentContext: "Completed subdomain enumeration, found 45 subdomains"
})
```

**Response**:
```json
{
  "success": true,
  "nextAction": {
    "action": "Probe live hosts",
    "command": "cat subdomains.txt | httpx -silent -title -tech-detect",
    "tool": "httpx",
    "reasoning": "Identify which discovered subdomains are actually live",
    "priority": "high",
    "expected_output": "List of live HTTP/HTTPS hosts with titles and technologies"
  }
}
```

### 4. Analyzing Command Results

**Purpose**: Submit command output for AI analysis and get intelligent recommendations

**Parameters**:
- `sessionId` (string, required): Active session ID
- `command` (string, required): The command that was executed
- `output` (string, required): Command output/results
- `exitCode` (number, optional): Exit code (default: 0)

**Example**:
```typescript
analyze_command_results({
  sessionId: "pentest_1234567890_abc123",
  command: "nmap -sV -p- target.com",
  output: `PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 7.4
80/tcp   open  http    Apache 2.4.6
3306/tcp open  mysql   MySQL 5.7`,
  exitCode: 0
})
```

**Response**: AI analysis including:
- Summary of findings
- Significant discoveries
- Potential vulnerabilities
- Recommended next actions
- Follow-up commands

### 5. Recording Findings

**Purpose**: Document security findings with proper classification

**Parameters**:
- `sessionId` (string, required): Active session ID
- `severity` (string, required): `critical`, `high`, `medium`, `low`, or `info`
- `title` (string, required): Brief finding title
- `description` (string, required): Detailed description
- `evidence` (string, optional): Evidence or proof
- `remediation` (string, optional): Remediation steps

**Example**:
```typescript
record_finding({
  sessionId: "pentest_1234567890_abc123",
  severity: "high",
  title: "Exposed MySQL Service",
  description: "MySQL database service exposed on port 3306 with default credentials",
  evidence: "Successfully connected with root:root credentials",
  remediation: "1. Change default credentials\n2. Restrict access to localhost only\n3. Implement firewall rules"
})
```

### 6. Checking Session Status

**Purpose**: Monitor current session progress and statistics

**Example**:
```typescript
get_session_status({
  sessionId: "pentest_1234567890_abc123"
})
```

**Response**:
```json
{
  "success": true,
  "session": {
    "sessionId": "pentest_1234567890_abc123",
    "target": "example.com",
    "currentPhase": "enumeration",
    "status": "active",
    "duration": "2h 35m",
    "statistics": {
      "commandsExecuted": 24,
      "totalFindings": 8,
      "findingsBySeverity": {
        "critical": 0,
        "high": 2,
        "medium": 3,
        "low": 2,
        "info": 1
      }
    }
  }
}
```

### 7. Adapting Strategy

**Purpose**: Request AI to adapt testing strategy based on new information

**Parameters**:
- `sessionId` (string, required): Active session ID
- `reason` (string, required): Reason for adaptation
- `context` (string, optional): Additional context

**Example**:
```typescript
adapt_strategy({
  sessionId: "pentest_1234567890_abc123",
  reason: "WAF detected blocking scans",
  context: "Getting 403 responses with Cloudflare challenge pages"
})
```

**Response**: Updated strategy with:
- Assessment of new situation
- Recommended changes
- Alternative approaches
- New priorities
- Risk considerations

### 8. Generating Reports

**Purpose**: Create comprehensive penetration testing report

**Parameters**:
- `sessionId` (string, required): Session ID to report on
- `format` (string, required): `markdown`, `html`, or `json`

**Example**:
```typescript
generate_report({
  sessionId: "pentest_1234567890_abc123",
  format: "markdown"
})
```

**Response**: Complete report including:
- Executive summary
- Testing timeline
- All findings by severity
- Command history
- Recommendations

### 9. Direct LLM Query

**Purpose**: Ask the AI coordinator custom questions with optional session context

**Parameters**:
- `query` (string, required): Your question
- `sessionId` (string, optional): Session ID for context
- `includeContext` (boolean, optional): Include session context in query

**Example**:
```typescript
query_llm({
  sessionId: "pentest_1234567890_abc123",
  query: "What are the best practices for testing REST APIs for authentication vulnerabilities?",
  includeContext: true
})
```

### 10. Listing Sessions

**Purpose**: View all penetration testing sessions

**Parameters**:
- `status` (string, optional): Filter by `all`, `active`, `paused`, or `completed`

**Example**:
```typescript
list_sessions({
  status: "active"
})
```

## 🎬 Complete Workflow Example

### Scenario: Testing a Web Application

**1. Initialize Session**
```typescript
create_pentest_session({
  target: "webapp.example.com",
  scope: "comprehensive",
  style: "guided",
  expertise: "advanced"
})
// Returns: sessionId = "pentest_1234_abc"
```

**2. Get AI Strategy**
```typescript
get_ai_coordination_plan({
  sessionId: "pentest_1234_abc"
})
// AI generates comprehensive plan with phases and commands
```

**3. Start Reconnaissance**
```typescript
get_next_action({
  sessionId: "pentest_1234_abc"
})
// AI suggests: "subfinder -d webapp.example.com -all -silent"
```

**4. Execute and Analyze**
```bash
# Execute the command
subfinder -d webapp.example.com -all -silent > subdomains.txt
```

```typescript
analyze_command_results({
  sessionId: "pentest_1234_abc",
  command: "subfinder -d webapp.example.com -all -silent",
  output: "api.webapp.example.com\nadmin.webapp.example.com\ntest.webapp.example.com\n...",
  exitCode: 0
})
// AI analyzes results and suggests next steps
```

**5. Continue Testing**
```typescript
get_next_action({
  sessionId: "pentest_1234_abc",
  currentContext: "Found 25 subdomains including interesting ones like admin and api"
})
// AI suggests: "httpx -l subdomains.txt -title -tech-detect -status-code"
```

**6. Document Findings**
```typescript
record_finding({
  sessionId: "pentest_1234_abc",
  severity: "medium",
  title: "Directory Listing Enabled",
  description: "Directory listing is enabled on test.webapp.example.com/uploads",
  evidence: "HTTP 200 with Index of /uploads showing sensitive files",
  remediation: "Disable directory listing in Apache/Nginx configuration"
})
```

**7. Check Progress**
```typescript
get_session_status({
  sessionId: "pentest_1234_abc"
})
// Review current progress and statistics
```

**8. Adapt if Needed**
```typescript
adapt_strategy({
  sessionId: "pentest_1234_abc",
  reason: "Found GraphQL API endpoint",
  context: "Discovered /graphql endpoint that wasn't in original scope"
})
// AI suggests GraphQL-specific testing approach
```

**9. Generate Report**
```typescript
generate_report({
  sessionId: "pentest_1234_abc",
  format: "markdown"
})
// Get comprehensive report of all findings
```

## 🎨 Tips and Best Practices

### 1. Session Management
- Create separate sessions for different targets
- Use descriptive targets (include subdomain if testing specific part)
- Match scope to actual authorization (don't use `comprehensive` if you only have limited scope)

### 2. AI Coordination
- Provide context when getting next actions
- Submit all command results for analysis (even if output seems empty)
- Use `adapt_strategy` when encountering unexpected situations

### 3. Finding Documentation
- Record findings immediately when discovered
- Include specific evidence (URLs, responses, screenshots)
- Be accurate with severity ratings
- Provide actionable remediation steps

### 4. Efficiency
- Let the AI guide the workflow
- Trust the suggested command order (it's optimized)
- Use parallel execution for independent tasks
- Review session status periodically

### 5. LM Studio Optimization
- Use models with instruction-following capabilities
- Adjust temperature in code (lower = more focused, higher = more creative)
- Keep model loaded for faster responses
- Monitor memory usage with larger models

### 6. Security
- Always verify authorization before testing
- Respect scope boundaries
- Don't store sensitive data in findings
- Use local LLM to keep data private

## 🐛 Troubleshooting

### "Session not found"
- Verify sessionId is correct
- Check if session was properly created
- Sessions are in-memory by default (lost on restart)

### "LM Studio connection failed"
- Ensure LM Studio is running
- Verify endpoint URL (http://localhost:1234)
- Check if model is loaded
- Test with: `curl http://localhost:1234/v1/models`

### "AI analysis unavailable"
- Fallback plans are provided automatically
- Check LM Studio console for errors
- Verify model has enough memory
- Try reducing max_tokens in src/index.ts

### "Command execution failed"
- Ensure required tools are installed
- Check command syntax
- Verify you have permissions
- Review tool documentation

## 📚 Additional Resources

- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [LM Studio Documentation](https://lmstudio.ai/docs)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Bug Bounty Methodology](https://github.com/jhaddix/tbhm)

## 🆘 Getting Help

1. Check README.md for setup instructions
2. Review this usage guide thoroughly
3. Check logs: `npm run dev 2>&1 | tee debug.log`
4. Test with MCP Inspector: `npm run inspector`
5. Create an issue on GitHub with details

---

**Happy pentesting! Remember: Always obtain proper authorization before testing. 🔐**
