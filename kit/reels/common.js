const $=i=>document.getElementById(i),R=Math.PI/180,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const out3=x=>1-Math.pow(1-cl(x),3),back=x=>{x=cl(x);return 1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2)},io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},sm=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const art=n=>`art/${n}.webp`;
const ready=async()=>{await Promise.all([...document.images].map(i=>i.decode().catch(()=>{throw Error('picture missing: '+i.src)})));await document.fonts.ready;await document.fonts.ready};
// The Reels app covers the top, the bottom and the right edge. Words must stay inside this box.
const SAFE={l:56,r:1024,t:170,b:1530};
const rects=e=>{const g=document.createRange();g.selectNodeContents(e);return[...g.getClientRects()].filter(r=>r.width>4)};
function auditText(e,name,P,maxLines=4){const q=rects(e);if(!q.length)return;const l=Math.min(...q.map(r=>r.left)),r=Math.max(...q.map(r=>r.right)),t=Math.min(...q.map(r=>r.top)),b=Math.max(...q.map(r=>r.bottom));
 if(l<SAFE.l-4||r>SAFE.r+4)P.push(`${name}: runs past the side (${Math.round(l)} to ${Math.round(r)}, allowed ${SAFE.l} to ${SAFE.r})`);
 if(t<SAFE.t||b>SAFE.b)P.push(`${name}: sits under the app's buttons (${Math.round(t)} to ${Math.round(b)}, allowed ${SAFE.t} to ${SAFE.b})`);
 const tops=[];for(const x of q)if(!tops.some(y=>Math.abs(y-x.top)<x.height*.5))tops.push(x.top);if(tops.length>maxLines)P.push(`${name}: ${tops.length} lines, shorten it`)}
// Emoji as pictures (Twemoji), so they look the same on every computer
const emoji=s=>s.replace(/[\u{1f1e6}-\u{1f1ff}]{2}|\p{Extended_Pictographic}(\ufe0f)?([\u{1f3fb}-\u{1f3ff}])?(\u200d\p{Extended_Pictographic}\ufe0f?)*/gu,m=>{let k=[...m].map(x=>x.codePointAt(0).toString(16));if(!k.includes('200d'))k=k.filter(x=>x!=='fe0f');return`<img class="em" alt="${m}" src="../node_modules/@twemoji/svg/${k.join('-')}.svg">`});
