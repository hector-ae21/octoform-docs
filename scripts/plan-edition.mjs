import { appendFile, readFile } from 'node:fs/promises';
import { planEditionPublication, planVersionPresentation } from './release-version.mjs';

const [mode, versionsPath, applicationVersion] = process.argv.slice(2);
if (!['publication', 'presentation'].includes(mode) || !versionsPath) {
  throw new Error('Usage: plan-edition publication|presentation VERSIONS_JSON [APPLICATION_VERSION]');
}
const versions = JSON.parse(await readFile(versionsPath, 'utf8'));

if (mode === 'publication') {
  const plan = planEditionPublication(versions, applicationVersion);
  const output = {
    edition: plan.edition,
    edition_title: plan.title,
    edition_aliases: plan.aliases.join(' '),
    highest_line: String(plan.highest),
  };
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(
      process.env.GITHUB_OUTPUT,
      `${Object.entries(output).map(([key, value]) => `${key}=${value}`).join('\n')}\n`,
    );
  }
  console.log(JSON.stringify(output));
} else {
  for (const { version, property, value } of planVersionPresentation(versions)) {
    process.stdout.write(`${version}\t${property}\t${value}\n`);
  }
}
