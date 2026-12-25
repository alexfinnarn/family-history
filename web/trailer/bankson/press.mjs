// Make the film's drawings small enough for git. `npm run bankson` runs this first.
//
// A new drawing arrives in color, though it is only ink on paper. This keeps it, untouched, in
// originals/, which git ignores, and leaves a gray copy a third of the size in drawings/.
import { constants } from 'node:fs';
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const HERE = 'web/trailer/bankson';
await mkdir(`${HERE}/originals`, { recursive: true });

/** Copy a drawing to originals/. A second try at one gets a number, so no original is written over. */
const keep = async name => {
  for (let n = 1; ; n++) {
    try {
      return await copyFile(`${HERE}/drawings/${name}.png`, `${HERE}/originals/${name}${n > 1 ? `-${n}` : ''}.png`, constants.COPYFILE_EXCL);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
};

let pressed = 0;
for (const file of await readdir(`${HERE}/drawings`)) {
  if (!file.endsWith('.png')) continue;
  const path = `${HERE}/drawings/${file}`;
  if ((await sharp(path).metadata()).channels < 3) continue;
  // Read it all before anything is written, so a broken file stops here.
  const gray = await sharp(path).flatten({ background: '#fff' }).toColourspace('b-w').png({ compressionLevel: 9 }).toBuffer();
  await keep(file.slice(0, -4));
  await writeFile(path, gray);
  pressed++;
}
console.log(`${pressed} new drawing${pressed === 1 ? '' : 's'} made gray`);
