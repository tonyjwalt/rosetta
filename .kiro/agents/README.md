# Kiro Custom Agents

Custom agents for specialized workflows in the JSON to Layers Figma plugin development.

## Available Agents

### test-developer (Ctrl+T)
**Purpose**: Implements TDD workflow with strict red-green-refactor cycle

**Use when**:
- Adding new features
- Implementing CSS property support
- Adding layout modes
- Creating new commands

**Workflow**:
1. Writes failing tests first
2. Verifies test failure
3. Implements minimal code
4. Refactors while keeping tests passing

### code-reviewer (Ctrl+R)
**Purpose**: Reviews code changes against development standards and architecture

**Use when**:
- Before committing changes
- After implementing features
- During refactoring
- Reviewing pull requests

**Checks**:
- Standards compliance
- Architecture alignment
- Test coverage
- Code quality

### debugger (Ctrl+D)
**Purpose**: Systematically investigates and fixes bugs using evidence-based debugging

**Use when**:
- Investigating test failures
- Fixing reported bugs
- Understanding unexpected behavior
- Performance issues

**Workflow**:
1. Adds targeted logging
2. Collects evidence
3. Updates scratchpad
4. Implements minimal fix

## Using Custom Agents

### Via Keyboard Shortcuts
- Press `Ctrl+T` for test-developer
- Press `Ctrl+R` for code-reviewer
- Press `Ctrl+D` for debugger

### Via Command
```bash
/agent use test-developer
/agent use code-reviewer
/agent use debugger
```

### List Available Agents
```bash
/agent list
```

## Agent Configuration

Each agent has:
- **JSON config**: Defines tools, resources, and shortcuts
- **Prompt file**: Contains detailed instructions and patterns

### Configuration Structure
```json
{
  "name": "agent-name",
  "description": "Brief description",
  "prompt": "file://./prompts/agent-name.md",
  "tools": ["*"],
  "allowedTools": ["fs_read", "fs_write", ...],
  "resources": ["file://path/to/resource.md", ...],
  "keyboardShortcut": "ctrl+key",
  "welcomeMessage": "Ready message"
}
```

## Creating New Agents

1. Create JSON config in `.kiro/agents/`
2. Create prompt file in `.kiro/agents/prompts/`
3. Define tools and resources needed
4. Add keyboard shortcut (optional)
5. Test the agent workflow
6. Update this README

## Agent Resources

All agents have access to:
- `README.md` - Project overview
- `.kiro/steering/development-standards.md` - Coding standards
- `.kiro/steering/development-context.md` - Project context
- `src/README.md` - Architecture guide

## Best Practices

### When to Use Agents
- Use **test-developer** for new feature implementation
- Use **code-reviewer** before committing changes
- Use **debugger** for systematic bug investigation
- Use default agent for general questions and exploration

### Agent Workflow
1. Switch to appropriate agent for the task
2. Provide clear context and requirements
3. Follow the agent's workflow
4. Switch back to default agent when done

### Agent Limitations
- Agents are specialized for specific workflows
- Use default agent for tasks outside agent scope
- Agents share the same conversation context
- Agent prompts guide behavior but don't restrict capabilities

## Notes

- Agents automatically load relevant steering rules and context
- Keyboard shortcuts work in Kiro CLI chat mode
- Agent prompts can be customized for project needs
- Update agent resources when project structure changes
