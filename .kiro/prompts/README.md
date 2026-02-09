# Kiro Prompts

Reusable prompt templates for common development workflows with the JSON to Layers Figma plugin.

## Usage

Load prompts using Kiro CLI: `/prompt load <prompt-name>`

Or reference them in conversations: "Follow the debugging workflow prompt"

## Available Prompts

### Development Workflows

- **feature-discovery.md** - Explore codebase before implementing new features
- **bug-investigation.md** - Systematic debugging workflow
- **test-implementation.md** - TDD workflow for new features
- **refactoring.md** - Safe refactoring with test coverage

### Code Review

- **code-review.md** - Review changes against development standards
- **architecture-review.md** - Validate architectural decisions

## Creating New Prompts

1. Create a new `.md` file in this directory
2. Use clear section headers: Context, Tasks, Expected Output
3. Include placeholders with `{{VARIABLE_NAME}}` format
4. Add examples where helpful
5. Update this README with the new prompt

## Prompt Template Format

```markdown
# Prompt Title

## Context
Brief description of when to use this prompt.

## Tasks
1. Step one
2. Step two
3. Step three

## Expected Output
What the AI should provide after completing the tasks.
```

## Notes

- Keep prompts focused on a single workflow or task type
- Reference project conventions from `.kiro/steering/` files
- Update prompts when development patterns change
