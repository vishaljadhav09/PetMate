import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const ROOT = join(__dirname, '../../../..');

function tsxFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return tsxFiles(path);
    return entry.name.endsWith('.tsx') ? [path] : [];
  });
}

// Reanimated's `entering` leaves a view at an outdated position when Android resizes the modal
// around it, so buttons stop reacting to taps. `EnterView` explains the details.
it('uses EnterView instead of the entering prop', () => {
  const offenders = [...tsxFiles(join(ROOT, 'src')), ...tsxFiles(join(ROOT, 'app'))].filter(
    (path) => /\sentering=\{/.test(readFileSync(path, 'utf8'))
  );
  expect(offenders).toEqual([]);
});
