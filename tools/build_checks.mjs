#!/usr/bin/env node
/**
 * Build .devcontainer/lesson-checks/ from the lesson files.
 *
 *     node tools/build_checks.mjs path/to/modules/1-install-load-and-query
 *
 * It reads every lesson.mdx in order and pulls out the code blocks the way a
 * student meets them: a Java block titled `src/main/java/Name.java` becomes a
 * file, and a `bash` block becomes a command to run. Where a lesson shows the
 * expected output in a `text` or `json` block straight after a command, that
 * block is the expectation. `lab-check --full` replays the result inside the
 * Codespace.
 *
 * The script then runs the replay itself, using this repository's lab-check,
 * and stops if a command does not print what its lesson shows. It needs Java,
 * Maven and Node. Rerun it whenever a lesson changes.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(REPO, '.devcontainer', 'lesson-checks');

// Commands a student runs but the replay must not: they change the shell's own
// state, open an editor, or install a skill into the folder.
const SKIP_BASH = /^(export |code |relate skill install)/m;
const FENCE = /^```([\w-]+)?([^\n]*)\n([\s\S]*?)^```$/gm;
// Lessons 1 to 4 share one folder. Challenge 5 starts clean and 6 and 7 build on it.
const FOLDER = { 1: 'lessons', 2: 'lessons', 3: 'lessons', 4: 'lessons', 5: 'challenge', 6: 'challenge', 7: 'challenge' };

function field(text, key) {
  const match = text.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
  return match ? match[1].trim() : '';
}

function extract(moduleDir) {
  const steps = [];
  const lessons = readdirSync(join(moduleDir, 'lessons'))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  for (const lesson of lessons) {
    const meta = readFileSync(join(moduleDir, 'lessons', lesson, 'lesson.yml'), 'utf8').replace(/\r\n/g, '\n');
    const order = parseInt(field(meta, 'order'), 10);
    const kindWord = field(meta, 'type') === 'challenge' ? 'Challenge' : 'Lesson';
    const title = `${kindWord} ${order}: ${field(meta, 'title')}`;
    const text = readFileSync(join(moduleDir, 'lessons', lesson, 'lesson.mdx'), 'utf8').replace(/\r\n/g, '\n');
    const base = { lesson, title, dir: FOLDER[order] };
    let last = null;
    for (const match of text.matchAll(FENCE)) {
      const [, lang = '', attrs, body] = match;
      const named = attrs.match(/title="([^"]+)"/);
      if (lang === 'bash') {
        last = null;
        if (SKIP_BASH.test(body)) continue;
        const first = body.trim().split('\n')[0].slice(0, 70);
        last = { ...base, kind: 'bash', label: first, body, expect: null };
        steps.push(last);
      } else if (lang === 'java' && named && named[1].startsWith('src/main/java/')) {
        steps.push({ ...base, kind: 'file', label: named[1], body });
        last = null;
      } else if ((lang === 'text' || lang === 'json') && last && named?.[1] === 'Output') {
        last.expect = body;
        last = null;
      } else if (lang === 'json' && last) {
        last.expect = body;
        last = null;
      } else {
        last = null;
      }
    }
  }
  return steps;
}

function write(steps) {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const rows = [];
  steps.forEach((step, index) => {
    const id = String(index + 1).padStart(3, '0');
    writeFileSync(join(OUT, `${id}.body`), step.body);
    if (step.expect !== null && step.expect !== undefined) writeFileSync(join(OUT, `${id}.expect`), step.expect);
    rows.push([step.kind, step.lesson, step.title, step.dir, step.label.replace(/\t/g, ' '), id].join('\t'));
  });
  writeFileSync(join(OUT, 'manifest.tsv'), rows.join('\n') + '\n');
}

function main() {
  if (process.argv.length !== 3) {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^[^\n]*\n\/\*\*\n/, '').replace(/^ \* ?/gm, ''));
    return 2;
  }
  const steps = extract(resolve(process.argv[2]));
  write(steps);

  // Replay in a scratch copy of the share folder, the way the container lays it out.
  const share = mkdtempSync(join(tmpdir(), 'lab-share-'));
  try {
    cpSync(join(REPO, 'lab', 'pom.xml'), join(share, 'pom.xml'));
    cpSync(join(REPO, 'lab', '.mvn'), join(share, '.mvn'), { recursive: true });
    cpSync(OUT, join(share, 'lesson-checks'), { recursive: true });
    const run = spawnSync('bash', [join(REPO, '.devcontainer', 'bin', 'lab-check'), '--full'], {
      stdio: 'inherit',
      env: { ...process.env, LAB_SHARE: share, LAB_DIR: join(REPO, 'lab') },
    });
    const commands = steps.filter((s) => s.kind === 'bash');
    const compared = commands.filter((s) => s.expect !== null && s.expect !== undefined).length;
    console.log(`\n${steps.length} steps, ${commands.length} commands run, ${compared} compared with lesson text, ${commands.length - compared} run for success only`);
    if (run.status !== 0) {
      console.log('The replay failed. The files in .devcontainer/lesson-checks are not trustworthy.');
      return 1;
    }
  } finally {
    rmSync(share, { recursive: true, force: true });
  }
  return 0;
}

process.exit(main());
