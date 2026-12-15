'use strict';
// Generate the two in-page references and the optional, separately cloned GitHub Wiki.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const wiki = path.resolve(root, '../cabai-js.wiki');
const base = 'https://github.com/CAB-IT-EXPERT/cabai-js';
const check = process.argv.includes('--check');
const pages = ['Accounts', 'Assistants', 'Training', 'Connections', 'Billing', 'Widget'];
const icons = ['🔑', '🤖', '📚', '💬', '🧾', '🌐'];
const introductions = [
  'Check your workspace and access first. Use a separate credential for each integration so you can withdraw one without interrupting the others.',
  'Start with the intended assistant and its authorized domain. Fetch a fresh revision before editing a draft. Review any changes in Studio before publishing.',
  'Connect your knowledge sources and install the widget. Confirm that the published assistant is using the intended content and never include server credentials in a page.',
  'Connect service data, conversations, shopping and scheduling. Test with invented records. Check the visitor’s identity on your server before reading a private record.',
  'Use these calls only from an authorized backend. Some operations affect real subscriptions or payments. Start with a read and review the amount and account before making a change.',
  'Load the Studio snippet once. After cabai:ready, start with open(). For optional actions check getPermissions() and handle a refusal even after an earlier successful check.'
];
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n','\n');
const update = (file, next) => {
  const prior = fs.existsSync(file) && read(file);
  if (check) assert.ok(prior === next, 'Regenerate ' + path.basename(file));
  else if (prior !== next) fs.writeFileSync(file, next);
};
const parse = suffix => {
  const sections = read(path.join(root, 'docs/SDK' + suffix + '.md')).split(/^## /m).filter(s=>s.includes('### ['));
  assert.equal(sections.length, pages.length);
  return sections.map((section,i)=>{
    const [title,...lines] = section.trim().split('\n');
    const body = lines.join('\n').trim();
    const methods = Array.from(body.matchAll(/^### \[.*#fn-([\w]+)\)$/gm), m=>m[1]);
    assert.ok(methods.length && title.endsWith('('+methods.length+')'), title);
    assert.equal(new Set(methods).size, methods.length);
    assert.equal(body.match(/^~~~js$/gm)?.length,methods.length);
    return {title,body,methods,page:pages[i],icon:icons[i]};
  });
};
const english = parse('');
const romanian = parse('.ro');
assert.deepEqual(english.map(s=>s.methods), romanian.map(s=>s.methods));
const total = groups => groups.reduce((n,group)=>n+group.methods.length,0);
const counts = total(english.slice(0,-1)) + ' Node.js · ' + english.at(-1).methods.length + ' Vanilla JS';
const start = '<!-- SDK:START -->', end = '<!-- SDK:END -->';
const id = group => 'sdk-' + group.page.toLowerCase();
const link = group => '['+group.icon+' '+group.title+']('+base+'/wiki/'+group.page+')';
const usage = 'Each snippet is a separate example. Supply the variables and IDs for your own integration. Run await inside an async function. Review write, publishing and payment operations before execution. They can change live data.';
for (const [suffix,groups] of [['',english],['.ro',romanian]]) {
  const ro = Boolean(suffix);
  const title = ro ? 'Harta completă a SDK-ului' : 'Complete SDK map';
  const file = path.join(root,'README'+suffix+'.md');
  const old = read(file);
  assert.equal(old.split(start).length,2);
  assert.equal(old.split(end).length,2);
  const lines = [
    start,'','<a id="sdk-map"></a>','','## 🗺️ '+title,'',
    '**'+total(groups)+' '+(ro?'funcții':'methods')+' · '+counts+'**','',
    ro ? 'Alege un capitol, apoi deschide lista. Fiecare semnătură duce la documentația funcției. Exemplele sunt independente. Înlocuiește variabilele cu valorile tale și folosește await într-o funcție async. Operațiile de scriere, publicare și plată pot modifica date reale.'
       : 'Pick a chapter and expand it. Each signature links to the corresponding online documentation. '+usage,'',
    ro?'| Capitol | Ghid |':'| Chapter | Guide |','| --- | --- |',
    ...groups.map(g=>'| ['+g.icon+' '+g.title+'](#'+id(g)+') | [Wiki ↗]('+base+'/wiki/'+g.page+') |'),''
  ];
  for (const g of groups) {
    lines.push('<a id="'+id(g)+'"></a>','','<details>','<summary><strong>'+g.icon+' '+g.title+'</strong></summary>','',
      g.body,'','['+(ro?'↑ Înapoi la hartă':'↑ Back to the map')+'](#sdk-map)','','</details>','');
  }
  lines.push(end);
  update(file,old.slice(0,old.indexOf(start))+lines.join('\n')+old.slice(old.indexOf(end)+end.length));
}
if (process.argv.includes('--wiki')) {
  assert.ok(fs.existsSync(path.join(wiki,'.git')) && fs.existsSync(path.join(wiki,'Home.md')), 'Clone the Wiki beside the SDK first');
  const index = ['# 🗺️ SDK map','', '**'+counts+'**','',
    'Start with the [browser installation]('+base+'/wiki/Browser) or [connect your server]('+base+'/wiki/Node). Each chapter contains method signatures, explanations and individual code samples.','',
    '| Choose a chapter | When to use it |','| --- | --- |',
    ...english.map((g,i)=>'| '+link(g)+' | '+introductions[i]+' |'),'',
    '[🇷🇴 Harta în română]('+base+'/blob/main/README.ro.md#sdk-map) · [📥 Download the release]('+base+'/releases/latest)','',
    '## Find a method','', 'Use your browser’s find command to locate a name. The link opens its entry in CAB AI Docs.',''];
  for (const [i,g] of english.entries()) {
    index.push('### '+g.icon+' '+g.title,'',g.methods.map(name=>'['+name+'](https://ai.cab-it.ro/en/docs/sdk-map#fn-'+name+')').join(' · '),'');
    const nav = [i>0 && link(english[i-1]),'[🗺️ Map]('+base+'/wiki/SDK-map)',i+1<english.length && link(english[i+1])].filter(Boolean).join(' · ');
    update(path.join(wiki,g.page+'.md'),['# '+g.icon+' '+g.title,'',nav,'',introductions[i],'',usage,'',g.body,'',nav,''].join('\n'));
  }
  update(path.join(wiki,'SDK-map.md'),index.join('\n'));
}
console.log((check?'Checked ':'Generated ')+counts+' in English and Romanian');
