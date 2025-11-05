# Discord Bot Setup Guide

This guide will help you set up a Discord bot to use with the AI Pentest Coordinator through n8n.

## 🎯 Overview

The Discord integration allows you to:
- Trigger penetration tests via Discord slash commands
- Receive AI coordination plans and guidance in Discord
- Monitor testing progress in real-time
- Collaborate with team members

## 🚀 Setting Up Your Discord Bot

### Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give it a name (e.g., "AI Pentest Coordinator")
4. Click "Create"

### Step 2: Create Bot User

1. In your application, go to the "Bot" section
2. Click "Add Bot"
3. Click "Yes, do it!"
4. Customize bot settings:
   - **Username**: Choose a descriptive name
   - **Icon**: Upload a professional icon (optional)
   - **Public Bot**: Turn OFF (for private use)
   - **Requires OAuth2 Code Grant**: Leave OFF

### Step 3: Get Bot Token

1. In the "Bot" section, under "Token"
2. Click "Reset Token" (or "Copy" if it's shown)
3. **Save this token securely** - you'll need it later
4. ⚠️ Never share this token publicly!

### Step 4: Configure Bot Permissions

1. Go to "OAuth2" → "URL Generator"
2. Select scopes:
   - ✅ `bot`
   - ✅ `applications.commands`

3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Attach Files
   - ✅ Read Message History
   - ✅ Use Slash Commands

4. Copy the generated URL at the bottom

### Step 5: Invite Bot to Your Server

1. Paste the URL from Step 4 into your browser
2. Select your server from the dropdown
3. Click "Authorize"
4. Complete the CAPTCHA

### Step 6: Create Slash Command

1. Go back to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Go to "Slash Commands" (under "Commands" section in newer UI, or separate section)
4. Click "Create Command" or "New Command"

**Command Configuration:**

**Name**: `aipentest`

**Description**: `Start an AI-coordinated penetration test`

**Options**:

1. **target** (String, Required)
   - Description: `Target domain or IP address (e.g., example.com)`
   - Required: ✅

2. **scope** (String, Required)
   - Description: `Testing scope`
   - Required: ✅
   - Choices:
     - `comprehensive` - Full comprehensive assessment
     - `focused` - Focused on specific areas
     - `quick` - Quick rapid scan
     - `deep` - Deep thorough analysis

3. **style** (String, Required)
   - Description: `AI coordination style`
   - Required: ✅
   - Choices:
     - `autonomous` - AI-driven autonomous mode
     - `guided` - AI suggests and guides
     - `interactive` - Collaborative interactive mode

4. **expertise** (String, Required)
   - Description: `Your expertise level`
   - Required: ✅
   - Choices:
     - `beginner` - Beginner level
     - `intermediate` - Intermediate level
     - `advanced` - Advanced level
     - `expert` - Expert level

5. Click "Save"

### Step 7: Get Application ID

1. Go to "General Information"
2. Copy your "Application ID"
3. Save this - you'll need it for n8n configuration

### Step 8: Configure Environment Variables

Add the following to your `.env` file:

```bash
DISCORD_BOT_TOKEN=your_bot_token_from_step_3
DISCORD_APPLICATION_ID=your_application_id_from_step_7
```

### Step 9: Configure n8n Workflow

1. Open n8n (http://localhost:5678)
2. Import the workflow from `n8n-workflow-improved.json`
3. Update the webhook URL in the workflow:
   - Find the "Discord Webhook Trigger" node
   - Update the webhook path if needed
   - Note the full webhook URL (e.g., `https://your-n8n.com/webhook/ai-pentest-webhook`)

### Step 10: Configure Discord Interactions

1. Go back to Discord Developer Portal
2. Select your application
3. Go to "General Information"
4. Under "Interactions Endpoint URL", enter your n8n webhook URL:
   ```
   https://your-n8n-instance.com/webhook/ai-pentest-webhook
   ```
5. Click "Save Changes"

⚠️ **Note**: For local testing, you'll need to use a tunnel service like ngrok:
```bash
ngrok http 5678
# Use the ngrok URL as your interactions endpoint
```

## 🎮 Using the Discord Bot

### Basic Usage

Once set up, use the bot in Discord:

```
/aipentest target:example.com scope:comprehensive style:guided expertise:advanced
```

### Expected Flow

1. **You**: Run `/aipentest` command with parameters
2. **Bot**: Sends acknowledgment message
3. **Bot**: Sends AI coordination plan with analysis and methodology
4. **Bot**: Sends immediate next action to take
5. **Bot**: Sends ready status with session ID
6. **You**: Execute suggested commands and share results
7. **Bot**: (Future) Analyze results and provide next steps

## 📝 Additional Slash Commands (Optional)

You can create additional commands for enhanced functionality:

### `/submit-results`
Submit command results for AI analysis

**Options:**
- `session_id` (String, Required) - Active session ID
- `command` (String, Required) - Command that was executed
- `output` (String, Required) - Command output

### `/get-next-step`
Get next recommended action

**Options:**
- `session_id` (String, Required) - Active session ID
- `context` (String, Optional) - Current context

### `/session-status`
Check session status

**Options:**
- `session_id` (String, Required) - Session ID to check

### `/generate-report`
Generate penetration testing report

**Options:**
- `session_id` (String, Required) - Session ID
- `format` (String, Required) - Report format (markdown/html/json)

## 🔧 Advanced Configuration

### Custom Embed Messages

Edit the n8n workflow nodes to customize Discord embed messages:

```javascript
{
  "embeds": [{
    "title": "🤖 AI Pentest Coordinator",
    "description": "Session initialized",
    "color": 3447003,
    "fields": [
      {
        "name": "Target",
        "value": target,
        "inline": true
      },
      {
        "name": "Scope",
        "value": scope,
        "inline": true
      }
    ],
    "timestamp": new Date().toISOString()
  }]
}
```

### Rate Limiting

Add rate limiting to prevent abuse:

```javascript
// In n8n function node
const userId = $json.userId;
const now = Date.now();

// Check rate limit (store in Redis or memory)
const lastRequest = rateLimitStore.get(userId) || 0;
if (now - lastRequest < 60000) { // 1 minute cooldown
  throw new Error('Rate limit exceeded. Please wait.');
}

rateLimitStore.set(userId, now);
```

### Permission Checks

Add role-based access control:

```javascript
// In n8n function node
const member = $json.member;
const allowedRoles = ['Security Team', 'Pentester', 'Admin'];

const hasPermission = member.roles.some(roleId => {
  // Check if role ID matches allowed roles
  return allowedRoles.includes(getRoleName(roleId));
});

if (!hasPermission) {
  throw new Error('You do not have permission to use this command.');
}
```

## 🐛 Troubleshooting

### Bot Not Responding
- ✅ Check bot token is correct in `.env`
- ✅ Verify bot has "Send Messages" permission
- ✅ Ensure n8n workflow is activated
- ✅ Check n8n execution logs for errors

### Slash Command Not Appearing
- ✅ Wait 1 hour (Discord caches commands)
- ✅ Verify command was created correctly
- ✅ Try kicking and re-inviting the bot
- ✅ Check bot has `applications.commands` scope

### Interaction Failed Error
- ✅ Verify Interactions Endpoint URL is correct
- ✅ Check n8n webhook is accessible
- ✅ Use ngrok for local testing
- ✅ Review webhook logs in n8n

### Bot Token Invalid
- ✅ Reset token in Discord Developer Portal
- ✅ Update `.env` file with new token
- ✅ Restart n8n or Docker containers

## 🔒 Security Best Practices

### Token Security
- Never commit tokens to Git
- Use environment variables
- Rotate tokens regularly
- Restrict bot to private servers

### Input Validation
- Validate target domains
- Implement whitelist/blacklist
- Check authorization before testing
- Sanitize user inputs

### Access Control
- Limit bot to specific channels
- Use role-based permissions
- Log all command executions
- Monitor for abuse

### Data Privacy
- Don't log sensitive information
- Use ephemeral messages for sensitive data
- Implement automatic message deletion
- Encrypt stored session data

## 📚 Resources

- [Discord Developer Documentation](https://discord.com/developers/docs)
- [Discord.js Guide](https://discordjs.guide/)
- [n8n Discord Documentation](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.discord/)
- [Slash Commands Guide](https://discord.com/developers/docs/interactions/application-commands)

## 🆘 Need Help?

- Discord Developer Server: [https://discord.gg/discord-developers](https://discord.gg/discord-developers)
- n8n Community: [https://community.n8n.io](https://community.n8n.io)
- Project Issues: Create an issue on GitHub

---

**Enjoy your AI-coordinated penetration testing through Discord! 🤖🔐**
