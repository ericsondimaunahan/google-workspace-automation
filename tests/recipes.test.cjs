const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');
const root = resolve(__dirname, '../recipes');
function recipe(name, globals = {}) {
  const ctx = vm.createContext({Date, console, ...globals});
  new vm.Script(readFileSync(resolve(root, name + '.gs'), 'utf8'), {filename:name}).runInContext(ctx);
  return ctx;
}
const plain = data => JSON.parse(JSON.stringify(data));
const dayKey = d => d.toISOString().slice(0, 10);
const date = s => new Date(s + 'T00:00:00Z');

test('every .gs recipe parses in V8', () => {
  const files = readdirSync(root).filter(f => f.endsWith('.gs'));
  assert.equal(files.length, 5);
  for (const f of files) recipe(f.slice(0, -3));
});
test('Drive caps the result and treats a formula-looking name as text', () => {
  const c = recipe('drive-folder-inventory');
  const data = ['=1+1','Safe','Hidden'].map(name => ({
    getName:()=>name,getUrl:()=> 'https://example.test/f',getMimeType:()=> 'text/plain',getLastUpdated:()=>date('2027-01-01')
  }));
  const out = c.collectDriveFiles_({hasNext:()=>data.length>0,next:()=>data.shift()},2);
  assert.equal(out.truncated, true);
  assert.deepEqual(Array.from(out.rows,r=>r[0]),["'=1+1","Safe"]);
});
test('Sheets includes overdue and inclusive cutoff; skips done, far ahead, and text dates', () => {
  const c = recipe('sheets-due-soon');
  const result = c.selectDueTasks_([
    ['Status','Due','Owner','Task'],['Open',date('2027-01-09'),'Pat','Cutoff'],
    ['Open',date('2027-01-10'),'Pat','Future'],['Done',date('2027-01-01'),'Pat','Done'],
    ['Open',date('2027-01-01'),'Pat','=1+2'],['Open','2027-01-03','Pat','Invalid'],
    ['Open',date('2027-01-02'),'Pat','Today']
  ],'2027-01-02','2027-01-09',dayKey);
  assert.equal(result.invalidDates,1);
  assert.deepEqual(Array.from(result.rows,r=>[r[0],r[4]]),[["'=1+2","Overdue"],["Today","Today"],["Cutoff","Upcoming"]]);
  assert.equal(c.addDueDays_('2028-02-27',3),'2028-03-01');
  assert.throws(()=>c.selectDueTasks_([['Task','Task','Owner','Due','Status']],'','',dayKey),/exactly one/);
});
test('Docs substitutes literal dollar signs, repeated tokens, and no recursive replacements', () => {
  const c=recipe('docs-from-template');
  let s='{{OWNER}} / {{PRICE}} / {{OWNER}}';
  const node={
    asText(){return this},getText:()=>s,getAttributes:()=>({}),
    insertText:(n,t)=>{s=s.slice(0,n)+t+s.slice(n)},
    deleteText:(i,j)=>{s=s.slice(0,i)+s.slice(j+1)},setAttributes:()=>{}
  };
  const body={findText:(pattern,prior)=>{
    const re=new RegExp(pattern,'g');
    if(prior)re.lastIndex=prior.getEndOffsetInclusive()+1;
    const m=re.exec(s);if(!m)return null;
    return {getElement:()=>node,getStartOffset:()=>m.index,getEndOffsetInclusive:()=>m.index+m[0].length-1};
  }};
  assert.throws(()=>c.findDocTokens_(body,{OWNER:'Jamie'}),/PRICE/);
  c.applyDocTokens_(c.findDocTokens_(body,{OWNER:'J. {{PRICE}}',PRICE:'$24'}));
  assert.equal(s,'J. {{PRICE}} / $24 / J. {{PRICE}}');
});
test('Slides preview detects both missing and unmapped tokens', () => {
  const c=recipe('slides-from-template');
  const deck={getSlides:()=>[{getShapes:()=>[{getText:()=>({asString:()=> 'Week of {{DATE}}: {{TEAM}}'})}]}]};
  assert.deepEqual(plain(c.validateSlidesTokens_(deck,{DATE:'Tomorrow',TEAM:'Ops'})),['DATE','TEAM']);
  assert.throws(()=>c.validateSlidesTokens_(deck,{DATE:'Tomorrow',FOO:'Bar'}),/FOO.*TEAM/);
});
test('Calendar exports all-day inclusive end and protects formula-like titles', () => {
  const c=recipe('calendar-agenda');
  const event={isAllDayEvent:()=>true,getTitle:()=>'=1+1',getStartTime:()=>date('2027-01-01'),getEndTime:()=>date('2027-01-03')};
  assert.deepEqual(plain(c.calendarRows_([event],dayKey,d=>d.toISOString())),[['2027-01-01','2027-01-02',"'=1+1",'All day']]);
});
