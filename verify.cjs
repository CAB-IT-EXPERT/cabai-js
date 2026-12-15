'use strict';
const fs=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
for(const row of fs.readFileSync(join(__dirname,'SHA256SUMS'),'utf8').trim().split(/\r?\n/)){
  const [expected,file]=row.split('  ');
  assert.match(file,/^(cab-ai-client\.cjs|browser\/widget\.js|docs\/SDK(\.ro)?\.md)$/);
  assert.equal(createHash('sha256').update(fs.readFileSync(join(__dirname,file))).digest('hex'),expected,file);
  console.log('Verified',file);
}
