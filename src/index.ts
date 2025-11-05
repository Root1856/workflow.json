#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import axios from "axios";

// Type definitions for our pentest session
interface PentestSession {
  sessionId: string;
  target: string;
  scope: string;
  style: string;
  expertise: string;
  currentPhase: string;
  findings: Finding[];
  commandHistory: CommandExecution[];
  startTime: Date;
  status: "active" | "paused" | "completed";
}

interface Finding {
  id: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  description: string;
  evidence: string;
  remediation: string;
  discoveredAt: Date;
  phase: string;
}

interface CommandExecution {
  id: string;
  command: string;
  tool: string;
  output: string;
  exitCode: number;
  executedAt: Date;
  analyzedByAI: boolean;
}

interface AICoordinationPlan {
  analysis: {
    target_assessment: string;
    attack_surface: string;
    risk_level: string;
    scope_interpretation: string;
  };
  methodology: {
    framework: string;
    phases: string[];
    estimated_duration: string;
    tools_required: string[];
  };
  phase_details: {
    [key: string]: PhaseDetail;
  };
  coordination_plan: {
    execution_order: string[];
    parallel_tasks: string[];
    dependencies: string[];
    decision_points: string[];
  };
}

interface PhaseDetail {
  objective: string;
  suggested_commands: SuggestedCommand[];
  education: string;
  next_steps: string;
}

interface SuggestedCommand {
  tool: string;
  command: string;
  purpose: string;
  expected_output: string;
  analysis_notes: string;
  priority: number;
}

// In-memory session storage (in production, use Redis or database)
const sessions = new Map<string, PentestSession>();

// LM Studio configuration
const LM_STUDIO_ENDPOINT = process.env.LM_STUDIO_ENDPOINT || "http://localhost:1234/v1/chat/completions";
const LM_STUDIO_API_KEY = process.env.LM_STUDIO_API_KEY || "lm-studio";
const LM_STUDIO_MODEL = process.env.LM_STUDIO_MODEL || "local-model";

/**
 * Professional AI Penetration Testing Coordinator MCP Server
 *
 * This MCP server provides tools for AI-orchestrated penetration testing,
 * including session management, AI coordination, command analysis, and reporting.
 */
class PentestCoordinatorServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "ai-pentest-coordinator",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();

    // Error handling
    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) =>
      this.handleToolCall(request.params.name, request.params.arguments)
    );
  }

  private getTools(): Tool[] {
    return [
      {
        name: "create_pentest_session",
        description: "Create a new AI-coordinated penetration testing session with comprehensive planning",
        inputSchema: {
          type: "object",
          properties: {
            target: {
              type: "string",
              description: "Target domain or IP address (e.g., example.com, 192.168.1.1)",
            },
            scope: {
              type: "string",
              enum: ["comprehensive", "focused", "quick", "deep"],
              description: "Testing scope: comprehensive (full assessment), focused (specific areas), quick (rapid scan), deep (thorough analysis)",
            },
            style: {
              type: "string",
              enum: ["autonomous", "guided", "interactive"],
              description: "Coordination style: autonomous (AI-driven), guided (AI suggests), interactive (collaborative)",
            },
            expertise: {
              type: "string",
              enum: ["beginner", "intermediate", "advanced", "expert"],
              description: "User expertise level for tailored guidance",
            },
          },
          required: ["target", "scope", "style", "expertise"],
        },
      },
      {
        name: "get_ai_coordination_plan",
        description: "Generate a comprehensive AI-coordinated penetration testing plan using LM Studio",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID from create_pentest_session",
            },
          },
          required: ["sessionId"],
        },
      },
      {
        name: "get_next_action",
        description: "Get the next recommended action from the AI coordinator based on current progress",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Active session ID",
            },
            currentContext: {
              type: "string",
              description: "Current situation or last command output (optional)",
            },
          },
          required: ["sessionId"],
        },
      },
      {
        name: "analyze_command_results",
        description: "Submit command results for AI analysis and get intelligent next steps",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Active session ID",
            },
            command: {
              type: "string",
              description: "The command that was executed",
            },
            output: {
              type: "string",
              description: "Command output or results",
            },
            exitCode: {
              type: "number",
              description: "Command exit code (0 for success)",
            },
          },
          required: ["sessionId", "command", "output"],
        },
      },
      {
        name: "record_finding",
        description: "Record a security finding discovered during the penetration test",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Active session ID",
            },
            severity: {
              type: "string",
              enum: ["critical", "high", "medium", "low", "info"],
              description: "Finding severity level",
            },
            title: {
              type: "string",
              description: "Brief finding title",
            },
            description: {
              type: "string",
              description: "Detailed finding description",
            },
            evidence: {
              type: "string",
              description: "Evidence or proof of the finding",
            },
            remediation: {
              type: "string",
              description: "Recommended remediation steps",
            },
          },
          required: ["sessionId", "severity", "title", "description"],
        },
      },
      {
        name: "get_session_status",
        description: "Get current status and progress of a penetration testing session",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID to query",
            },
          },
          required: ["sessionId"],
        },
      },
      {
        name: "generate_report",
        description: "Generate a comprehensive penetration testing report with AI assistance",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID to generate report for",
            },
            format: {
              type: "string",
              enum: ["markdown", "html", "json"],
              description: "Report output format",
            },
          },
          required: ["sessionId", "format"],
        },
      },
      {
        name: "adapt_strategy",
        description: "Request AI coordinator to adapt the testing strategy based on new information",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Active session ID",
            },
            reason: {
              type: "string",
              description: "Reason for strategy adaptation (e.g., 'found unexpected service', 'blocked by WAF')",
            },
            context: {
              type: "string",
              description: "Additional context for adaptation",
            },
          },
          required: ["sessionId", "reason"],
        },
      },
      {
        name: "list_sessions",
        description: "List all penetration testing sessions (active and completed)",
        inputSchema: {
          type: "object",
          properties: {
            status: {
              type: "string",
              enum: ["all", "active", "paused", "completed"],
              description: "Filter sessions by status",
            },
          },
        },
      },
      {
        name: "query_llm",
        description: "Direct query to LM Studio for custom AI assistance during pentesting",
        inputSchema: {
          type: "object",
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID for context (optional)",
            },
            query: {
              type: "string",
              description: "Question or request for the AI",
            },
            includeContext: {
              type: "boolean",
              description: "Include session context in query",
            },
          },
          required: ["query"],
        },
      },
    ];
  }

  private async handleToolCall(name: string, args: any) {
    try {
      switch (name) {
        case "create_pentest_session":
          return await this.createPentestSession(args);
        case "get_ai_coordination_plan":
          return await this.getAICoordinationPlan(args);
        case "get_next_action":
          return await this.getNextAction(args);
        case "analyze_command_results":
          return await this.analyzeCommandResults(args);
        case "record_finding":
          return await this.recordFinding(args);
        case "get_session_status":
          return await this.getSessionStatus(args);
        case "generate_report":
          return await this.generateReport(args);
        case "adapt_strategy":
          return await this.adaptStrategy(args);
        case "list_sessions":
          return await this.listSessions(args);
        case "query_llm":
          return await this.queryLLM(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }

  private async createPentestSession(args: any) {
    const { target, scope, style, expertise } = args;

    const sessionId = `pentest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const session: PentestSession = {
      sessionId,
      target,
      scope,
      style,
      expertise,
      currentPhase: "initialization",
      findings: [],
      commandHistory: [],
      startTime: new Date(),
      status: "active",
    };

    sessions.set(sessionId, session);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            sessionId,
            message: "Penetration testing session created successfully",
            session: {
              target,
              scope,
              style,
              expertise,
              status: "active",
              startTime: session.startTime.toISOString(),
            },
            nextStep: "Call get_ai_coordination_plan to generate the testing strategy",
          }, null, 2),
        },
      ],
    };
  }

  private async getAICoordinationPlan(args: any) {
    const { sessionId } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Call LM Studio to generate comprehensive plan
    const systemPrompt = `You are an AI Penetration Testing Coordinator with 20+ years of cybersecurity experience.

Your role is to:
1. ANALYZE the target and create a comprehensive testing strategy
2. SUGGEST specific commands and tools to use
3. PLAN the execution order and methodology
4. PROVIDE educational context for each step
5. COORDINATE the entire penetration testing workflow

You provide detailed suggestions, explanations, and step-by-step guidance.

Expertise Areas:
- Network reconnaissance and enumeration
- Web application security testing
- Vulnerability assessment and analysis
- Security tool orchestration
- Risk assessment and reporting
- Compliance frameworks (PCI DSS, HIPAA, SOX, ISO 27001)`;

    const userPrompt = `Create a comprehensive penetration testing strategy for:

Target: ${session.target}
Scope: ${session.scope}
Style: ${session.style}
Expertise Level: ${session.expertise}

Provide your response in JSON format with the following structure:
{
  "analysis": {
    "target_assessment": "Your analysis of the target",
    "attack_surface": "Potential attack vectors",
    "risk_level": "Estimated risk level",
    "scope_interpretation": "How you interpret the scope"
  },
  "methodology": {
    "framework": "Testing framework to follow (e.g., OWASP, PTES, OSSTMM)",
    "phases": ["reconnaissance", "scanning", "enumeration", "vulnerability_assessment", "exploitation", "reporting"],
    "estimated_duration": "Time estimate",
    "tools_required": ["nmap", "subfinder", "httpx", "nuclei", etc.]
  },
  "phase_1_reconnaissance": {
    "objective": "What we're trying to achieve",
    "suggested_commands": [
      {
        "tool": "tool name",
        "command": "exact command to run",
        "purpose": "why this command",
        "expected_output": "what to expect",
        "analysis_notes": "how to analyze results",
        "priority": 1
      }
    ],
    "education": "Educational context about this phase",
    "next_steps": "What to do after this phase"
  },
  "coordination_plan": {
    "execution_order": ["Step-by-step execution plan"],
    "parallel_tasks": ["Tasks that can run simultaneously"],
    "dependencies": ["Task dependencies"],
    "decision_points": ["Where human decisions are needed"]
  }
}`;

    try {
      const response = await axios.post(
        LM_STUDIO_ENDPOINT,
        {
          model: LM_STUDIO_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 4000,
        },
        {
          headers: {
            "Authorization": `Bearer ${LM_STUDIO_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 120000,
        }
      );

      const aiContent = response.data.choices[0].message.content;

      // Try to extract JSON from the response
      let plan: AICoordinationPlan;
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        plan = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback plan
        plan = this.generateFallbackPlan(session);
      }

      // Update session
      session.currentPhase = "reconnaissance";

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              plan,
              message: "AI coordination plan generated successfully",
              nextStep: "Use get_next_action to start execution",
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      // If LM Studio is unavailable, provide fallback plan
      const fallbackPlan = this.generateFallbackPlan(session);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              plan: fallbackPlan,
              message: "Fallback coordination plan generated (LM Studio unavailable)",
              warning: `LM Studio connection failed: ${error instanceof Error ? error.message : String(error)}`,
              nextStep: "Use get_next_action to start execution",
            }, null, 2),
          },
        ],
      };
    }
  }

  private generateFallbackPlan(session: PentestSession): AICoordinationPlan {
    return {
      analysis: {
        target_assessment: `Initial assessment of ${session.target} for ${session.scope} penetration testing`,
        attack_surface: "Web applications, network services, DNS, subdomains, and exposed APIs",
        risk_level: "To be determined through reconnaissance phase",
        scope_interpretation: `${session.scope} testing covering external-facing attack surface with ${session.style} coordination`,
      },
      methodology: {
        framework: "OWASP WSTG + PTES (Penetration Testing Execution Standard)",
        phases: ["reconnaissance", "scanning", "enumeration", "vulnerability_assessment", "exploitation", "reporting"],
        estimated_duration: session.scope === "quick" ? "2-4 hours" : session.scope === "comprehensive" ? "8-16 hours" : "4-8 hours",
        tools_required: ["subfinder", "amass", "nmap", "httpx", "nuclei", "katana", "nikto", "sqlmap", "burpsuite"],
      },
      phase_details: {
        reconnaissance: {
          objective: "Gather intelligence about the target's digital footprint without direct interaction",
          suggested_commands: [
            {
              tool: "subfinder",
              command: `subfinder -d ${session.target} -all -silent -o subdomains.txt`,
              purpose: "Discover subdomains using passive DNS enumeration",
              expected_output: "List of subdomains associated with the target domain",
              analysis_notes: "Look for interesting patterns: admin, test, dev, staging, api, internal",
              priority: 1,
            },
            {
              tool: "amass",
              command: `amass enum -passive -d ${session.target} -o amass_results.txt`,
              purpose: "Additional subdomain discovery using OSINT techniques",
              expected_output: "Extended list of subdomains and related domains",
              analysis_notes: "Cross-reference with subfinder results for comprehensive coverage",
              priority: 2,
            },
            {
              tool: "httpx",
              command: `cat subdomains.txt | httpx -silent -title -tech-detect -status-code -o live_hosts.txt`,
              purpose: "Identify live web servers and technologies",
              expected_output: "List of active HTTP/HTTPS endpoints with technologies",
              analysis_notes: "Note technologies in use (frameworks, servers, CDNs) for vulnerability research",
              priority: 3,
            },
          ],
          education: "Reconnaissance is the foundation of penetration testing. Passive reconnaissance gathers information without directly interacting with the target, reducing detection risk. We map the attack surface to identify potential entry points.",
          next_steps: "Proceed to active scanning once passive reconnaissance is complete and we have a comprehensive list of targets",
        },
      },
      coordination_plan: {
        execution_order: [
          "Passive reconnaissance (subdomain enumeration)",
          "Asset discovery (live host identification)",
          "Active scanning (port and service enumeration)",
          "Vulnerability assessment (automated and manual)",
          "Exploitation (if authorized and findings warrant)",
          "Documentation and reporting",
        ],
        parallel_tasks: [
          "Subdomain enumeration tools can run simultaneously",
          "Port scanning can be parallelized across discovered hosts",
          "Vulnerability scanning can run on different services concurrently",
        ],
        dependencies: [
          "Scanning depends on completed reconnaissance",
          "Vulnerability assessment depends on service enumeration",
          "Exploitation depends on vulnerability confirmation",
        ],
        decision_points: [
          "Review reconnaissance results before active scanning",
          "Assess vulnerability severity before exploitation attempts",
          "Confirm authorization boundaries at each phase",
        ],
      },
    };
  }

  private async getNextAction(args: any) {
    const { sessionId, currentContext } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const systemPrompt = `You are an AI Penetration Testing Coordinator providing real-time guidance.

Based on the current phase and context, suggest the immediate next action.

Be specific and actionable. Provide exact commands to execute.`;

    const userPrompt = `Session: ${sessionId}
Target: ${session.target}
Current Phase: ${session.currentPhase}
Expertise Level: ${session.expertise}
${currentContext ? `\nCurrent Context: ${currentContext}` : ''}
${session.commandHistory.length > 0 ? `\nLast Command: ${session.commandHistory[session.commandHistory.length - 1].command}` : ''}

Provide the next recommended action in JSON format:
{
  "action": "Brief description of what to do",
  "command": "Exact command to execute",
  "tool": "Tool name",
  "reasoning": "Why this action now",
  "priority": "high|medium|low",
  "expected_output": "What to expect",
  "analysis_tips": "How to analyze the results",
  "next_phase_trigger": "When to move to next phase"
}`;

    try {
      const response = await axios.post(
        LM_STUDIO_ENDPOINT,
        {
          model: LM_STUDIO_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 1500,
        },
        {
          headers: {
            "Authorization": `Bearer ${LM_STUDIO_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 60000,
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      const nextAction = jsonMatch ? JSON.parse(jsonMatch[0]) : this.generateFallbackNextAction(session);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              nextAction,
              sessionInfo: {
                currentPhase: session.currentPhase,
                commandsExecuted: session.commandHistory.length,
                findingsCount: session.findings.length,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      const fallbackAction = this.generateFallbackNextAction(session);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              nextAction: fallbackAction,
              warning: "Using fallback action (LM Studio unavailable)",
            }, null, 2),
          },
        ],
      };
    }
  }

  private generateFallbackNextAction(session: PentestSession) {
    // Generate next action based on current phase and history
    if (session.commandHistory.length === 0) {
      return {
        action: "Start subdomain enumeration",
        command: `subfinder -d ${session.target} -all -silent`,
        tool: "subfinder",
        reasoning: "Begin reconnaissance with passive subdomain discovery",
        priority: "high",
        expected_output: "List of subdomains",
        analysis_tips: "Look for interesting subdomains like admin, test, dev, api",
        next_phase_trigger: "After discovering subdomains, proceed to probing live hosts",
      };
    }

    return {
      action: "Continue reconnaissance",
      command: `amass enum -passive -d ${session.target}`,
      tool: "amass",
      reasoning: "Expand subdomain discovery with additional OSINT sources",
      priority: "medium",
      expected_output: "Additional subdomains and related domains",
      analysis_tips: "Cross-reference with previous results",
      next_phase_trigger: "After comprehensive reconnaissance, move to active scanning",
    };
  }

  private async analyzeCommandResults(args: any) {
    const { sessionId, command, output, exitCode = 0 } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Record command execution
    const execution: CommandExecution = {
      id: `cmd_${Date.now()}`,
      command,
      tool: command.split(' ')[0],
      output,
      exitCode,
      executedAt: new Date(),
      analyzedByAI: true,
    };

    session.commandHistory.push(execution);

    // Ask AI to analyze the results
    const systemPrompt = `You are an expert penetration tester analyzing command results.

Analyze the output and:
1. Identify significant findings
2. Suggest next actions
3. Highlight potential vulnerabilities
4. Provide interpretation guidance`;

    const userPrompt = `Command: ${command}
Exit Code: ${exitCode}
Output:
${output}

Analyze this output and provide response in JSON:
{
  "analysis": {
    "summary": "Brief summary of results",
    "significant_findings": ["List of important discoveries"],
    "potential_vulnerabilities": ["Potential security issues found"],
    "data_quality": "Assessment of output quality"
  },
  "recommendations": {
    "immediate_actions": ["What to do next"],
    "follow_up_commands": [
      {
        "command": "next command to run",
        "purpose": "why run this"
      }
    ],
    "areas_of_interest": ["What to investigate further"]
  },
  "findings_to_record": [
    {
      "severity": "critical|high|medium|low|info",
      "title": "Finding title",
      "description": "Finding description",
      "evidence": "Evidence from output"
    }
  ]
}`;

    try {
      const response = await axios.post(
        LM_STUDIO_ENDPOINT,
        {
          model: LM_STUDIO_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 2000,
        },
        {
          headers: {
            "Authorization": `Bearer ${LM_STUDIO_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 90000,
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : { analysis: { summary: "Results recorded" }, recommendations: { immediate_actions: ["Continue testing"] } };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              commandId: execution.id,
              analysis,
              message: "Command results analyzed successfully",
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              commandId: execution.id,
              analysis: {
                summary: "Command executed and recorded",
                note: "AI analysis unavailable",
              },
              message: "Results recorded (AI analysis failed)",
            }, null, 2),
          },
        ],
      };
    }
  }

  private async recordFinding(args: any) {
    const { sessionId, severity, title, description, evidence = "", remediation = "" } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const finding: Finding = {
      id: `finding_${Date.now()}`,
      severity,
      title,
      description,
      evidence,
      remediation,
      discoveredAt: new Date(),
      phase: session.currentPhase,
    };

    session.findings.push(finding);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            sessionId,
            findingId: finding.id,
            finding,
            message: "Finding recorded successfully",
            totalFindings: session.findings.length,
          }, null, 2),
        },
      ],
    };
  }

  private async getSessionStatus(args: any) {
    const { sessionId } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const duration = Date.now() - session.startTime.getTime();
    const hours = Math.floor(duration / 3600000);
    const minutes = Math.floor((duration % 3600000) / 60000);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            session: {
              sessionId: session.sessionId,
              target: session.target,
              scope: session.scope,
              style: session.style,
              currentPhase: session.currentPhase,
              status: session.status,
              startTime: session.startTime.toISOString(),
              duration: `${hours}h ${minutes}m`,
              statistics: {
                commandsExecuted: session.commandHistory.length,
                totalFindings: session.findings.length,
                findingsBySeverity: {
                  critical: session.findings.filter(f => f.severity === "critical").length,
                  high: session.findings.filter(f => f.severity === "high").length,
                  medium: session.findings.filter(f => f.severity === "medium").length,
                  low: session.findings.filter(f => f.severity === "low").length,
                  info: session.findings.filter(f => f.severity === "info").length,
                },
              },
              recentCommands: session.commandHistory.slice(-5).map(cmd => ({
                command: cmd.command,
                executedAt: cmd.executedAt.toISOString(),
                exitCode: cmd.exitCode,
              })),
            },
          }, null, 2),
        },
      ],
    };
  }

  private async generateReport(args: any) {
    const { sessionId, format = "markdown" } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (format === "markdown") {
      const report = this.generateMarkdownReport(session);
      return {
        content: [
          {
            type: "text",
            text: report,
          },
        ],
      };
    } else if (format === "json") {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              report: {
                session,
                generatedAt: new Date().toISOString(),
              },
            }, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unsupported format: ${format}`);
  }

  private generateMarkdownReport(session: PentestSession): string {
    const duration = Date.now() - session.startTime.getTime();
    const hours = Math.floor(duration / 3600000);
    const minutes = Math.floor((duration % 3600000) / 60000);

    let report = `# Penetration Testing Report

## Executive Summary

**Target:** ${session.target}
**Scope:** ${session.scope}
**Test Duration:** ${hours}h ${minutes}m
**Report Generated:** ${new Date().toISOString()}
**Session ID:** ${session.sessionId}

## Overview

This report documents the findings from an AI-coordinated penetration test conducted against ${session.target}.

### Testing Statistics

- **Commands Executed:** ${session.commandHistory.length}
- **Total Findings:** ${session.findings.length}
- **Current Phase:** ${session.currentPhase}
- **Status:** ${session.status}

## Findings Summary

`;

    const severityOrder = ["critical", "high", "medium", "low", "info"];

    for (const severity of severityOrder) {
      const findings = session.findings.filter(f => f.severity === severity);
      if (findings.length > 0) {
        report += `### ${severity.toUpperCase()} Severity (${findings.length})\n\n`;

        findings.forEach((finding, index) => {
          report += `#### ${index + 1}. ${finding.title}\n\n`;
          report += `**Severity:** ${finding.severity}\n`;
          report += `**Discovered:** ${finding.discoveredAt.toISOString()}\n`;
          report += `**Phase:** ${finding.phase}\n\n`;
          report += `**Description:**\n${finding.description}\n\n`;

          if (finding.evidence) {
            report += `**Evidence:**\n\`\`\`\n${finding.evidence}\n\`\`\`\n\n`;
          }

          if (finding.remediation) {
            report += `**Remediation:**\n${finding.remediation}\n\n`;
          }

          report += `---\n\n`;
        });
      }
    }

    report += `## Testing Timeline\n\n`;

    session.commandHistory.forEach((cmd, index) => {
      report += `${index + 1}. **${cmd.tool}** - ${cmd.executedAt.toISOString()}\n`;
      report += `   \`${cmd.command}\`\n`;
      report += `   Exit Code: ${cmd.exitCode}\n\n`;
    });

    report += `## Conclusion

This penetration test was conducted using AI-coordinated methodology with ${session.style} style coordination.
Total of ${session.findings.length} findings were identified across ${session.commandHistory.length} executed commands.

**Recommendation:** Review all findings and implement remediation measures according to priority.

---

*Report generated by AI Penetration Testing Coordinator*
`;

    return report;
  }

  private async adaptStrategy(args: any) {
    const { sessionId, reason, context = "" } = args;
    const session = sessions.get(sessionId);

    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const systemPrompt = `You are an AI Penetration Testing Coordinator adapting strategy based on new information.

Analyze the situation and suggest strategic adjustments.`;

    const userPrompt = `Session: ${sessionId}
Target: ${session.target}
Current Phase: ${session.currentPhase}
Adaptation Reason: ${reason}
${context ? `Context: ${context}` : ''}

Recent activity:
${session.commandHistory.slice(-3).map(cmd => `- ${cmd.command}`).join('\n')}

Provide adapted strategy in JSON:
{
  "adapted_strategy": {
    "assessment": "Assessment of current situation",
    "recommended_changes": ["List of strategic changes"],
    "alternative_approaches": ["Alternative testing approaches"],
    "new_priorities": ["Reprioritized actions"],
    "risk_considerations": ["New risks or concerns"]
  },
  "immediate_actions": [
    {
      "action": "Specific action to take",
      "command": "Command to execute",
      "reasoning": "Why this adjustment"
    }
  ]
}`;

    try {
      const response = await axios.post(
        LM_STUDIO_ENDPOINT,
        {
          model: LM_STUDIO_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        },
        {
          headers: {
            "Authorization": `Bearer ${LM_STUDIO_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 90000,
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      const adaptation = jsonMatch ? JSON.parse(jsonMatch[0]) : {
        adapted_strategy: {
          assessment: "Strategy adaptation requested",
          recommended_changes: ["Continue with current approach"],
        },
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              adaptation,
              message: "Strategy adapted successfully",
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              sessionId,
              message: "Strategy adaptation recorded (AI unavailable)",
              fallback: {
                recommendation: "Continue with current methodology and reassess after next phase",
              },
            }, null, 2),
          },
        ],
      };
    }
  }

  private async listSessions(args: any) {
    const { status = "all" } = args;

    let filteredSessions = Array.from(sessions.values());

    if (status !== "all") {
      filteredSessions = filteredSessions.filter(s => s.status === status);
    }

    const sessionList = filteredSessions.map(s => ({
      sessionId: s.sessionId,
      target: s.target,
      scope: s.scope,
      currentPhase: s.currentPhase,
      status: s.status,
      startTime: s.startTime.toISOString(),
      findingsCount: s.findings.length,
      commandsExecuted: s.commandHistory.length,
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            totalSessions: sessionList.length,
            sessions: sessionList,
          }, null, 2),
        },
      ],
    };
  }

  private async queryLLM(args: any) {
    const { sessionId, query, includeContext = true } = args;

    let contextInfo = "";
    if (sessionId && includeContext) {
      const session = sessions.get(sessionId);
      if (session) {
        contextInfo = `\n\nSession Context:
Target: ${session.target}
Phase: ${session.currentPhase}
Commands executed: ${session.commandHistory.length}
Findings: ${session.findings.length}`;
      }
    }

    const systemPrompt = `You are an expert penetration testing consultant providing guidance and answering questions.`;

    try {
      const response = await axios.post(
        LM_STUDIO_ENDPOINT,
        {
          model: LM_STUDIO_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: query + contextInfo },
          ],
          temperature: 0.4,
          max_tokens: 2000,
        },
        {
          headers: {
            "Authorization": `Bearer ${LM_STUDIO_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 90000,
        }
      );

      const answer = response.data.choices[0].message.content;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              query,
              answer,
              sessionId: sessionId || null,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`LM Studio query failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("AI Pentest Coordinator MCP Server running on stdio");
  }
}

// Start the server
const server = new PentestCoordinatorServer();
server.run().catch(console.error);
