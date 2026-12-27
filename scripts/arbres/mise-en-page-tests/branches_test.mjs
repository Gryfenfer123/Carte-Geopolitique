import {computeGenerationRows, computeBranches, branchColor} from './branches.mjs';
const ok=(c,m)=>{if(!c){console.log('ECHEC',m);process.exitCode=1}};
const rows=computeGenerationRows([{y:0,birth:1800},{y:50,birth:1805},{y:640,birth:1830},{y:700,birth:null},{y:1300,birth:1860}],340);
ok(rows.length===3,'3 rangées'); ok(rows[0].count===2&&rows[0].years[0]===1800&&rows[0].years[1]===1805,'rangée 1'); ok(rows[1].years[0]===1830,'rangée 2');
// A + B -> C, D ; C -> E ; D -> F ; X (conjoint sans parent) + C -> G
const parentsOf=new Map([['C',['A','B']],['D',['A','B']],['E',['C','X']],['F',['D']],['G',['Y','D']]]);
const br=computeBranches({ids:['A','B','C','D','E','F','G','X','Y'],parentsOf,birth:id=>({C:1800,D:1805}[id]??null),female:id=>id==='B'||id==='X'||id==='Y'});
ok(br.get('C')===0&&br.get('D')===1,'souches: C=0, D=1');
ok(br.get('E')===0,'E suit C (père)'); ok(br.get('F')===1,'F suit D'); ok(br.get('G')===1,'G suit D (Y est une femme)');
ok(!br.has('A')&&!br.has('X'),'souche et conjoint sans branche');
ok(branchColor(undefined)===null&&branchColor(9)===branchColor(1),'palette cyclique');
console.log(process.exitCode?'KO':'branches ok');
