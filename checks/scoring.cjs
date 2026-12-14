const fs=require('node:fs'),assert=require('node:assert/strict');
eval(fs.readFileSync('src/app/js/app/00b-scoring.js','utf8')+`
const rows=[{p:'A',f:1},{p:'B',f:2},{p:'C',f:2}];
const ratings={},reverse={};advanceRatings(ratings,rows);advanceRatings(reverse,[...rows].reverse());
assert.deepEqual(ratings,{A:1024,B:988,C:988});assert.deepEqual(reverse,ratings);
advanceRatings(ratings,rows);
assert.ok(ratings.A>1024&&ratings.A<1048);
assert.equal(weeklyMaximum([]),7);assert.equal(weeklyMaximum([5,3,2,1,0,0]),5);
const d={played:['A','B','C','D'],mainW:'A',sideW:'B',extra:[],tsBy:['A'],fl:'A',tbs:[]};
assert.match(scoreFriday(d).message,/1st/);
d.tbs.push({place:'1st',w:'A',l:['B']});
assert.match(scoreFriday(d).message,/3rd/);
d.tbs.push({place:'3rd',w:'D',l:['C']});
assert.deepEqual(scoreFriday(d).rows.map(x=>[x.player,x.total]),[['A',7],['B',3],['D',2],['C',1]]);
console.log('Scoring tests passed')
`);
