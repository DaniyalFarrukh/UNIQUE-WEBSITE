# Skill setup (Antigravity)

Needs Git, Node.js and Python 3. Run from the project root.
Read each SKILL.md and its scripts first: skills are instructions and code your agent will follow.

## UI UX Pro Max: design system (MIT)
    npm install -g ui-ux-pro-max-cli
    uipro init --ai antigravity

## Ponytail, unslop, Anthropic skills
PowerShell:

    git clone https://github.com/DietrichGebert/ponytail ../skill-src/ponytail
    git clone https://github.com/heydamir/unslop ../skill-src/unslop
    git clone https://github.com/anthropics/skills ../skill-src/anthropic
    New-Item -ItemType Directory -Force .agents/skills
    Copy-Item -Recurse ../skill-src/ponytail/skills/ponytail .agents/skills/
    Copy-Item -Recurse ../skill-src/unslop/skills/unslop .agents/skills/
    Copy-Item -Recurse ../skill-src/anthropic/skills/frontend-design .agents/skills/
    Copy-Item -Recurse ../skill-src/anthropic/skills/skill-creator .agents/skills/

macOS or Linux: run the same clones, then `mkdir -p .agents/skills` and use `cp -r` in place of `Copy-Item -Recurse`.

## Notes
- Ponytail's slash commands (such as ponytail-review) are separate skills. Copy the other folders in its `skills/` directory if you want them.
- unslop is CC BY 4.0: credit Damir Sokolovsky and link the repo if you redistribute it.
- unslop needs Playwright only for live-site snapshots and story videos.
- Do not overwrite this project's AGENTS.md with a repo's AGENTS.md.
