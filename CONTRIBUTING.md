# Contributing to AI Pentest Coordinator

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:

1. **Clear title** describing the bug
2. **Detailed description** of the issue
3. **Steps to reproduce** the bug
4. **Expected behavior** vs actual behavior
5. **Environment details** (OS, Node version, LM Studio version)
6. **Relevant logs** or error messages

### Suggesting Features

For feature requests, create an issue with:

1. **Clear feature description**
2. **Use case** - why is this needed?
3. **Proposed implementation** (if you have ideas)
4. **Alternatives considered**

### Pull Requests

1. **Fork** the repository
2. **Create a branch** for your feature: `git checkout -b feature/amazing-feature`
3. **Make your changes** with clear, commented code
4. **Test thoroughly** - ensure nothing breaks
5. **Commit** with descriptive messages
6. **Push** to your fork
7. **Create a Pull Request** with detailed description

## 🏗️ Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Git
- LM Studio (for testing)

### Initial Setup

```bash
# Clone your fork
git clone https://github.com/your-username/ai-pentest-coordinator.git
cd ai-pentest-coordinator

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Build
npm run build

# Run in development mode
npm run dev
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test -- --grep "test name"
```

### Code Style

We use TypeScript with strict mode. Follow these guidelines:

```typescript
// ✅ Good: Clear types, descriptive names
async function createPentestSession(
  target: string,
  scope: ScopeType,
  style: StyleType,
  expertise: ExpertiseLevel
): Promise<PentestSession> {
  // Implementation
}

// ❌ Bad: Unclear types, vague names
async function create(t: string, s: any): Promise<any> {
  // Implementation
}
```

### Commit Message Guidelines

Use conventional commits:

```
feat: add new vulnerability scanning tool
fix: resolve session storage memory leak
docs: update installation instructions
refactor: improve AI prompt structure
test: add tests for finding recording
chore: update dependencies
```

## 🔧 Project Structure

```
ai-pentest-coordinator/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── types/                # TypeScript type definitions
│   ├── tools/                # Individual MCP tools
│   ├── prompts/              # AI prompts
│   └── utils/                # Utility functions
├── dist/                     # Compiled JavaScript
├── tests/                    # Test files
├── docs/                     # Additional documentation
├── n8n-workflow-improved.json # n8n workflow
├── package.json
├── tsconfig.json
└── README.md
```

## 🎯 Areas for Contribution

### High Priority

1. **Session Persistence**
   - Implement Redis/Database storage
   - Add session recovery
   - Handle concurrent sessions

2. **Additional MCP Tools**
   - Screenshot capture
   - Network diagram generation
   - Exploit database integration
   - CVE lookup and correlation

3. **Enhanced AI Prompts**
   - Better vulnerability analysis
   - Improved command suggestions
   - Context-aware adaptations

4. **Security Enhancements**
   - Input validation
   - Rate limiting
   - Authorization checks
   - Audit logging

### Medium Priority

1. **Testing**
   - Unit tests for all tools
   - Integration tests
   - End-to-end tests
   - Mock LM Studio for testing

2. **Documentation**
   - Video tutorials
   - Example workflows
   - Best practices guide
   - Troubleshooting FAQ

3. **UI/UX**
   - Web dashboard
   - Real-time progress visualization
   - Interactive reports

4. **Integrations**
   - Slack notifications
   - JIRA ticket creation
   - Email reports
   - Webhook support

### Low Priority

1. **Advanced Features**
   - Multi-target testing
   - Collaborative sessions
   - Template library
   - Custom tool plugins

2. **Performance**
   - Caching strategies
   - Query optimization
   - Parallel execution

## 🧪 Testing Guidelines

### Writing Tests

```typescript
import { expect } from 'chai';
import { createPentestSession } from '../src/tools/session';

describe('Session Management', () => {
  it('should create a new pentest session', async () => {
    const session = await createPentestSession({
      target: 'example.com',
      scope: 'comprehensive',
      style: 'guided',
      expertise: 'advanced'
    });

    expect(session).to.have.property('sessionId');
    expect(session.target).to.equal('example.com');
    expect(session.status).to.equal('active');
  });

  it('should validate target format', async () => {
    try {
      await createPentestSession({
        target: 'invalid target!@#',
        scope: 'comprehensive',
        style: 'guided',
        expertise: 'advanced'
      });
      expect.fail('Should have thrown validation error');
    } catch (error) {
      expect(error.message).to.include('Invalid target');
    }
  });
});
```

### Test Coverage

Aim for:
- **80%+** overall coverage
- **100%** for critical paths
- **90%+** for business logic
- **70%+** for utilities

## 📝 Documentation Standards

### Code Comments

```typescript
/**
 * Analyzes command results and provides AI-powered recommendations.
 *
 * @param sessionId - The active pentest session ID
 * @param command - The command that was executed
 * @param output - The command output to analyze
 * @param exitCode - Command exit code (0 = success)
 * @returns Analysis results with recommendations
 * @throws {Error} If session is not found or LLM query fails
 *
 * @example
 * ```typescript
 * const analysis = await analyzeCommandResults({
 *   sessionId: 'pentest_123',
 *   command: 'nmap -sV target.com',
 *   output: 'PORT 80 open http',
 *   exitCode: 0
 * });
 * ```
 */
async function analyzeCommandResults(args: AnalysisArgs): Promise<AnalysisResult> {
  // Implementation
}
```

### README Updates

When adding features, update:
- Feature list
- Installation steps (if needed)
- Usage examples
- Configuration options

## 🔒 Security Guidelines

### Responsible Disclosure

If you find a security vulnerability:

1. **DO NOT** create a public issue
2. Email security details privately
3. Wait for acknowledgment
4. Allow time for fix before disclosure

### Secure Coding

```typescript
// ✅ Good: Validate and sanitize inputs
function validateTarget(target: string): boolean {
  // Validate domain format
  const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
  return domainRegex.test(target);
}

// ❌ Bad: No validation
function validateTarget(target: string): boolean {
  return true; // Accepts anything!
}
```

### Sensitive Data

- Never log credentials or tokens
- Don't commit `.env` files
- Sanitize user inputs
- Use environment variables for secrets

## 🎨 Code Style Guide

### TypeScript

```typescript
// Interfaces for data structures
interface PentestSession {
  sessionId: string;
  target: string;
  status: SessionStatus;
}

// Type unions for enums
type SessionStatus = 'active' | 'paused' | 'completed';

// Async/await over promises
async function getData(): Promise<Data> {
  const result = await fetchData();
  return result;
}

// Descriptive error messages
if (!session) {
  throw new Error(`Session ${sessionId} not found. Please create a session first.`);
}
```

### File Organization

- One tool per file in `src/tools/`
- Types in `src/types/`
- Utilities in `src/utils/`
- Tests mirror source structure

## 🚀 Release Process

### Version Numbering

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes

### Changelog

Update `CHANGELOG.md`:

```markdown
## [1.2.0] - 2025-01-15

### Added
- New vulnerability correlation tool
- Session export functionality

### Fixed
- Memory leak in session storage
- LM Studio timeout handling

### Changed
- Improved AI prompt templates
- Updated dependencies
```

## 📚 Learning Resources

### Recommended Reading

- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Clean Code Principles](https://github.com/ryanmcdermott/clean-code-javascript)

### Useful Tools

- [MCP Inspector](https://github.com/modelcontextprotocol/inspector) - Test MCP tools
- [LM Studio](https://lmstudio.ai) - Local LLM runtime
- [n8n](https://n8n.io) - Workflow automation

## 💬 Community

### Communication Channels

- **GitHub Issues**: Bug reports and features
- **Discussions**: Questions and ideas
- **Discord**: Real-time chat (link TBD)

### Code of Conduct

Be respectful, professional, and constructive. We're all here to learn and improve security.

## 🎓 Recognition

Contributors will be:
- Listed in `CONTRIBUTORS.md`
- Mentioned in release notes
- Credited in documentation

## ❓ Questions?

- Check existing issues and discussions
- Review documentation thoroughly
- Ask in appropriate channels
- Be specific and provide context

---

**Thank you for contributing to AI Pentest Coordinator! Together we're making security testing more accessible and effective. 🔐**
