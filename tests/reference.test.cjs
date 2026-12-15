'use strict';
const fs = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const {randomUUID} = require('node:crypto');
const {client} = require('..');
const read = file => fs.readFileSync(join(__dirname, '..', file),'utf8').replaceAll('\r\n','\n');

test('reference covers the complete server client and all examples parse without executing them',()=>{
  const sdk = client({origin:'https://example.test', credential:randomUUID(),
    transport:async()=>{throw Error('The map test must not make requests');}});
  for(const lang of ['', '.ro']) {
    const map = read('docs/SDK'+lang+'.md');
    const names = block => [...block.matchAll(/#fn-(\w+)\)$/gm)].map(m=>m[1]);
    const [server,browser] = map.split('## Browser · Widget (');
    assert.deepEqual(names(server).sort(),Object.keys(sdk).sort());
    assert.equal(names(browser).length,Number.parseInt(browser,10));
    const readme = read('README'+lang+'.md');
    assert.deepEqual(names(readme),names(map));
    const sections = map.split(/^### /m).slice(1);
    assert.equal(sections.length,names(map).length);
    for(const section of sections) {
      const [name] = names(section);
      const example = section.match(/^~~~js\n([\s\S]*?)\n~~~$/m)?.[1];
      assert.ok(name && example?.includes('.'+name+'('),name);
      new vm.Script('(async function () {\n'+example+'\n})',{filename:name});
    }
  }
});

test('both readmes point to packaged files and local navigation targets',()=>{
  for (const file of ['README.md','README.ro.md']) {
    const md = read(file);
    const targets = new Set([...md.matchAll(/<a id="([^"]+)"><\/a>/g)].map(m=>m[1]));
    for(const m of md.matchAll(/^## ([\w]+)$/gm))targets.add(m[1].toLowerCase());
    for(const link of md.matchAll(/\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g)) {
      const url = link[1] || link[2];
      if(url.startsWith('https://'))continue;
      if(url.startsWith('#'))assert.ok(targets.has(url.slice(1)),url);
      else assert.ok(fs.existsSync(join(__dirname,'..',url)),url);
    }
  }
});
