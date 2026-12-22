import * as M from '../src/model.js'; import assert from 'node:assert';
// every version can be built, breaks exactly one note, and the original setting repairs it
const seen={},fails={},props={},T=Date.now(); const N=+process.argv[2]||300; let mn=0;
for(let i=0;i<N;i++){const v=M.version(M.newCode()); assert(v.fix,'no fix '+v.code); const f=v.fix; const j=M.judge(f.brief,M.measure(f.bad)); assert.equal(j.filter(x=>!x.ok).length,1); assert(M.judge(f.brief,M.measure(f.good)).every(x=>x.ok)); assert.equal(M.diffs(f.good,f.bad).length,1); seen[v.brief]=(seen[v.brief]||0)+1; fails[f.fail+(f.everywhere?'':'*')]=(fails[f.fail+(f.everywhere?'':'*')]||0)+1; props[f.prop]=(props[f.prop]||0)+1; assert.deepEqual(M.version(v.code),v);}
console.log(N,'versions ok',((Date.now()-T)/N/2).toFixed(0)+'ms each',seen,fails,props);
// each brief has a passing cue; naive cues do not pass
const A=M.AIMS,c=(l,a,v,g)=>({lamp:l,aim:A[a].p,level:v,gel:g}); const show=(n,b,x)=>{const m=M.measure(x),j=M.judge(b,m);console.log(n.padEnd(34),b,j.map(k=>`${k.id}:${k.ok?'ok':'FAIL '+k.bad}`).join('  '));return j.every(k=>k.ok)};
for(const b in M.BRIEFS) assert(!show('everything front, no color, full',b,[c('fl','ghost',1,'clear'),c('fr','horatio',1,'clear'),c('foot','watch',1,'clear')]));
show('designer cue','armor',[c('back','ghost',1,'pale'),c('fr','horatio',.35,'clear'),c('top','ghost',.8,'pale')]);
show('designer cue','father',[c('fl','ghost',1,'pale'),c('fr','horatio',.5,'amber'),c('foot','horatio',.25,'amber')]);
show('designer cue','giant',[c('foot','ghost',1,'pale'),c('fr','horatio',.5,'clear'),c('fl','horatio',.5,'clear')]);
const d=[c('back','ghost',1,'pale'),c('fr','horatio',.5,'clear'),c('sr','ghost',.5,'deep')];d.forEach((x,i)=>{const e=M.effects(d,i);console.log(x.lamp,Object.entries(e).map(([k,v])=>`${k} ${v.d.toFixed(2)} ${v.txt}`).join(' | '))});
console.log('cloak',Object.keys(M.GELS).map(g=>g+' '+M.cloakY(g).toFixed(4)).join(', '),'darkest',M.darkest()); assert.equal(M.darkest(),'deep');
