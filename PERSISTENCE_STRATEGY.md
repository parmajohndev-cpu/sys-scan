# Persistence Strategy — Avoiding Context Loss During Compression

## The Problem
Hermes Agent compresses conversation context when the window fills up. Critical project context can be lost during compression, forcing a full reset.

## Layer 1: Memory (Always-Loaded, 2200 char budget)
**What it does**: Injected into EVERY session's system prompt. Tiny but always-on.
**What to put here**: Stable facts about the user, environment, project identity.
**What to NOT put here**: Temporary state, task progress, procedures.

**Current SYS.SCAN memory entry** (staged):
> SYS.SCAN: Expo 52 RN app (Expo Router). Web export in dist/. Dev server: Python SimpleHTTPRequestHandler on port 9090 serving dist/. Entry: dist/index.html loads React 16 from CDN + ./web-entry.js (maps React Native to HTML/DOM). 4 tabs: LIBRARY/SCAN/PAYLOAD/SETTINGS — interactive.

## Layer 2: Skills (Keyword-Loaded, No Size Limit)
**What it does**: Loaded when a matching skill is relevant to the task.
**What to put here**: Procedures, workflows, pitfall notes, project specifics.
**Current**: `sys-scan-project` skill covers project identity, deployment, constraints, and known issues.

**Enhancement**: Created `sys-scan-project` skill with comprehensive context about:
- Project architecture (Expo 52, React Native, Expo Router)
- Uncle John's constraints (no apps, QR codes, permanent URLs)
- Known issues (GitHub Pages broken, expo-permissions→expo-font)
- Deployment process
- Web preview notes (browser tool title artifact, React.render fix)

## Layer 3: Skill Linked Files (Full Reference, Persistent)
**What it does**: Skills can link reference files, templates, and scripts.
**What to put here**: API specs, config examples, deployment scripts, migration guides.

**Recommended linked files for sys-scan-project**:
- `references/api-contract.md` — OpenAPI spec for SYS.SCAN backend
- `references/deployment-checklist.md` — Step-by-step Cloudflare Pages deploy
- `references/troubleshooting.md` — Known errors and fixes (Error 130, t.match, etc.)
- `scripts/build-and-deploy.sh` — Automated build + deploy script
- `scripts/generate-qr.sh` — QR code generation for beta testers

## Layer 4: Context Dump File (On-Demand Load)
**What it does**: A comprehensive file that can be loaded via `read_file` in any session.
**What to put here**: Everything that doesn't fit in skills but is needed occasionally.

**Recommended file**: `~/SYS.SCAN/PERSISTENCE.md` — Master context dump containing:
- Full project architecture
- All known issues and their fixes
- Deployment history
- API contracts
- Environment configuration
- Credential locations (NOT the credentials themselves)
- File structure map

## Layer 5: git (Long-Term, Durable)
**What it does**: Every commit is a checkpoint that survives any system.
**What to put here**: Code changes, config changes, deployment manifests.
**Strategy**: Commit context files (not just code) at key milestones.

## Anti-Compression Best Practices

1. **Save before the session gets long**: At the end of a productive session, run a context dump:
   ```
   # Save current state
   hermes sessions export ~/SYS.SCAN/session-$(date +%Y%m%d).json
   ```

2. **Use the skill_write_file action to create reference files**: When learning something new, save it as a linked skill file.

3. **Keep memory entries short and declarative**: 
   - Good: "User prefers direct communication"
   - Bad: "You should always communicate directly with the user and never summarize their requests"

4. **Create context checkpoint scripts**: 
   ```bash
   # ~/SYS.SCAN/scripts/dump-context.sh
   cat <<EOF > ~/SYS.SCAN/PERSISTENCE.md
   # SYS.SCAN Context Dump - $(date -u +%Y-%m-%dT%H:%M:%SZ)
   
   ## Project State
   $(ls -la ~/SYS.SCAN/)
   $(cat ~/SYS.SCAN/package.json)
   $(cat ~/SYS.SCAN/dist/index.html | head -50)
   $(curl -s http://127.0.0.1:9090/ | head -50)
   
   ## Running Processes
   $(ps aux | grep -E 'python|node|expo')
   
   ## Active Port Listeners
   $(lsof -i -P -n | grep LISTEN)
   EOF
   ```

5. **Periodic skill updates**: When you learn something new about the project, update the sys-scan-project skill. This is the most durable way to persist knowledge.

## Quick Reference: What Goes Where

| Data | Where | Why |
|------|-------|-----|
| User identity, preferences | Memory | Always loaded |
| Project architecture | Skill: sys-scan-project | Keyword-loaded, persistent |
| API specs, config templates | Skill linked files | Full reference, persistent |
| Troubleshooting guides | Skill linked files | On-demand reference |
| Build/deploy scripts | Git + skill linked files | Executable + persistent |
| Session state (temporary) | hermes sessions export | Recoverable, not always loaded |

## Recommended Next Steps

1. Create `~/SYS.SCAN/scripts/dump-context.sh` (the context dump script above)
2. Create `~/SYS.SCAN/PERSISTENCE.md` with the current full project state
3. Add `scripts/build-and-deploy.sh` to the skill as a linked file
4. Add `references/troubleshooting.md` to the skill with all known issues
