import { createRequire } from 'node:module';
import { copyFileSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const require = createRequire((process.env.NATIVE_DEPS ?? '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright') + '/package.json');
const { chromium } = require('playwright');
const root = process.env.REVIEW_ROOT ?? '/workspace/scratch/6dfc67d3aed9/reading-center-review';
const bundle = process.argv[2] ?? root + '/baseline';
const label = process.argv[3] ?? 'baseline';
const dir = root + '/runs/' + label;
for (const part of ['vault/.obsidian/plugins/wayfarer', 'profile', 'xdg']) mkdirSync(dir + '/' + part, { recursive: true });
for (const file of ['main.js', 'manifest.json', 'styles.css']) copyFileSync(bundle + '/' + file, dir + '/vault/.obsidian/plugins/wayfarer/' + file);
const short = '# kkk\n\n## Start\n[Bad Kreuzen](geo:48.267,14.807)\n\ngzuztj\nghfghfh\n\n## ööööö\n[Tischlerei](geo:48.268,14.81)\n\nfhfghfgjhf\n\nfghfhfgj\n\n## gfgjfgjfgjf\n[Wellnesshotel Aumühle](geo:48.265,14.83)\n\n## hjgjhgjhg\n[Bad Kreuzen](geo:48.267,14.807)';
const long = '# Long trip\n\n## Start\n[Start](geo:35,139)\n\n' + Array.from({length:100}, (_,i) => `Paragraph ${i} before.\n\n`).join('') + '## Destination\n[Bad Kreuzen](geo:48.267,14.807)\n\n' + Array.from({length:100}, (_,i) => `Paragraph ${i} after.\n\n`).join('');
const fixtures = { Short: short, 'Short trailing newline': short + '\n', Long: long, First: '## Arrival\n[Bad Kreuzen](geo:48.267,14.807)\n' };
for (const [name,note] of Object.entries(fixtures)) writeFileSync(dir + '/vault/' + name + '.md', note);
writeFileSync(dir + '/vault/.obsidian/community-plugins.json', '["wayfarer"]');
writeFileSync(dir + '/vault/.obsidian/core-plugins.json', '["backlink"]');
writeFileSync(dir + '/vault/.obsidian/backlink.json', JSON.stringify({backlinkInDocument:true,backlinksInDocument:true}));
writeFileSync(dir + '/vault/.obsidian/app.json', '{"safeMode":false}');
writeFileSync(dir + '/vault/.obsidian/plugins/wayfarer/data.json', JSON.stringify({ autoOpen:false, googleApiKey:'', tileUrl:'https://tiles.test/{z}/{x}/{y}.png', tileAttribution:'Test', dayHeadingLevel:2, overviewHeadingLevel:0, followCursor:false, uiLanguage:'en' }));
writeFileSync(dir + '/profile/obsidian.json', JSON.stringify({ autoUpdate:false, vaults:{test:{path:dir+'/vault',ts:Date.now(),open:true}} }));
writeFileSync(dir + '/vault/.obsidian/workspace.json', JSON.stringify({main:{id:'main',type:'split',direction:'vertical',children:[{id:'tabs',type:'tabs',children:[{id:'note',type:'leaf',state:{type:'markdown',state:{file:'Short.md',mode:'preview'}}}]}]},right:{id:'right',type:'split',direction:'horizontal',width:650,children:[{id:'map-tabs',type:'tabs',children:[{id:'map-empty',type:'leaf',state:{type:'empty'}}]}]},active:'note'}));
const context = await chromium.launchPersistentContext(dir + '/profile', { executablePath:process.env.OBSIDIAN_BIN ?? root+'/obsidian/obsidian-1.15.1/obsidian', headless:true, args:['--ozone-platform=headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage'],env:{...process.env,XDG_CONFIG_HOME:dir+'/xdg'},viewport:null,timeout:30000 });
const page = context.pages()[0], errors = [], results = [];
page.on('pageerror', e => errors.push(String(e)));
await context.route('https://tiles.test/**', route => route.fulfill({ contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e8eee1"/></svg>' }));
try {
  await page.setViewportSize({width:1600,height:1000});
  await page.waitForFunction(() => window.app?.workspace?.layoutReady);
  const trust = page.getByRole('button',{name:'Trust author and enable plugins',exact:true});
  if (await trust.count()) await trust.click();
  await page.waitForFunction(() => !!app.plugins.plugins.wayfarer);
  await page.evaluate(async () => { app.workspace.leftSplit.collapse(); window.__md=app.workspace.getLeavesOfType('markdown')[0].view; const p=app.plugins.plugins.wayfarer;p.refresh();await p.openMap(); });
  await page.waitForTimeout(800);
  await page.evaluate(async () => { const p=app.plugins.plugins.wayfarer;p.refresh();await p.openMap(); });
  await page.waitForFunction(() => app.workspace.getLeavesOfType('wayfarer').some(l=>l.view.isReady));
  await page.evaluate(() => {window.__v=app.workspace.getLeavesOfType('wayfarer').find(l=>l.view.isReady).view;window.__trace=[];const center=__v.centerPreview?.bind(__v);if(center)__v.centerPreview=(view,line,path,revision,attempt=0)=>{const p=view.previewMode;__trace.push({line,reported:p.getScroll(),attempt});return center(view,line,path,revision,attempt);};});
  for (const [name,note] of Object.entries(fixtures)) {
    await page.evaluate(async name => {await __md.leaf.openFile(app.vault.getAbstractFileByPath(name+'.md'),{state:{mode:'preview'}});app.plugins.plugins.wayfarer.refresh();}, name);
    await page.waitForTimeout(500);
    for (const action of ['pin','go-to-line']) {
      await page.evaluate(() => {__md.setEphemeralState({line:0});__trace.length=0;});
      await page.waitForTimeout(250);
      await page.evaluate(() => {window.__stop=__v.itinerary.stops.filter(s=>s.name==='Bad Kreuzen').at(-1);__v.chooseDay(__v.itinerary.days.find(d=>d.index===__stop.dayIndex));__v.flyToStop(__stop);});
      await page.waitForTimeout(500);
      if (action==='pin') {
        await page.evaluate(() => {app.workspace.setActiveLeaf(__v.leaf,{focus:true});__v.markers.get(__stop).fire('click');});
      } else {
        await page.evaluate(() => __v.markers.get(__stop).openPopup());
        await page.getByText('Go to line',{exact:true}).click();
      }
      await page.waitForTimeout(1000);
      const state=await page.evaluate(() => {const root=__md.previewMode.containerEl,scroll=root.matches('.markdown-preview-view')?root:root.querySelector('.markdown-preview-view')??root;const a=[...root.querySelectorAll('a')].filter(a=>a.textContent==='Bad Kreuzen').at(-1),b=a?.getBoundingClientRect(),r=scroll.getBoundingClientRect();return {line:__stop.line,reported:__md.previewMode.getScroll(),scrollTop:scroll.scrollTop,scrollHeight:scroll.scrollHeight,viewport:scroll.clientHeight,ratio:b&&b.height?((b.top+b.bottom)/2-r.top)/scroll.clientHeight:null,mode:__md.getMode(),trace:__trace,classes:a?.parentElement.className,backlinks:!!root.querySelector('.embedded-backlinks')};});
      const result={name,action,...state};results.push(result);console.log(JSON.stringify(result));
      if(label!=='baseline') assert(name==='First' ? state.scrollTop===0 && state.ratio>=0 && state.ratio<0.55 : state.ratio>0.45 && state.ratio<0.55, 'Reading target alignment: '+name+' '+action+' '+state.ratio);
      await page.screenshot({path:dir+'/'+name.replaceAll(' ','-')+'-'+action+'.png'});
    }
    assert.equal(readFileSync(dir+'/vault/'+name+'.md','utf8'),note,'source note unchanged');
  }
  writeFileSync(dir+'/result.json',JSON.stringify({results,errors},null,2));
  assert.equal(errors.length,0,'no renderer errors');
} catch(e) {console.error(e.stack??String(e));try{console.error((await page.locator('body').innerText()).slice(-5000));await page.screenshot({path:dir+'/failure.png'});}catch{}process.exitCode=1;}
finally {await context.close();}
