import type { AutoTrajectorySource } from '@letta-ai/trajectory';
import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';

export type DiscoveredSession = {
  path: string;
  sessionId: string;
  label: string;
  sourceHint: AutoTrajectorySource | 'antigravity';
  mtimeMs: number;
};

export function discoverSessions({ cwd, dir }: { cwd: string; dir?: string }): {
  sources: string[];
  files: DiscoveredSession[];
} {
  if (dir) {
    const resolved = resolve(cwd, dir);
    if (!existsSync(resolved)) {
      return { sources: [resolved], files: [] };
    }
    if (statSync(resolved).isFile()) {
      return {
        sources: [resolved],
        files: [
          {
            path: resolved,
            sessionId: _sessionIdFromPath(resolved),
            label: basename(resolved),
            sourceHint: 'auto',
            mtimeMs: statSync(resolved).mtimeMs,
          },
        ],
      };
    }
    return { sources: [resolved], files: _listTraceFiles(resolved, 'auto') };
  }

  const cwdVariants = _cwdVariants(cwd);
  const discovered = [
    ..._discoverClaudeSessions(cwdVariants),
    ..._discoverCopilotSessions(cwdVariants),
    ..._discoverAntigravitySessions(cwdVariants),
  ].sort((a, b) => b.mtimeMs - a.mtimeMs);

  if (discovered.length > 0) {
    return {
      sources: [...new Set(discovered.map((file) => file.sourceHint))],
      files: discovered,
    };
  }

  return {
    sources: ['.traces (fallback)'],
    files: _listTraceFiles(join(cwd, '.traces'), 'auto'),
  };
}

function _discoverClaudeSessions(cwdVariants: string[]): DiscoveredSession[] {
  const projectsRoot = join(homedir(), '.claude', 'projects');
  const encodedTargets = new Set(
    cwdVariants.map((candidate) => _normalizeKey(_encodeClaudePath(candidate))),
  );
  const seen = new Set<string>();
  const files: DiscoveredSession[] = [];

  for (const dirName of _safeReadDir(projectsRoot)) {
    if (!encodedTargets.has(_normalizeKey(dirName))) {
      continue;
    }
    for (const file of _listTraceFiles(
      join(projectsRoot, dirName),
      'claude-code',
    )) {
      if (!seen.has(file.path)) {
        seen.add(file.path);
        files.push(file);
      }
    }
  }

  return files;
}

function _discoverCopilotSessions(cwdVariants: string[]): DiscoveredSession[] {
  const root = join(homedir(), '.copilot', 'session-state');
  const needles = _pathSearchNeedles(cwdVariants);
  const files: DiscoveredSession[] = [];

  for (const entry of _safeReadDir(root)) {
    const eventsFile = join(root, entry, 'events.jsonl');
    const workspaceYaml = join(root, entry, 'workspace.yaml');
    if (!_isNonEmptyFile(eventsFile) || !_isNonEmptyFile(workspaceYaml)) {
      continue;
    }

    try {
      const yaml = readFileSync(workspaceYaml, 'utf8');
      if (_matchesWorkspace(yaml, needles)) {
        files.push({
          path: eventsFile,
          sessionId: entry,
          label: `copilot/${entry}`,
          sourceHint: 'copilot-cli',
          mtimeMs: statSync(eventsFile).mtimeMs,
        });
      }
    } catch {
      continue;
    }
  }

  return files;
}

function _discoverAntigravitySessions(
  cwdVariants: string[],
): DiscoveredSession[] {
  const brainDir = join(homedir(), '.gemini', 'antigravity', 'brain');
  const currentId = process.env['ANTIGRAVITY_CONVERSATION_ID'];
  const needles = _pathSearchNeedles(cwdVariants);
  const files: DiscoveredSession[] = [];

  for (const id of _safeReadDir(brainDir)) {
    if (id === currentId) {
      continue;
    }

    const transcriptPath = join(
      brainDir,
      id,
      '.system_generated',
      'logs',
      'transcript.jsonl',
    );
    if (!_isNonEmptyFile(transcriptPath)) {
      continue;
    }

    try {
      const raw = readFileSync(transcriptPath, 'utf8');
      if (_matchesWorkspace(raw, needles)) {
        files.push({
          path: transcriptPath,
          sessionId: id,
          label: `antigravity/${id.slice(0, 8)}`,
          sourceHint: 'antigravity',
          mtimeMs: statSync(transcriptPath).mtimeMs,
        });
      }
    } catch {
      continue;
    }
  }

  return files;
}

function _listTraceFiles(
  dirPath: string,
  sourceHint: AutoTrajectorySource | 'antigravity',
): DiscoveredSession[] {
  return _safeReadDir(dirPath)
    .filter((name) => name.endsWith('.jsonl') || name.endsWith('.json'))
    .map((name) => join(dirPath, name))
    .filter((filePath) => _isNonEmptyFile(filePath))
    .map((filePath) => ({
      path: filePath,
      sessionId: _sessionIdFromPath(filePath),
      label: basename(filePath),
      sourceHint,
      mtimeMs: statSync(filePath).mtimeMs,
    }))
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
}

function _cwdVariants(cwd: string): string[] {
  const variants = new Set<string>([cwd]);
  try {
    variants.add(realpathSync(cwd));
  } catch {
    // Ignore unresolvable symlinks.
  }
  return [...variants];
}

function _sessionIdFromPath(filePath: string): string {
  const fileName = basename(filePath);
  if (fileName === 'transcript.jsonl') {
    return basename(dirname(dirname(dirname(filePath))));
  }
  if (fileName === 'events.jsonl') {
    return basename(dirname(filePath));
  }
  return basename(fileName, extname(fileName));
}

function _encodeClaudePath(pathValue: string): string {
  return pathValue.replace(/[^a-zA-Z0-9-]/g, '-');
}

function _normalizeKey(value: string): string {
  return process.platform === 'win32' ? value.toLowerCase() : value;
}

function _pathSearchNeedles(cwdVariants: string[]): string[] {
  const needles = new Set<string>();
  for (const variant of cwdVariants) {
    needles.add(_normalizeKey(variant));
    needles.add(_normalizeKey(variant.replace(/\\/g, '/')));
    needles.add(_normalizeKey(variant.replace(/\\/g, '\\\\')));
  }
  return [...needles];
}

function _matchesWorkspace(content: string, needles: string[]): boolean {
  const haystack = _normalizeKey(content);
  return needles.some((needle) => haystack.includes(needle));
}

function _safeReadDir(dirPath: string): string[] {
  try {
    return existsSync(dirPath) && statSync(dirPath).isDirectory()
      ? readdirSync(dirPath)
      : [];
  } catch {
    return [];
  }
}

function _isNonEmptyFile(filePath: string): boolean {
  try {
    const stat = statSync(filePath);
    return stat.isFile() && stat.size > 0;
  } catch {
    return false;
  }
}
