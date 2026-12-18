// PostToolUse hook: after Claude edits a TypeScript file, run the type check.
// Exit code 2 sends the compiler errors back to Claude so it fixes them right away.
import { execSync } from 'node:child_process';

let input = '';
for await (const chunk of process.stdin) input += chunk;
const file = JSON.parse(input || '{}').tool_input?.file_path ?? '';
if (!file.endsWith('.ts')) process.exit(0);

try {
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
} catch (error) {
  process.stderr.write(`Type check failed after editing ${file}:\n${error.stdout}`);
  process.exit(2);
}
