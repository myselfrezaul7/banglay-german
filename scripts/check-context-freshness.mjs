import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { collectRoutes, generateRepoMap } from './sync-context-map.mjs';

const currentFile = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(currentFile), '..');
const failures = [];
const warnings = [];

function normalizeLF(text) {
    return text.replace(/\r\n/g, '\n');
}

function readUtf8(relPath) {
    return normalizeLF(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
}

function listFilesRecursive(dirPath, extList) {
    if (!fs.existsSync(dirPath)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            out.push(...listFilesRecursive(full, extList));
        } else if (entry.isFile() && extList.some((ext) => entry.name.endsWith(ext))) {
            out.push(path.relative(repoRoot, full).replace(/\\/g, '/'));
        }
    }
    return out.sort((a, b) => a.localeCompare(b, 'en'));
}

// 1. Verify generated repo map matches live codebase
const repoMapRel = 'docs/context/repo-map.generated.md';
const expectedMap = generateRepoMap(repoRoot);
if (!fs.existsSync(path.join(repoRoot, repoMapRel))) {
    failures.push(`[repo-map] Missing ${repoMapRel}. Run "npm run docs:sync".`);
} else {
    const actualMap = readUtf8(repoMapRel);
    if (actualMap !== expectedMap) {
        failures.push(`[repo-map] ${repoMapRel} is stale compared to live source files. Run "npm run docs:sync".`);
    }
}

// 2. Enforce strict token / line budgets on Layers 1 & 2
const budgetSpecs = [
    { path: 'AGENTS.md', maxLines: 120, maxBytes: 6000 },
    { path: 'CLAUDE.md', maxLines: 25, maxBytes: 1500 },
    { path: 'GEMINI.md', maxLines: 25, maxBytes: 1000 },
    { path: '.cursor/rules/00-core.mdc', maxLines: 25, maxBytes: 1500 },
    { path: '.github/copilot-instructions.md', maxLines: 25, maxBytes: 1500 },
    { path: 'src/app/AGENTS.md', maxLines: 60, maxBytes: 4000 },
    { path: 'src/components/AGENTS.md', maxLines: 60, maxBytes: 4000 },
    { path: 'src/data/AGENTS.md', maxLines: 60, maxBytes: 4000 },
    { path: 'src/contexts/AGENTS.md', maxLines: 60, maxBytes: 4000 },
    { path: '.cursor/rules/app-routes.mdc', maxLines: 20, maxBytes: 1200 },
    { path: '.cursor/rules/components-ui.mdc', maxLines: 20, maxBytes: 1200 },
    { path: '.cursor/rules/data-schemas.mdc', maxLines: 20, maxBytes: 1200 },
    { path: '.cursor/rules/firebase-state.mdc', maxLines: 20, maxBytes: 1200 },
];

for (const spec of budgetSpecs) {
    const full = path.join(repoRoot, spec.path);
    if (!fs.existsSync(full)) {
        failures.push(`[budgets] Missing required context file: ${spec.path}`);
        continue;
    }
    const content = readUtf8(spec.path);
    const lines = content.split('\n').length;
    const bytes = Buffer.byteLength(content, 'utf8');
    if (lines > spec.maxLines) {
        failures.push(`[budgets] ${spec.path} has ${lines} lines (max ${spec.maxLines}). Keep Turn-1/scoped files concise.`);
    }
    if (bytes > spec.maxBytes) {
        failures.push(`[budgets] ${spec.path} is ${bytes} bytes (max ${spec.maxBytes}).`);
    }
}

// 3. Validate concrete file references across Layers 1–4
const contextFiles = [
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    '.github/copilot-instructions.md',
    ...listFilesRecursive(path.join(repoRoot, '.cursor', 'rules'), ['.mdc']),
    ...listFilesRecursive(path.join(repoRoot, '.agents'), ['.md']),
    ...listFilesRecursive(path.join(repoRoot, 'src'), ['AGENTS.md']),
    ...listFilesRecursive(path.join(repoRoot, 'docs', 'context'), ['.md']),
].filter((rel, idx, arr) => arr.indexOf(rel) === idx && fs.existsSync(path.join(repoRoot, rel)));

const trackedRootFiles = new Set([
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'README.md',
    'package.json',
    'next.config.ts',
    'tsconfig.json',
    'eslint.config.mjs',
    'firestore.rules',
    'postcss.config.mjs',
]);

const pathPrefixes = ['src/', 'docs/', 'scripts/', '.agents/', '.cursor/', '.github/', '.githooks/', 'public/'];

function sanitizeCandidate(raw) {
    let cleaned = raw.trim();
    if (!cleaned || cleaned.includes(' ')) return null;
    if (/^(https?:\/\/|mailto:|#)/i.test(cleaned)) return null;
    if (/[*{}<>]|\.\.\.|\$/.test(cleaned)) return null;
    cleaned = cleaned.split('#')[0].split('?')[0].replace(/[.,:;)'"`]+$/, '');
    if (cleaned.startsWith('./')) cleaned = cleaned.slice(2);
    if (!cleaned || cleaned.startsWith('/') || cleaned.startsWith('../')) return null;

    const isKnownRoot = trackedRootFiles.has(cleaned);
    const hasRepoPrefix = pathPrefixes.some((prefix) => cleaned.startsWith(prefix));
    if (!isKnownRoot && !hasRepoPrefix) return null;
    return cleaned;
}

for (const relDoc of contextFiles) {
    const content = readUtf8(relDoc);
    const candidates = new Set();

    for (const m of content.matchAll(/`([^`\n]+)`/g)) {
        candidates.add(m[1]);
    }
    for (const m of content.matchAll(/\]\(([^)\s]+)\)/g)) {
        candidates.add(m[1]);
    }

    for (const raw of candidates) {
        const candidate = sanitizeCandidate(raw);
        if (!candidate) continue;
        if (!fs.existsSync(path.join(repoRoot, candidate))) {
            failures.push(`[links] Broken path "${candidate}" referenced in ${relDoc}`);
        }
    }
}

// 4. Verify all App Router routes are documented in architecture.md & repo-map.generated.md
const routes = collectRoutes(repoRoot);
const archDoc = fs.existsSync(path.join(repoRoot, 'docs/context/architecture.md'))
    ? readUtf8('docs/context/architecture.md')
    : '';
const mapDoc = fs.existsSync(path.join(repoRoot, repoMapRel)) ? readUtf8(repoMapRel) : '';

for (const { route } of routes) {
    if (!archDoc.includes(`\`${route}\``)) {
        failures.push(`[routes] Route "${route}" is missing from docs/context/architecture.md`);
    }
    if (!mapDoc.includes(`\`${route}\``)) {
        failures.push(`[routes] Route "${route}" is missing from ${repoMapRel}`);
    }
}

// 5. Verify Layer 4 Skill YAML frontmatter
const skillDirsRoot = path.join(repoRoot, '.agents', 'skills');
if (!fs.existsSync(skillDirsRoot)) {
    failures.push('[skills] Missing .agents/skills/ directory');
} else {
    const skillFiles = listFilesRecursive(skillDirsRoot, ['SKILL.md']);
    if (skillFiles.length === 0) {
        failures.push('[skills] No SKILL.md files found under .agents/skills/');
    }
    for (const relSkill of skillFiles) {
        const content = readUtf8(relSkill);
        const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
        if (!fmMatch) {
            failures.push(`[skills] Missing YAML frontmatter in ${relSkill}`);
            continue;
        }
        const fm = fmMatch[1];
        if (!/^name:\s*\S+/m.test(fm)) {
            failures.push(`[skills] Missing "name" in YAML frontmatter of ${relSkill}`);
        }
        if (!/^description:\s*\S+/m.test(fm)) {
            failures.push(`[skills] Missing "description" in YAML frontmatter of ${relSkill}`);
        }
    }
}

// 6. Verify <!-- tracked-sources: ... --> comments exist and optionally warn on git drift
const docFiles = listFilesRecursive(path.join(repoRoot, 'docs', 'context'), ['.md']).filter(
    (p) => !p.endsWith('repo-map.generated.md')
);
const docTrackedMap = new Map();

for (const relDoc of docFiles) {
    const content = readUtf8(relDoc);
    const match = content.match(/<!--\s*tracked-sources:\s*([^>]+?)\s*-->/);
    if (!match) {
        failures.push(`[tracked-sources] Missing <!-- tracked-sources: ... --> header in ${relDoc}`);
        continue;
    }
    const sources = match[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    docTrackedMap.set(relDoc, sources);
    for (const srcPath of sources) {
        if (!fs.existsSync(path.join(repoRoot, srcPath))) {
            failures.push(`[tracked-sources] Missing source "${srcPath}" listed in ${relDoc}`);
        }
    }
}

if (process.argv.includes('--git')) {
    try {
        const statusOut = execSync('git status --porcelain', { cwd: repoRoot, encoding: 'utf8' });
        const dirtyFiles = new Set(
            statusOut
                .split(/\r?\n/)
                .filter(Boolean)
                .map((line) => line.slice(3).trim().replace(/^"|"$/g, '').replace(/\\/g, '/'))
        );
        for (const [relDoc, sources] of docTrackedMap.entries()) {
            const changedSources = sources.filter((s) => dirtyFiles.has(s));
            if (changedSources.length > 0 && !dirtyFiles.has(relDoc)) {
                warnings.push(
                    `[git-drift] ${relDoc} tracks modified file(s) (${changedSources.join(', ')}) — review if doc needs updating.`
                );
            }
        }
    } catch {
        warnings.push('[git-drift] Unable to inspect git status in current environment.');
    }
}

// Compute Turn-1 Token Budget Summary
function fileMetrics(relPath) {
    if (!fs.existsSync(path.join(repoRoot, relPath))) return { lines: 0, bytes: 0, estTokens: 0 };
    const text = readUtf8(relPath);
    const bytes = Buffer.byteLength(text, 'utf8');
    return { lines: text.split('\n').length, bytes, estTokens: Math.ceil(bytes / 4) };
}

console.log('=== Banglay German Context Freshness Report ===');
console.log(`Checked ${contextFiles.length} context files, ${routes.length} routes.`);

const agentsMetrics = fileMetrics('AGENTS.md');
console.log(
    `Turn-1 Core (AGENTS.md): ${agentsMetrics.lines} lines | ${agentsMetrics.bytes} bytes | ~${agentsMetrics.estTokens} est. tokens`
);
for (const shim of ['CLAUDE.md', 'GEMINI.md', '.cursor/rules/00-core.mdc', '.github/copilot-instructions.md']) {
    const m = fileMetrics(shim);
    console.log(`  Shim (${shim}): ${m.lines} lines | ${m.bytes} bytes | ~${m.estTokens} est. tokens`);
}

if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.warn(`  WARN: ${w}`);
}

if (failures.length > 0) {
    console.error('\nFailures:');
    for (const f of failures) console.error(`  FAIL: ${f}`);
    process.exit(1);
}

console.log('\nPASS: All 6 context freshness checks succeeded.');
