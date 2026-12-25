// Read every line in lines.json with the Mac's own voices, to stand in until relatives record them.
//
//   node web/trailer/bankson/scratch.mjs
//
// A real recording goes in the same folder under the same name. This never writes over one that is there.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';

const HERE = 'web/trailer/bankson';
const VOICES = { clerk: ['Reed (English (US))', 150], estate: ['Rocko (English (US))', 150], jury: ['Grandpa (English (US))', 165], trustee: ['Ralph', 140], second: ['Rocko (English (UK))', 145], third: ['Grandpa (English (UK))', 140], lawyer: ['Rocko (English (US))', 150], judge: ['Eddy (English (UK))', 145], murphy: ['Reed (English (UK))', 135], justice: ['Daniel', 150], margaret: ['Grandma (English (US))', 150], abraham: ['Eddy (English (US))', 150] };

mkdirSync(`${HERE}/voices`, { recursive: true });
for (const { id, who, says } of JSON.parse(readFileSync(`${HERE}/lines.json`, 'utf8'))) {
  const out = `${HERE}/voices/${id}.wav`;
  const [voice, rate] = VOICES[who];
  if (!existsSync(out)) execFileSync('say', ['-v', voice, '-r', rate, '-o', out, '--data-format=LEI16@44100', says.toLowerCase().replace('john h.', 'john H')]);
}
