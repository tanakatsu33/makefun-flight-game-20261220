import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { buildDossier } from '../vendor/makefun-game.ts';
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
const output=process.argv[2]||'/tmp/firstlight-output-a';
const actual=readFileSync(resolve(output,'dossier.json'));
assert(actual.equals(Buffer.from(buildDossier(output,caps))));assert(actual.length<=1572864);
const shots=readdirSync('screenshots');assert.equal(shots.length,3);
for(const file of shots){
  const b=readFileSync('screenshots/'+file);assert(b.length<=262144);assert.equal(b.readUInt16BE(0),0xffd8);
  let offset=2,dimensions;
  while(offset<b.length){assert.equal(b[offset],0xff);const marker=b[offset+1],length=b.readUInt16BE(offset+2);
    if([0xc0,0xc1,0xc2].includes(marker)){dimensions=[b.readUInt16BE(offset+7),b.readUInt16BE(offset+5)];break;}offset+=length+2;
  }
  assert.deepEqual(dimensions,[1280,800]);console.log(`${file}: ${dimensions.join('×')}, ${b.length} bytes`);
}
for(const name of readdirSync('game').filter(n=>n.endsWith('.js'))){
  const path=resolve('game',name),text=readFileSync(path,'utf8');
  for(const match of text.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)){
    assert(match[1].startsWith('./'));assert(existsSync(resolve(dirname(path),match[1])));
  }
}
assert.equal(readFileSync('.makefun/owner.json','utf8'),'{"wallet": "9WcGoXawxZGYMXsM11csrNwkRbMfxCDux32AmPegg3hy"}');
assert(readFileSync('LICENSE','utf8').startsWith('SPDX-License-Identifier: MIT'));
assert(readFileSync('vendor/makefun-game.ts').equals(readFileSync('/home/hatch/workspace/makefun/best-flight-game-20261220-1200-kit/starter/vendor/makefun-game.ts')));
console.log(`PASS: screenshot caps, local references, owner claim, license, unchanged vendor and exact dossier (${actual.length} bytes).`);
