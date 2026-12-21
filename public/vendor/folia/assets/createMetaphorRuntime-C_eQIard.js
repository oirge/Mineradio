import{B as e,Et as t,K as n,L as r,M as i,Ot as a,P as o,Q as s,U as c,V as l,_ as u,f as d,gt as f,ht as p,jt as m,k as h,kt as g,lt as _,nt as v,q as y,rt as b,v as x}from"./three-CEy5VIcl.js";import{Ba as S,Et as C,Sa as w,St as ee,Tt as T,Va as te,dt as ne,lt as re,sa as ie,va as E,vr as D,vt as ae,xa as oe,za as se}from"./localPlayerData-DwWu3C-S.js";import{r as ce,t as O}from"./graphemeTiming-BhIjEJVM.js";import{i as le,r as ue}from"./wordSegmentation-7tdsRTcr.js";var de=(e,t=500)=>{if(typeof window.requestIdleCallback!=`function`){let t=window.setTimeout(e,50);return()=>window.clearTimeout(t)}let n=window.requestIdleCallback(e,{timeout:t});return()=>window.cancelIdleCallback(n)},fe=1024,pe=80,k=Math.PI*2,me=2,A=(e,t)=>({shape:e,x:0,y:0,sx:1,sy:1,param:0,born:0,rot:0,ink:0,tone:0,accent:0,ampX:0,ampY:0,w1:0,w2:0,p1:0,p2:0,parent:-1,orbit:0,orbitSpeed:0,steady:!1,pulse:0,...t}),j=(e,t,n)=>({shape:t,x:0,y:0,sx:1,sy:1,param:0,born:0,rot:0,ink:0,tone:0,accent:0,ampX:0,ampY:0,w1:.06+e()*.1,w2:.06+e()*.1,p1:e()*k,p2:e()*k,parent:-1,orbit:0,orbitSpeed:0,steady:!1,pulse:0,...n}),he=e=>{let t=(e.x1-e.x0)/2,n=(e.y1-e.y0)/2;return{halfW:t,halfH:n,reach:Math.max(t,n,2)}},ge=(e,t,n,r)=>{let i=t()*k,a=Math.cos(i),o=Math.sin(i),s=Math.min((e.halfW+n)/Math.max(.001,Math.abs(a)),(e.halfH+n)/Math.max(.001,Math.abs(o)))+t()*r;return{x:a*s,y:o*s}},_e=(e,t,n,r)=>{let i=[],a=he(e),{halfW:o,halfH:s,reach:c}=a,l=n*(r?1.5:1),u=e=>Math.round(e*l+t()*.6*Math.min(1,l)),d=(e,n)=>e+t()*(n-e),f=(e,n)=>{let r=t()*k,i=d(e,n);return{x:Math.cos(r)*i*(o/c+.6),y:Math.sin(r)*i*(s/c+.6)}};for(let e=u(4);e>0;--e){let e=d(.5,1.4)*c;i.push(j(t,0,{...f(c*.5,c*2.4),sx:e,sy:e,tone:d(.5,1),ampX:d(.3,1.2),ampY:d(.3,1),pulse:.5}))}for(let e=r?Math.min(2,u(1.2)):u(3);e>0;--e){let e=(r?d(.1,.24):d(.25,.7))*c,n=d(.2,.9),o=d(.2,.8),s=r?f(c*.2,c*1.6):ge(a,t,e*1.4+.2+Math.max(n,o)*me,c),l=i.length;i.push(j(t,0,{...s,sx:e,sy:e,ink:1,tone:.6,ampX:n,ampY:o,pulse:1}));for(let n=2+Math.floor(t()*2);n>0;--n){let n=e*d(.12,.3);i.push(j(t,0,{sx:n,sy:n,ink:1,parent:l,orbit:e*d(.55,.85),orbitSpeed:(t()<.5?-1:1)*d(.08,.22),pulse:.4}))}}if(!r)for(let e=u(4);e>0;--e){let e=d(.18,.45),n=Math.floor(t()*4),r=d(-1,1),a=d(.35,.9);i.push(j(t,0,{x:n<2?r*o:(n===2?-1:1)*(o+a),y:n<2?(n===0?-1:1)*(s+a):r*s,sx:e,sy:e,ink:1,ampX:d(.1,.45),ampY:d(.1,.45),pulse:.8}))}for(let e=u(1.6);e>0;--e){let e=d(.9,1.5)*Math.min(1.6,Math.max(.45,Math.min(o,s)*.9));i.push(j(t,0,{x:d(-.9,.9)*o,y:d(-.9,.9)*s,sx:e,sy:e,accent:1,tone:.4,ampX:d(.3,.9)*Math.min(1.5,o),ampY:d(.2,.6)*Math.min(1.5,s),pulse:1}))}for(let e=u(.8);e>0;--e){let e=d(.5,1.5)*c,n=t()<.35;i.push(j(t,1,{...f(0,c*2),sx:e,sy:e,ink:+!n,accent:+!!n,ampX:d(0,.4),ampY:d(0,.4)}))}return i.slice(0,pe)},ve=(...e)=>{let t=[];for(let n of e){let e=t.length;for(let r of n)t.push(r.parent>=0&&e>0?{...r,parent:r.parent+e}:r)}return t},M=(e,t,n,r,i,a,o,s,c,l,u,d=0)=>{if(t>=1024)return t;let f=t*10;return e[f]=r,e[f+1]=i,e[f+2]=a,e[f+3]=o,e[f+4]=s,e[f+5]=c,e[f+6]=l,e[f+7]=u,e[f+8]=n,e[f+9]=d,t+1},ye=(e,t,n,r,i,a=1/0,o=640)=>{let s=0,c=[],l=[];for(let u of e){if(s>=o)break;let e=u.x+u.ampX*r*Math.sin(t*u.w1+u.p1),d=u.y+u.ampY*r*Math.cos(t*u.w2+u.p2);if(u.orbit>0){let n=t*u.orbitSpeed+u.p1,r=u.steady?u.orbit:u.orbit*(.8+.35*Math.sin(t*.3+u.p2));e=(u.parent>=0?c[u.parent]:e)+Math.cos(n)*r,d=(u.parent>=0?l[u.parent]:d)+Math.sin(n)*r}if(c.push(e),l.push(d),u.born>a)continue;let f=1+u.pulse*(.06*Math.sin(t*.4+u.p2)+.14*n);s=M(i,s,u.shape,e,d,u.sx*f,u.sy*f,u.rot,u.ink,u.tone,u.accent,u.param)}return s},be=2.6,xe=6.5,Se=5,Ce=.3,we=(e,t,n,r,i)=>{if(r<=0)return[];let a=he(e),o=(e,n)=>e+t()*(n-e);return n.map(e=>{let n=Math.max(1,a.reach*.32)*o(.8,1.2),s=i?{x:o(-.5,.5)*a.halfW,y:o(-.5,.5)*a.halfH}:ge(a,t,n*.9,a.reach*.5),c=Math.max(3,Math.round(o(5,9)*Math.min(1.5,r))),l=[];for(let e=0;e<c;e+=1){let e=o(.05,.15);l.push({dir:t()*k,curl:(t()<.5?-1:1)*o(.5,1.2)*(.16/(e+.04)),range:n*o(1.2,3.2),size:n*e,life:o(3.5,xe)})}return{time:e,...s,angle:t()*k,unit:n,fragments:l}})},Te=(e,t,n,r)=>{let i=r;for(let r of e){let e=t-r.time;if(e<-2.6||e>=6.5)continue;let a=Math.cos(r.angle),o=Math.sin(r.angle);if(e<0){for(let t=0;t<=3;t+=1){let s=1+e/be-t*.035;if(s<0)continue;let c=r.unit*5*(1-s*s*s),l=r.unit*(t===0?.22:.13-t*.025);i=M(n,i,0,r.x+a*c,r.y+o*c,l,l,0,1,.3,0),i=M(n,i,0,r.x-a*c,r.y-o*c,l,l,0,1,.3,0)}continue}let s=r.unit*.95*Math.exp(-e*1.6);if(s>r.unit*.04&&(i=M(n,i,0,r.x,r.y,s,s,0,1,.8,0)),e<4){let t=r.unit*(.35+2.6*(1-Math.exp(-e*.55)));i=M(n,i,1,r.x,r.y,t,t,0,+(e<2.2),1,0)}for(let t of r.fragments)for(let a=0;a<=Se;a+=1){let o=e-a*Ce;if(o<0||o>=t.life)continue;let s=t.range*(1-Math.exp(-o*.6)),c=t.dir+t.curl*s/r.unit,l=1-o/t.life,u=t.size*l*(a===0?1:.6-a*.07);i=M(n,i,0,r.x+Math.cos(c)*s,r.y+Math.sin(c)*s,u,u,0,1,.25,0)}}return i},Ee=3.6,De=(e,t,n,r)=>{let i=r;for(let r of e){let e=t-r.t0;if(e<0||e>=Ee)continue;let a=e/Ee,o=r.size*(.4+1.5*(1-Math.exp(-e*.7))),s=r.size*(.07+r.seed*.05)*(1-a*a),c=.9+r.seed*1.4,l=+!r.accent,u=+!!r.accent;for(let e of[1,-1]){let t=r.seed*k+(e>0?0:Math.PI)+e*c*o/r.size;i=M(n,i,0,r.x+Math.cos(t)*o,r.y+Math.sin(t)*o,s,s,0,l,.3,u)}}return i},Oe=.9,ke=.3,Ae=.4,je=2.2,Me=2,Ne=(e,t)=>{let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i].t<t?n=i+1:r=i}return n},Pe=(e,t,n,r)=>{let i=null;for(let a=Ne(e,t-n);a<e.length&&e[a].t<=t+n;a+=1){let n=e[a];n.rhythmic===!1||r&&n.kind!==`downbeat`||(i===null||Math.abs(n.t-t)<Math.abs(i-t))&&(i=n.t)}return i},Fe=(e,t,n=-1/0)=>{if(t.length===0)return[...e];let r=[];return e.map(e=>{let i=e=>e!==null&&e>=n&&r.every(t=>Math.abs(t-e)>=Ae),a=Pe(t,e.time,Oe,!0),o=Pe(t,e.time,ke,!1),s=i(a)?a:i(o)?o:e.time;return r.push(s),s===e.time?e:{...e,time:s}})},Ie=(e,t,n,r,i,a,o,s)=>{let c=s;if(e.length===0||i<=0)return c;let l=Math.min(Me,i);for(let i=Ne(t,n-je);i<t.length&&t[i].t<=n;i+=1){let s=t[i],u=T(s,a);if(u<=0)continue;let d=s.t+r,f=null;for(let t of e){let e=d-t.time;e<-2.6||e>=6.5||(!f||Math.abs(e)<Math.abs(d-f.time))&&(f=t)}if(!f||Math.abs(d-f.time)<.05)continue;let p=n-s.t,m=1-p/je,h=(s.kind===`downbeat`?1.5:1)*(.5+.9*u)*l,g=f.unit*(.16+h*(1-Math.exp(-p*1.1)));c=M(o,c,1,f.x,f.y,g,g,0,+(p<.25),m,0)}return c},Le=.6,Re=2.4,N=.6,ze=.15,Be=48,Ve=24,He=36,Ue=720,We={calm:.75,normal:1,chaotic:1.3},Ge=.3,P=[.26,.52,.79,1.31],Ke=/[぀-ヿ㐀-鿿가-힯ｦ-ﾟ]/u,F=(e,t,n)=>{let r=Object.entries(t).filter(([e,t])=>t>0&&e!==n),i=r.length>0?r:Object.entries(t),a=i.reduce((e,[,t])=>e+t,0),o=e()*a;for(let[e,t]of i)if(o-=t,o<=0)return e;return i[i.length-1][0]},qe={wide:3,close:2,dutch:1.5,void:.8,follow:1.5},Je={close:3,follow:2,macro:2,dutch:1.5,wide:1,void:.6},Ye={void:3,macro:2,pullback:1.5,wide:1.5,dutch:1},I=(e,t,n)=>t+e()*(n-t),L=e=>e()<.5?-1:1,Xe=(e,t)=>{switch(e){case`wide`:return{roll:I(t,-.05,.05),offsetX:0,offsetY:0};case`close`:return{roll:I(t,-.07,.07),offsetX:I(t,-.08,.08),offsetY:I(t,-.05,.05)};case`follow`:return{roll:I(t,-.03,.03),offsetX:0,offsetY:0};case`macro`:return{roll:L(t)*I(t,.25,.6),offsetX:I(t,-.12,.12),offsetY:I(t,-.12,.12)};case`dutch`:return{roll:L(t)*I(t,.2,.4),offsetX:I(t,-.1,.1),offsetY:0};case`void`:return{roll:I(t,-.04,.04),offsetX:L(t)*I(t,.18,.3),offsetY:L(t)*I(t,.1,.22)};case`pullback`:return{roll:I(t,-.1,.1),offsetX:0,offsetY:0};case`pushin`:return{roll:I(t,-.12,.12),offsetX:0,offsetY:0}}},Ze=(e,t,n,r)=>{let{rng:i}=e,a=e.negative?e.chorus?.34:.2:0,o=i(),s=e.inverted<2&&o<a;e.inverted=s?e.inverted+1:0,e.lastKind=r;let c=P[Math.floor(i()*P.length)];return c===e.lastAngle&&(c=P[(P.indexOf(c)+1)%P.length]),e.lastAngle=c,{start:t,end:n,kind:r,...Xe(r,i),invert:s,screenAngle:c,seed:i()}},Qe=(e,t,n,r)=>{let i=[],a=(t-e)/n;for(let o=1;o<n;o+=1){let n=e+a*o,s=r.reduce((e,t)=>Math.abs(t-n)<Math.abs(e-n)?t:e,1/0),c=Math.abs(s-n)<=a*.4?s:n;c-(i.length>0?i[i.length-1]:e)>=N&&t-c>=N&&i.push(c)}return i},$e=(e,t,n,r)=>{let i=t.end-t.start,a=Math.max(1,Math.min(7,Math.round(i*r*(e.chorus?1.25:1)/2.6))),o=n.words.map(e=>e.startTime).filter(e=>e>t.start+N&&e<t.end-N),s=[t.start,...Qe(t.start,t.end,a,o),t.end];return s.slice(0,-1).map((n,r)=>{let i=s[r+1],a=r===s.length-2,o=r===0?qe:Je;return r===0&&t.transition===`smash`?Ze(e,n,i,`pushin`):(a&&r>0&&i-n>=1.4&&(o={...o,pullback:5}),e.chorus&&(o={...o,macro:(o.macro??0)+1.5,dutch:(o.dutch??0)+1}),Ze(e,n,i,F(e.rng,o,e.lastKind)))})},et=(e,t,n,r)=>{let i=[],a=t;for(;n-a>.01;){let t=I(e.rng,4.5,8)/r,o=n-(a+t)<2.5?n:a+t;i.push(Ze(e,a,o,F(e.rng,Ye,e.lastKind))),a=o}return i},tt=(e,t,n)=>{let r=Array.from(t.replace(/\s+/gu,``)),i=r.filter(e=>Ke.test(e)).length/Math.max(1,r.length),a=i>.5?r.length/2:t.trim().split(/\s+/u).length;return F(e,{block:2,justify:a>=3?3:0,stair:r.length>=6?2:0,hero:a>=2?2.5:0,column:i>.7&&r.length>=2&&r.length<=16?2:0,scatter:a>=3?1.5:0},n)},nt=(e,t,n)=>t?n?F(e,{flood:3,smash:3,cut:1.5}):F(e,{cut:5.5,flood:1.5,smash:1.2}):`cut`,rt=e=>{let t=[];return e.map((e,t)=>({line:e,lineIndex:t})).filter(({line:e})=>/[\p{L}\p{N}]/u.test(e.fullText)&&Number.isFinite(e.startTime)).sort((e,t)=>e.line.startTime-t.line.startTime||e.lineIndex-t.lineIndex).forEach(e=>{let n=t.at(-1);(!n||e.line.startTime-n.line.startTime>=Ge)&&t.push(e)}),t},it=(e,t)=>{let n=D(`metaphor:${t.seed}`),r=D(`metaphor:${t.seed}:compose`),i=D(`metaphor:${t.seed}:transition`),a=D(`metaphor:${t.seed}:split`),o=t.cutPace*(We[t.intensity]??1),s={rng:n,negative:t.negative,chorus:!1,inverted:0,lastKind:null,lastAngle:-1},c=[],l=t.title?.trim()??``,u=(e,n,r,a=0)=>{s.chorus=!1;let l=a>0?e+a:n;c.push({lineIndex:-1,start:e,end:n,singStart:e,singEnd:n,composition:`block`,shots:et(s,e,l,o),transition:c.length===0?`cut`:nt(i,t.transitions,!1),chorus:!1,text:r,loop:a})},d=(e,t,n)=>{let r=!Number.isFinite(t),i=r?e+Ue:t,o=i-e,s=o>He?Math.round(o/Ve):1,c=e;for(let t=1;t<=s;t+=1){let r=t===s?i:e+o*t/s+(a()-.5)*6;u(c,r,t===1?n:``),c=r}r&&u(i,1/0,``,Be)},f=rt(e);if(f.length===0)return d(0,1/0,l),{cues:c};let p=0,m=null;return f.forEach(({line:e,lineIndex:n},a)=>{let u=Math.max(p,e.startTime-Le);(u-p>=Re||a===0&&u-p>=1.2)&&(d(p,u,a===0?l:``),p=u);let h=p,g=f.at(a+1)?.line,_=Number.isFinite(e.endTime)?Math.max(e.endTime,e.startTime+.2):e.startTime+.2,v=_+2,y=g?g.startTime-Le:1/0,b=y-v>=Re?v:Math.max(y,h);if(b-h<ze)return;let x=!!e.isChorus,S=c.length===0?`cut`:nt(i,t.transitions,x&&!s.chorus);s.chorus=x,m=tt(r,e.fullText,m);let C={lineIndex:n,start:h,end:b,singStart:e.startTime,singEnd:_,composition:m,shots:[],transition:S,chorus:x,text:``,loop:0};C.shots=$e(s,C,e,o),c.push(C),p=b}),d(p,1/0,``),{cues:c}},at=(e,t)=>{let{cues:n}=e,r=0,i=n.length-1;for(;r<i;){let e=r+i+1>>1;n[e].start<=t?r=e:i=e-1}return r},ot=(e,t)=>e.loop>0?e.start+((t-e.start)%e.loop+e.loop)%e.loop:t,st=(e,t)=>{let{shots:n}=e;for(let e=n.length-1;e>0;--e)if(n[e].start<=t)return n[e];return n[0]},ct={x0:-4.5,y0:-2.6,x1:4.5,y1:2.6},R=e=>Math.min(1,Math.max(0,e)),z=(e,t,n)=>e+(t-e)*n,lt=e=>1-(1-e)**3,B=e=>({x:(e.x0+e.x1)/2,y:(e.y0+e.y1)/2,width:Math.max(1.6,e.x1-e.x0),height:Math.max(1.2,e.y1-e.y0)}),ut=(e,t)=>{let n=0,r=-1/0;return e.words.forEach((e,i)=>{e.t0<=t&&e.t0>=r&&(r=e.t0,n=i)}),n},dt=(e,t)=>{let n=e.x1-e.x0,r=e.y1-e.y0;return{x:e.x0+n*(.2+.6*t),y:e.y0+r*(.2+.6*(t*7.31%1)),width:n*.3,height:r*.3}},ft=(e,t,n)=>e.words.length===0?dt(e.bounds,n):B(e.words[ut(e,t)]),pt=(e,t,n,r)=>{if(e.words.length===0)return dt(e.bounds,r);let i={...e.words[ut(e,t)]};for(let r of e.words)r.t0>=n||r.t0<t&&r.t1<=t||(i.x0=Math.min(i.x0,r.x0),i.y0=Math.min(i.y0,r.y0),i.x1=Math.max(i.x1,r.x1),i.y1=Math.max(i.y1,r.y1));return B(i)},V=.55,mt=.2,ht=(e,t,n)=>{let r=Math.floor(Math.max(0,n-t.start)/V),i=t.start+r*V,a=t.start+(r+1)*V,o=pt(e,i,Math.min(t.end,a+mt),t.seed),s=R((n-i)/mt);if(r===0||s>=1)return o;let c=pt(e,t.start+(r-1)*V,Math.min(t.end,i+mt),t.seed),l=s*s*(3-2*s);return{x:z(c.x,o.x,l),y:z(c.y,o.y,l),width:z(c.width,o.width,l),height:z(c.height,o.height,l)}},gt=(e,t,n)=>{if(e.glyphs.length===0)return dt(e.bounds,n);let r=e.glyphs[0];for(let n of e.glyphs)n.t0<=t&&n.t0>=r.t0&&(r=n);return{x:r.x,y:r.y,width:r.size*.9,height:r.size*.9}},_t=Math.tan(30*Math.PI/360),H=(e,t,n)=>Math.max(e.height,e.width/Math.max(.2,n))*t/(2*_t),vt=(e,t,n,r)=>{let i=[...new Set(t.words.map(e=>e.t0))].filter(t=>t>e.start+.3&&t<e.end-.3).sort((e,t)=>e-t),a=[];if(i.length>=r)for(let e=0;e<r;e+=1)a.push(i[Math.floor(e*i.length/r)]);else for(let t=1;t<=r;t+=1)a.push(e.start+(e.end-e.start)*t/(r+1));return a.filter(e=>e<=n).length},yt=(e,t)=>Math.sin(e*.23+t)*.6+Math.sin(e*.37+t*2.3)*.4,bt=1.1,xt=3,St=3,Ct=.16,wt=({shot:e,layout:t,time:n,aspect:r,motion:i})=>{let a=R((n-e.start)/Math.max(.001,e.end-e.start)),o=1-.035*i*a,s=B(t.bounds),c=s,l,{roll:u}=e;switch(e.kind){case`wide`:l=H(s,bt,r)*o;break;case`close`:c=pt(t,e.start,e.end,e.seed),l=H(c,1.3,r)*o;break;case`follow`:c=ht(t,e,n),l=H(c,1.45,r);break;case`macro`:c=gt(t,e.start,e.seed),l=H(c,.62,r)*o,u+=.03*i*(a-.5);break;case`dutch`:l=H(s,1.1,r)*o;break;case`void`:l=H(s,1.85,r)*(2-o);break;case`pullback`:{let i=ft(t,e.start,e.seed),a=vt(e,t,n,xt)/xt;c={x:z(i.x,s.x,a),y:z(i.y,s.y,a),width:s.width,height:s.height},l=z(H(i,1.15,r),H(s,1.4,r),a);break}case`pushin`:{let i=ft(t,e.start,e.seed),a=Math.min(St,Math.floor(Math.max(0,n-e.start)/Ct))/St;c={x:z(s.x,i.x,a),y:z(s.y,i.y,a),width:i.width,height:i.height},l=z(H(s,3.2,r),H(i,1.3,r),a)*o;break}}let d=e.seed*40,f=.008*i;u+=yt(n,d+23)*.004*i;let p=yt(n,d)*f-e.offsetX,m=yt(n,d+11)*f-e.offsetY;if((e.kind===`close`||e.kind===`follow`)&&t.words.length>0){let e=Math.cos(u),t=Math.sin(u),n=Math.min(r*.25,Math.max(-r*.25,p)),i=m,a=Math.abs(e)*c.width+Math.abs(t)*c.height,o=Math.abs(t)*c.width+Math.abs(e)*c.height,s=Math.max(a/(r-2*Math.abs(n)),o/(1-2*Math.abs(i)));l=Math.max(l,s*1.08/(2*_t)),p=e*n-t*i,m=t*n+e*i}let h=2*l*_t;return{x:c.x+p*h,y:c.y+m*h,distance:l,roll:u,fov:30}},Tt=(e,t)=>{let n=B(e.bounds);return{x:n.x,y:n.y,distance:H(n,bt,t),roll:0,fov:30}},Et=.7,Dt=.9,Ot=(e,t,n,r)=>{r.flood=0;let i=e.cues[t],a=n-i.start;if(a>=0&&i.transition===`flood`&&a<Dt&&(r.flood=1.15*(1-lt(a/Dt))),t+1<e.cues.length){let i=e.cues[t+1],a=i.start-n;i.transition===`flood`&&a<Et&&(r.flood=Math.max(r.flood,1.15*(1-a/Et)**2))}return r},kt=(e,t)=>R((t-e.start)/.5+ +(e.lineIndex<0)),At=(e,t)=>{if(e.lineIndex<0||e.end-e.singEnd<1.2)return 0;let n=Math.max(e.singEnd+.3,e.end-1.5);return R((t-n)/Math.max(.05,e.end-n))},jt=[`orbit`,`starmap`,`lattice`,`cell`,`molecule`,`detector`,`feynman`,`paths`,`draft`,`shower`,`decay`,`bubble`,`spectrum`,`penguin`,`box`,`collider`,`potential`,`running`,`cherenkov`],Mt=240,Nt=48,U=Math.PI*2,Pt=.016,Ft=.55,It=.9,Lt=.75,Rt=class{constructor(e,t,n,r,i,a={ink:1,tone:0,accent:0},o=1){this.cx=e,this.cy=t,this.scale=n,this.rot=r,this.delay=i,this.mix=a,this.heavy=o,this.shapes=[],this.notes=[],this.stroke=0,this.cos=Math.cos(r),this.sin=Math.sin(r)}at(e,t){return[this.cx+(e*this.cos-t*this.sin)*this.scale,this.cy+(e*this.sin+t*this.cos)*this.scale]}born(){let e=this.delay+Math.floor(this.stroke/3)*.2;return this.stroke+=1,e}line(e,t,n,r,i=0,a=1){let[o,s]=this.at(e,t),[c,l]=this.at(n,r);this.shapes.push(A(2,{x:(o+c)/2,y:(s+l)/2,sx:Math.hypot(c-o,l-s)/2,sy:Pt*a*this.heavy,rot:Math.atan2(l-s,c-o),param:i,born:this.born(),...this.mix}))}wave(e,t,n,r,i,a){let[o,s]=this.at(e,t),[c,l]=this.at(n,r);this.shapes.push(A(4,{x:(o+c)/2,y:(s+l)/2,sx:Math.hypot(c-o,l-s)/2,sy:a*this.scale/Lt+Pt*3,rot:Math.atan2(l-s,c-o),param:i,born:this.born(),...this.mix,tone:this.mix.tone+(this.heavy>1?.2:0)}))}arc(e,t,n,r=0,i=Math.PI,a=1){let[o,s]=this.at(e,t),c=n*this.scale/It;this.shapes.push(A(3,{x:o,y:s,sx:c,sy:a*this.heavy,rot:r+this.rot,param:Math.min(1,i/Math.PI),born:this.born(),...this.mix}))}dot(e,t,n){let[r,i]=this.at(e,t),a=n*this.scale/Ft;this.shapes.push(A(0,{x:r,y:i,sx:a,sy:a,born:this.born(),...this.mix}))}orbiter(e,t,n,r,i,a){let[o,s]=this.at(e,t),c=r*this.scale/Ft;this.shapes.push(A(0,{x:o,y:s,sx:c,sy:c,orbit:n*this.scale,orbitSpeed:i,p1:a,steady:!0,born:this.born(),...this.mix}))}arrow(e,t,n,r,i=.55){this.line(e,t,n,r);let a=Math.atan2(r-t,n-e),o=e+(n-e)*i,s=t+(r-t)*i;for(let e of[.45,-.45])this.line(o,s,o-Math.cos(a+e)*.11,s-Math.sin(a+e)*.11)}note(e,t,n,r,i=0,a=0){let[o,s]=this.at(t,n);this.notes.push({text:e,x:o,y:s,size:r*this.scale,rot:a+this.rot,align:i,born:this.born()})}},W=(e,t,n)=>t+e()*(n-t),G=(e,t)=>t[Math.min(t.length-1,Math.floor(e()*t.length))],K=(e,t)=>{let n=[...t];for(let t=n.length-1;t>0;--t){let r=Math.floor(e()*(t+1));[n[t],n[r]]=[n[r],n[t]]}return n},zt=(e,t)=>{let n=3+Math.floor(t()*2);e.dot(0,0,.085);for(let r=0;r<n;r+=1){let i=.3+r*.7/(n-1);e.arc(0,0,i),e.orbiter(0,0,i,W(t,.03,.055),(t()<.85?1:-1)*.1/i**1.5,t()*U)}let r=W(t,.2,1.2);e.line(0,0,Math.cos(r),Math.sin(r),9),e.arc(0,0,.16,r/2,r/2),e.note(G(t,[`T² ∝ a³`,`a = 1.52 AU`,`e = 0.0167`,`v² = GM/r`]),Math.cos(r)*1.08,Math.sin(r)*1.08,.15),e.arc(W(t,-.4,.4),W(t,.9,1.3),1.5,-Math.PI/2,.55)},Bt=(e,t)=>{let n=[];for(let e=0;n.length<7&&e<60;e+=1){let e=t()*U,r=Math.sqrt(t())*.85,i=Math.cos(e)*r,a=Math.sin(e)*r;n.every(([e,t])=>Math.hypot(e-i,t-a)>.32)&&n.push([i,a])}n.sort((e,t)=>e[0]-t[0]),n.forEach(([r,i],a)=>{e.dot(r,i,W(t,.03,.07)),a>0&&e.line(n[a-1][0],n[a-1][1],r,i)});let[r,i]=[n[1]??n[0],n.at(-1)??n[0]];e.arc(r[0],r[1],.14),e.note(G(t,[`α`,`β`,`γ`,`δ`]),r[0]+.18,r[1]+.14,.17);for(let[t,n]of[[1,0],[-1,0],[0,1],[0,-1]])e.line(i[0]+t*.1,i[1]+n*.1,i[0]+t*.24,i[1]+n*.24);let a=W(t,.9,2.2);e.arc(0,0,1.08,a,.5);for(let t=-2;t<=2;t+=1){let n=a+t*.22;e.line(Math.cos(n)*1.08,Math.sin(n)*1.08,Math.cos(n)*1.16,Math.sin(n)*1.16)}e.note(G(t,[`δ −05° 23′`,`RA 05h 35m`,`z = 0.0073`,`d = 4.2 ly`]),-.95,-1.05,.14)},Vt=(e,t)=>{let n=G(t,[Math.PI/3,Math.PI/2,1.3]),r=.46,i=Math.cos(n)*r,a=Math.sin(n)*r,o=(e,t)=>[(e-1.5)*r+(t-1)*i,(t-1)*a];for(let t=0;t<3;t+=1)for(let n=0;n<4;n+=1){let[r,i]=o(n,t);n<3&&e.line(r,i,...o(n+1,t)),t<2&&e.line(r,i,...o(n,t+1)),e.dot(r,i,.045)}let[s,c]=o(1,0);e.line(s,c,...o(2,0),0,2.2),e.line(s,c,...o(1,1),0,2.2),e.note(`a`,s+r/2,c-.14,.16,.5),e.note(`b`,s+i/2-.14,c+a/2,.16,.5);for(let t=0;t<3;t+=1){let[n,s]=o(t,1);e.arc(n+(r+i)/2,s+a/2,.05)}e.note(G(t,[`nλ = 2d sinθ`,`a = 5.43 Å`,`(1 1 1)`,`G · R = 2πn`]),-.9,-.82,.15)},Ht=(e,t)=>{let n=[[-.72,-.66],[.32,-.66],[.32,.38],[-.72,.38]],r=n.map(([e,t])=>[e+.44,t+.32]);for(let t=0;t<4;t+=1){let i=(t+1)%4;e.line(...n[t],...n[i]),e.line(...r[t],...r[i],t===0||t===3?7:0),e.line(...n[t],...r[t],t===0?5:0),e.dot(...n[t],.055),e.dot(...r[t],.045)}let i=t()<.5;if(i){for(let t of[n,r])e.arc((t[0][0]+t[2][0])/2,(t[0][1]+t[2][1])/2,.06);for(let t of[0,1,2,3]){let i=(t+1)%4;e.arc((n[t][0]+r[i][0])/2,(n[t][1]+r[i][1])/2,.05)}}else e.dot(.02,.02,.075),e.line(...n[0],...r[2],9);e.note(i?`fcc`:`bcc`,-.72,.9,.18),e.note(G(t,[`a = 3.61 Å`,`a = 2.87 Å`,`[1 0 0]`,`Z = 4`]),-.72,-.88,.14)},Ut=(e,t)=>{if(t()<.55){let n=(e,t)=>[Math.cos(Math.PI/6+e*Math.PI/3)*t,Math.sin(Math.PI/6+e*Math.PI/3)*t];for(let t=0;t<6;t+=1)if(e.line(...n(t,.5),...n(t+1,.5)),t%2==0){let[r,i]=n(t,.39),[a,o]=n(t+1,.39);e.line(r+(a-r)*.12,i+(o-i)*.12,a+(r-a)*.12,o+(i-o)*.12)}let r=K(t,[`OH`,`NH₂`,`CH₃`,`Cl`,`COOH`]);K(t,[0,1,2,3,4,5]).slice(0,1+Math.floor(t()*2)).forEach((t,i)=>{let[a,o]=n(t,.5),[s,c]=n(t,.86);e.line(a,o,s,c),e.note(r[i],...n(t,1.02),.16,.5)}),e.note(G(t,[`C₆H₆`,`sp²`,`π`,`1.39 Å`]),0,-1.05,.15,.5);return}let[n,r,i]=G(t,[[2,104.5,`H₂O`],[3,120,`BF₃`],[4,109.5,`CH₄`],[2,180,`CO₂`]]),a=n===2?r*Math.PI/180:U/n,o=Math.PI/2-(n===2?a/2:0);e.dot(0,0,.13);for(let t=0;t<n;t+=1){let n=o+t*a;e.line(Math.cos(n)*.14,Math.sin(n)*.14,Math.cos(n)*.62,Math.sin(n)*.62,0,1.6),e.dot(Math.cos(n)*.7,Math.sin(n)*.7,.08)}r<180&&(e.arc(0,0,.3,o+a/2,a/2),e.note(`${r}°`,Math.cos(o+a/2)*.42,Math.sin(o+a/2)*.42,.13,.5)),e.note(i,0,-.95,.18,.5)},Wt=(e,t)=>{e.arc(0,0,.32),e.arc(0,0,.62),e.arc(0,0,1,0,Math.PI,1.6),e.dot(0,0,.035);for(let n=5+Math.floor(t()*4);n>0;--n){let n=W(t,.55,2.4),r=t()*U,i=t()<.5?1:-1,a=t()<.3?.62:1,o=r+i*Math.PI/2,s=Math.asin(Math.min(1,a/(2*n)));e.arc(Math.cos(o)*n,Math.sin(o)*n,n,o+Math.PI+i*s,s)}let n=[t()*U,t()*U];for(let r=7+Math.floor(t()*4);r>0;--r){let r=G(t,n)+W(t,-.35,.35),i=W(t,.05,.3);e.line(Math.cos(r)*1.04,Math.sin(r)*1.04,Math.cos(r)*(1.04+i),Math.sin(r)*(1.04+i),0,2.4)}e.note(G(t,[`√s = 13 TeV`,`pT > 20 GeV`,`|η| < 2.5`,`B = 3.8 T`]),-1,-1.3,.14)},Gt=(e,t)=>{let n=Math.floor(t()*3);if(n===0){let[n,r,i,a,o]=G(t,[[`e⁻`,`e⁺`,`γ`,`μ⁻`,`μ⁺`],[`u`,`d`,`W`,`e`,`ν`],[`q`,`q`,`g`,`t`,`t`]]);e.arrow(-1,.6,-.35,0),e.arrow(-.35,0,-1,-.6),e.wave(-.35,0,.35,0,7,.07),e.arrow(.35,0,1,.6),e.arrow(1,-.6,.35,0),e.dot(-.35,0,.04),e.dot(.35,0,.04),e.note(n,-1.02,.78,.17,.5),e.note(r,-1.02,-.78,.17,.5),e.note(i,0,.22,.17,.5),e.note(a,1.02,.78,.17,.5),e.note(o,1.02,-.78,.17,.5)}else if(n===1){for(let t of[.45,-.45])e.arrow(-1,t,0,t),e.arrow(0,t,1,t),e.dot(0,t,.04);e.wave(0,.45,0,-.45,9,.07),e.note(`e⁻`,-1.02,.64,.17,.5),e.note(`p`,-1.02,-.66,.17,.5),e.note(`γ`,.2,0,.17,.5),e.note(`−ie γμ`,.2,.68,.13)}else e.wave(-1,0,-.4,0,7,.07),e.arc(0,0,.4),e.wave(.4,0,1,0,7,.07),e.dot(-.4,0,.04),e.dot(.4,0,.04),e.line(0,.4,-.1,.46),e.line(0,.4,-.1,.34),e.line(0,-.4,.1,-.34),e.line(0,-.4,.1,-.46),e.note(`γ`,-.72,.2,.17,.5),e.note(`k`,0,.6,.15,.5),e.note(`O(α²)`,.5,-.66,.14);e.line(-.9,-1,.9,-1,0,.8),e.line(.9,-1,.8,-.95,0,.8),e.line(.9,-1,.8,-1.05,0,.8),e.note(`t`,1,-1,.14)},Kt=(e,t)=>{e.dot(-.9,0,.06),e.dot(.9,0,.06),e.line(-.9,0,.9,0,0,1.5);for(let n=1;n<=6;n+=1)e.wave(-.9,0,.9,0,n,W(t,.12,.6)/Math.sqrt(n));e.note(`A`,-1.08,0,.17,.5),e.note(`B`,1.08,0,.17,.5),e.note(G(t,[`Z = ∫Dφ exp(iS/ħ)`,`δS = 0`,`S = ∫ L dt`,`⟨B|A⟩ = Σ exp(iS/ħ)`]),-.9,-.85,.15)},qt=[`E² = p²c² + m²c⁴`,`S = ∫ L d⁴x`,`∇·E = ρ/ε₀`,`Δx Δp ≥ ħ/2`,`r = 2GM/c²`,`1/(p² − m² + iε)`,`∫ d⁴k/(2π)⁴`,`α ≈ 1/137`,`Σ 1/n² = π²/6`,`H ψ = E ψ`,`∂μ Fμν = Jν`,`T = 2.725 K`,`F = G m₁m₂/r²`,`dS ≥ 0`,`β = −11 + 2n/3`],Jt=(e,t)=>{let n=K(t,qt).slice(0,4),r=Math.floor(t()*2);n.forEach((t,n)=>{let i=.85-n*.3,a=Array.from(t).length*.085;if(e.note(t,-1,i,.16),n===r&&e.line(-1.04,i-.03,-1+a+.04,i+.04),n===2&&e.line(-1,i-.12,-1+a,i-.12),n===3){let[t,n,r,o]=[-1.08,-1+a+.08,i-.14,i+.14];e.line(t,r,n,r),e.line(n,r,n,o),e.line(n,o,t,o),e.line(t,o,t,r)}});let[i,a]=[-.2,-1.1];e.line(i,a,i+1.2,a),e.line(i,a,i,a+.62);let o=W(t,.45,.8);for(let n=0;n<11;n+=1){let r=.08+n*.1,s=(r-o)/.11;e.dot(i+r,a+.06+.5/(1+s*s)+W(t,-.025,.025),.022)}e.line(i+o,a,i+o,a+.6,7),e.note(G(t,[`m = 125 GeV`,`Γ`,`m₀`,`σ(E)`]),i+o+.06,a+.64,.13),e.note(G(t,[`∴`,`= 0 ?`,`→ ∞`,`+ h.c.`,`QED`]),.55,.55,.2)},Yt=(e,t)=>{e.arrow(-1.05,0,-.6,0),e.note(`e⁻`,-1.05,.16,.16);let n=[{x:-.6,y:0,photon:!1}];for(let r=0;r<4;r+=1){let i=.42/2**r,a=[];r>0&&e.line(n[0].x,-.95,n[0].x,.95,11);for(let r of n){e.dot(r.x,r.y,.022);for(let n of[1,-1]){let o={x:r.x+.38,y:r.y+n*i*W(t,.8,1.15),photon:!r.photon&&n>0};o.photon?e.wave(r.x,r.y,o.x,o.y,5,.028):e.line(r.x,r.y,o.x,o.y),a.push(o)}}n=a}e.note(`X₀`,-.22,-1.08,.15,.5),e.note(G(t,[`N ≈ 2ⁿ`,`E/2ⁿ < Ec`,`tmax ∝ ln E`]),.2,1.1,.14)},Xt=(e,t)=>{let[n,r,i,a,o,s,c]=G(t,[[`H`,`Z`,`μ⁺`,`μ⁻`,`e⁺`,`e⁻`,`m = 125 GeV`],[`H`,`W`,`ℓ`,`ν`,`q`,`q`,`BR ≈ 21%`],[`t t`,`W`,`b`,`ℓν`,`b`,`jj`,`m = 173 GeV`]]);e.dot(-.95,0,.07),e.line(-.95,0,-.4,0,5),e.dot(-.4,0,.035),e.note(n,-.95,.2,.18,.5);let l=[[i,a],[o,s]];[1,-1].forEach((t,n)=>{let i=t*.52;e.wave(-.4,0,.2,i,7,.045),e.dot(.2,i,.035),e.note(r,-.16,i*.5+t*.2,.16,.5),[1,-1].forEach((t,r)=>{let a=i+t*.3;e.arrow(.2,i,.9,a),e.note(l[n][r],1.04,a,.16,.5)})}),e.note(c,-1,-1,.14)},Zt=(e,t,n,r,i,a,o)=>{for(let s=0;s<5&&r-s*i>.03;s+=1){let c=t+a*(r-(s%2==0?0:i));e.arc(c,n,r-s*i,(s%2==0?1:-1)*o*(Math.PI/2),Math.PI/2)}},Qt={orbit:zt,starmap:Bt,lattice:Vt,cell:Ht,molecule:Ut,detector:Wt,feynman:Gt,paths:Kt,draft:Jt,shower:Yt,decay:Xt,bubble:(e,t)=>{let[n,r]=[W(t,-.15,.15),W(t,-.25,.05)];e.line(-1.1,r-.25,n,r,9),e.dot(n,r,.03),Zt(e,n,r,W(t,.3,.42),.07,-1,1),Zt(e,n,r,W(t,.36,.5),.085,1,-1);for(let i=2+Math.floor(t()*2);i>0;--i){let i=W(t,-.5,.5);e.line(n,r,n+Math.cos(i)*1.1,r+Math.sin(i)*1.1)}for(let t=0;t<7;t+=1)e.dot(-.95+t*(.2-t*.012),.75+t*.03,.02);for(let[t,n]of[[-.85,-.85],[.85,.8]])e.line(t-.1,n,t+.1,n),e.line(t,n-.1,t,n+.1);e.note(`γ → e⁺e⁻`,n-.5,r-.62,.15),e.note(G(t,[`B = 2 T`,`p = 0.3 B r`,`Λ → p π⁻`]),.3,-1,.14)},spectrum:(e,t)=>{let[n,r]=[-.9,-.8];e.line(n,r,1,r),e.line(n,r,n,.85);let i=6+Math.floor(t()*4),a=1.8/14;for(let o=0;o<14;o+=1){let s=(o-i)/.9,c=1.35*Math.exp(-o*.2)+.3*Math.exp(-s*s)+.05,l=n+.05+o*a;e.line(l,r+c,l+a,r+c);let u=r+c+W(t,-.06,.06);e.dot(l+a/2,u,.022),e.line(l+a/2,u-.07,l+a/2,u+.07)}let o=n+.05+(i+.5)*a;e.line(o,r,o,r+.95,7),e.note(G(t,[`125`,`91.2`,`3.1`]),o,r-.14,.14,.5),e.note(G(t,[`m(γγ)  GeV`,`m(μμ)  GeV`,`m(4ℓ)  GeV`]),1,r-.14,.14,1),e.note(`Events`,n-.14,.85,.14,1,Math.PI/2),e.note(G(t,[`5σ`,`S/√B`,`χ²/ndf = 1.1`]),o+.12,r+1.02,.16)},penguin:(e,t)=>{e.arrow(-1.05,.15,-.45,.15),e.arrow(-.45,.15,.45,.15,.3),e.arrow(.45,.15,1.05,.15),e.arc(0,.15,.45,Math.PI/2,Math.PI/2),e.dot(-.45,.15,.035),e.dot(.45,.15,.035),e.dot(0,.15,.035),e.wave(0,.15,0,-.5,9,.05),e.dot(0,-.5,.035),e.arrow(0,-.5,.75,-.3),e.arrow(.75,-.8,0,-.5),e.note(`b`,-1.05,.33,.17,.5),e.note(`s`,1.05,.33,.17,.5),e.note(`W`,0,.76,.17,.5),e.note(G(t,[`t`,`u, c, t`]),-.22,.02,.14,.5),e.note(`g`,.18,-.2,.16,.5),e.note(`q`,.88,-.28,.15,.5),e.note(`q`,.88,-.84,.15,.5),e.note(G(t,[`b → s g`,`Vtb V*ts`,`O(GF αs)`]),-1,-.95,.14)},box:(e,t)=>{let[n,r,i]=G(t,[[`K⁰`,`s`,`d`],[`B⁰`,`b`,`d`],[`D⁰`,`c`,`u`]]);e.arrow(-1.05,.38,-.42,.38),e.arrow(-.42,.38,.42,.38),e.arrow(.42,.38,1.05,.38),e.arrow(1.05,-.38,.42,-.38),e.arrow(.42,-.38,-.42,-.38),e.arrow(-.42,-.38,-1.05,-.38),e.wave(-.42,.38,-.42,-.38,7,.05),e.wave(.42,.38,.42,-.38,7,.05);for(let t of[-.42,.42])e.dot(t,.38,.035),e.dot(t,-.38,.035);e.note(r,-.75,.56,.16,.5),e.note(i,-.75,-.58,.16,.5),e.note(i,.75,.56,.16,.5),e.note(r,.75,-.58,.16,.5),e.note(`u, c, t`,0,.56,.13,.5),e.note(`W`,-.62,0,.16,.5),e.note(`W`,.62,0,.16,.5),e.note(n,-1.25,0,.18,.5),e.note(G(t,[`Δm`,`ΔF = 2`,`ε ≈ 2.2×10⁻³`]),-.3,-1,.15)},collider:(e,t)=>{e.arc(.15,.1,.85,0,Math.PI,1.4),e.arc(.15,.1,.79),e.arc(-.52,-.68,.27),e.arc(-.92,-.9,.1),e.line(-1.3,-1.02,-1,-.96,0,2.2),e.line(-.84,-.84,-.72,-.86),e.line(-.33,-.49,-.42,-.52);let n=t()*.6;for(let t=0;t<4;t+=1){let r=n+t*Math.PI/2,[i,a]=[Math.cos(r),Math.sin(r)];e.dot(.15+i*.82,.1+a*.82,.05),e.line(.15+i*.7,.1+a*.7,.15+i*.95,.1+a*.95,0,1.6),e.note(`IP${[1,2,5,8][t]}`,.15+i*1.12,.1+a*1.12,.13,.5)}for(let[t,r,i]of[[n+.8,.85,1],[n+.8+Math.PI,.79,-1]]){let[n,a]=[.15+Math.cos(t)*r,.1+Math.sin(t)*r],o=t+i*Math.PI/2;for(let t of[.5,-.5])e.line(n,a,n-Math.cos(o+t)*.12,a-Math.sin(o+t)*.12)}e.note(G(t,[`27 km`,`C = 26.7 km`,`2808 bunches`]),.15,.1,.16,.5),e.note(G(t,[`√s = 13.6 TeV`,`L = 2×10³⁴`,`B = 8.3 T`]),.15,-.14,.13,.5),e.note(`LINAC`,-1.3,-1.18,.12)},potential:(e,t)=>{let n=e=>3.2*(e*e-.5)**2-.6;e.line(-1.15,-.78,1.15,-.78),e.line(0,-.9,0,.9);for(let t=0;t<22;t+=1){let r=-1.05+t*2.1/22,i=-1.05+(t+1)*2.1/22;e.line(r,n(r),i,n(i),0,1.3)}let r=t()<.5?1:-1,i=r*Math.SQRT1_2;e.arc(0,n(0)+.07,.06),e.dot(i,n(i)+.07,.065),e.line(r*.1,n(0)+.02,i-r*.12,n(i)+.24,6),e.line(i,-.78,i,n(i),5),e.note(`V(φ)`,.08,.92,.16),e.note(`φ`,1.2,-.92,.16,.5),e.note(`v`,i,-.92,.15,.5),e.note(G(t,[`v = 246 GeV`,`μ² < 0`,`V = μ²φ² + λφ⁴`,`mH² = 2λv²`]),-1.1,-1.12,.14)},running:(e,t)=>{let[n,r]=[-.9,-.8];e.line(n,r,1.05,r),e.line(n,r,n,.85);for(let t=1;t<=6;t+=1)e.line(n+t*.28,r,n+t*.28,r+(t%2==0?.08:.05));let i=W(t,.5,.7),a=t()<.5?.09:.02;[.62,.05,-.5].forEach((t,r)=>{let o=(-.02+(r-1)*-a-t)/(i-n);e.line(n,t,1,t+o*(1-n),0,r===2?1.6:1),e.note(`α${[`₁`,`₂`,`₃`][r]}⁻¹`,n+.08,t+.13,.15)}),e.line(i,r,i,.6,9),e.note(G(t,[`10¹⁶ GeV`,`MGUT`,`Λ`]),i,r-.14,.14,.5),e.note(`log Q`,1.05,r-.14,.14,1),e.note(G(t,[`β₀ = 11 − 2n/3`,`dα/d ln Q = β(α)`,`SUSY ?`]),0,.92,.14)},cherenkov:(e,t)=>{let n=W(t,.42,.6),r=Math.asin(n);e.arrow(-1.1,0,1.05,0,.92);for(let t=0;t<6;t+=1){let r=-.85+t*.3;e.arc(r,0,(.9-r)*n),e.dot(r,0,.02)}let i=1.75*Math.cos(r);for(let t of[1,-1]){e.line(.9,0,.9-Math.cos(r)*i,t*Math.sin(r)*i,0,1.5);let[n,a]=[.9-Math.cos(r)*i*.55,t*Math.sin(r)*i*.55];e.wave(n,a,n+Math.sin(r)*.5,a+t*Math.cos(r)*.5,6,.035)}e.arc(.9,0,.3,Math.PI-r/2,r/2),e.note(`θ`,.5,.1,.15,.5),e.note(`cos θ = 1/nβ`,-1.1,-1.12,.15),e.note(G(t,[`β > 1/n`,`n = 1.33`,`v > c/n`]),.35,1.02,.14)}},$t={ink:0,tone:.75,accent:0},en=2.6,tn=(e,t,n=0,r=0,i=1,a=0,o=0,s=!1)=>{let c=s?new Rt(n,r,i,a,o,$t,en):new Rt(n,r,i,a,o);return Qt[e](c,t),s?{shapes:c.shapes,notes:[]}:{shapes:c.shapes,notes:c.notes}},nn=[[-.72,.3],[.72,-.3],[0,-.1]],q=1.35,rn=1.1,an=1.15,on=(e,t,n,r)=>{let i=Math.max(t,.6,Math.max(e,.8)/n)*rn*an,a=i*n,o=Math.min(5,Math.max(2.4,Math.min(a,i)/1.1)),s=Math.max(1,Math.round(a*2/o)),c=Math.max(1,Math.round(i*2/o)),l=a*2/s,u=i*2/c,d=[];for(let n=0;n<c;n+=1)for(let r=0;r<s;r+=1){let o=-a+r*l,s=-i+n*u;o<e+.15&&o+l>-e-.15&&s<t+.15&&s+u>-t-.15||d.push({x:o+l/2,y:s+u/2,scale:Math.min(2.4,Math.min(l,u)/(2*q))})}return K(r,d)},sn=(e,t,n,r,i=1.6)=>{let a={shapes:[],notes:[]};if(n<=0)return a;let o=(e.x1-e.x0)/2,s=(e.y1-e.y0)/2,c=Math.max(o,s,2),l=r?[]:on(o,s,Math.min(4,Math.max(.25,i)),t),u=l.length>0?l.length*.5*Math.min(1.5,n)+t()*.6:1.6*n+t()*.9,d=r?Math.min(nn.length,1+Math.round(n)):Math.min(4,Math.max(1,Math.round(u))),f=K(t,jt),p=K(t,[0,1,2,3]),m=tn(f[d],t,W(t,-.35,.35)*o,W(t,-.35,.35)*s,c*(r?.6:.85)*W(t,.85,1.2),W(t,-.3,.3),0,!0);a.shapes.push(...m.shapes);for(let e=0;e<d;e+=1){let n=(r?1.2:Math.min(2,Math.max(1,c*.36)))*W(t,.85,1.15),i,u;if(r){let[n,r]=nn[e%nn.length];i=n*o+W(t,-.25,.25),u=r*s+W(t,-.3,.3)}else if(e<l.length){let r=l[e],a=W(t,.7,.95);n=Math.max(.8,r.scale*a),i=r.x+W(t,-1,1)*r.scale*(1-a)*q,u=r.y+W(t,-1,1)*r.scale*(1-a)*q}else{let r=n*q+.2,a=p[e],c=W(t,-.7,.7);i=a<2?c*o:(a===2?-1:1)*(o+r),u=a<2?(a===0?1:-1)*(s+r):c*s}let d=tn(f[e%f.length],t,i,u,n,W(t,-.12,.12),.3+e*.7);a.shapes.push(...d.shapes),a.notes.push(...d.notes)}return a.shapes.length=Math.min(a.shapes.length,Mt),a},J=e=>String(Math.max(0,Math.floor(e))).padStart(2,`0`),cn=e=>`${J(e/60)}:${J(e%60)}`,ln=(e,t,n,r,i)=>{let a=(e.x1-e.x0)/2,o=(e.y1-e.y0)/2,s=Math.max(a,o,2),c=[],l=(e,t)=>c.push(A(e,{ink:0,accent:0,...t}));if(n>0){let e=G(t,[`band`,`band`,`grid`,`arcs`,`dots`,`plain`]);if(e===`band`){let e=t()<.3,n=(e?a:o)*W(t,.3,.75),r=(e?a:o)*W(t,-.7,.7);l(2,{x:e?r:0,y:e?0:r,sx:s*9,sy:n,tone:W(t,.3,.5),rot:(e?Math.PI/2:0)+(t()<.4?W(t,-.2,.2):0)})}else if(e===`grid`){let e=Math.max(1,s/3.5),t=Math.min(7,Math.ceil((a+e*2)/e)),n=Math.min(5,Math.ceil((o+e*2)/e));for(let r=-t;r<=t;r+=1)l(2,{x:r*e,sx:n*e,sy:.022,rot:Math.PI/2,tone:r===0?.8:.4});for(let r=-n;r<=n;r+=1)l(2,{y:r*e,sx:t*e,sy:.022,tone:r===0?.8:.4})}else if(e===`arcs`){let e=(t()<.5?-1:1)*(a+s*.6),n=(t()<.5?-1:1)*(o+s*.4);for(let t=1;t<=5;t+=1)l(3,{x:e,y:n,sx:s*.7*t/It,sy:2.5,param:1,tone:.55})}else if(e===`dots`){let e=Math.max(.9,s/3),n=t()<.5?.5:0;for(let t=-2;t<=2;t+=1)for(let r=-3;r<=3;r+=1)l(0,{x:(r+(t%2==0?0:n))*e,y:t*e*.87,sx:.2,sy:.2,tone:1})}}if(c.length=Math.min(c.length,Nt),r)return{shapes:c,notes:[]};let u=new Rt(0,0,1,0,0),d=G(t,[`rules`,`rules`,`crop`,`margin`,`none`]),f=-a-.1,p=a+.1,m=Math.min(.34,Math.max(.2,s*.07));if(d===`rules`)u.line(f,o+.3,p,o+.3,0,2.6),u.line(f,-o-.3,p,-o-.3),u.note(J(i.index),f,o+.3+m*.95,m),u.note(cn(i.time),p,-o-.3-m*.95,m,1);else if(d===`crop`){for(let e of[-1,1])for(let t of[-1,1]){let n=e*(a+.3),r=t*(o+.3);u.line(n+e*.12,r,n+e*.5,r),u.line(n,r+t*.12,n,r+t*.5)}u.note(`${J(i.index)} — ${cn(i.time)}`,0,-o-.3-m*1.1,m,.5)}else if(d===`margin`){let e=f-.3;u.line(e,-o,e,o,0,1.8);for(let t=0;t<=4;t+=1){let n=-o+t*o/2;u.line(e,n,e+(t%2==0?.22:.12),n)}u.note(`${J(i.index)} / ${cn(i.time)}`,e-m*.9,o,m,1,Math.PI/2)}return{shapes:[...c,...u.shapes],notes:u.notes}},un=(e,t)=>{let n=[];for(let r of e){let e=Array.from(r.text),i=e.map(e=>t(e)*r.size),a=i.reduce((e,t)=>e+t,0),o=Math.cos(r.rot),s=Math.sin(r.rot),c=-a*r.align;e.forEach((e,t)=>{let a=c+i[t]/2;c+=i[t],e.trim()!==``&&n.push({char:e,x:r.x+a*o,y:r.y+a*s,size:r.size,rot:r.rot,born:r.born})})}return n},dn=128/72,Y=128,fn=1,pn=6,mn=1.5,hn=500,gn=.6,_n=/[\u2E80-\u2FDF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/u,vn=400,yn=`italic 500 72px "Cambria Math", "STIX Two Math", Cambria, Georgia, "Times New Roman", serif`,bn=8,xn=(e,t,n,r,i)=>{let a=n*2+1;for(let o=0;o<Y;o+=1){let s=o*i,c=0;for(let t=0;t<=n;t+=1)c+=e[s+t*r];for(let i=0;i<Y;i+=1){t[s+i*r]=c/a;let o=i+n+1,l=i-n;o<Y&&(c+=e[s+o*r]),l>=0&&(c-=e[s+l*r])}}},Sn=(e,t,n)=>{for(let r=0;r<3;r+=1)xn(e,t,n,1,Y),xn(t,e,n,Y,1)},Cn=class{constructor(e,t){this.canvas=document.createElement(`canvas`),this.cells=new Map,this.advances=new Map,this.work=new Float32Array(16384),this.wide=new Float32Array(16384),this.scratch=new Float32Array(16384),this.font=``,this.denseFont=``,this.measure=e=>this.advance(e,e,this.font),this.measureNote=e=>this.advance(``+e,e,yn),this.canvas.width=Y,this.canvas.height=Y;let n=this.canvas.getContext(`2d`,{willReadFrequently:!0});if(!n)throw Error(`2D canvas is unavailable`);this.context=n,this.setFont(e,t)}setFont(e,t){let n=`${t} 72px ${e}`;return n!==this.font&&(this.font=n,this.denseFont=`${Math.min(t,hn)} 72px ${e}`,this.clear(),!0)}clear(){this.cells.clear(),this.advances.clear()}fontReady(){try{return document.fonts.check(this.font)}catch{return!0}}advance(e,t,n){let r=this.advances.get(e);return r===void 0&&(this.context.font=n,r=Math.max(.2,this.context.measureText(t).width/72),this.advances.size>=vn*2&&this.advances.clear(),this.advances.set(e,r)),r}cell(e){let t=this.cells.get(e);if(t)return t;let{context:n,work:r,wide:i,scratch:a}=this,o=e.startsWith(``),s=o?e.slice(1):e,c=!o&&_n.test(s),l=c?mn*gn:mn;n.clearRect(0,0,Y,Y),n.font=o?yn:c?this.denseFont:this.font,n.textAlign=`center`,n.textBaseline=`alphabetic`,n.fillStyle=`#fff`,n.fillText(s,Y/2,89.92);let u=n.getImageData(0,0,Y,Y).data;for(let e=0;e<r.length;e+=1)r[e]=u[e*4+3]/255,i[e]=r[e];Sn(r,a,fn),Sn(i,a,pn);let d=new Uint8Array(32768);for(let e=0;e<r.length;e+=1)d[e*2]=Math.round(Math.min(1,r[e])*255),d[e*2+1]=Math.round(Math.min(1,i[e]*l)*255);return this.cells.size>=vn&&this.cells.clear(),this.cells.set(e,d),d}},wn=(e,t)=>{let n=Array.from(new Set(t)),r=Math.max(1,Math.min(bn,n.length)),i=Math.max(1,Math.ceil(n.length/r)),a=r*Y,o=i*Y,s=new Uint8Array(a*o*4),c=new Map;return n.forEach((t,n)=>{let o=n%r,l=Math.floor(n/r),u=e.cell(t);for(let e=0;e<Y;e+=1){let t=((l*Y+e)*a+o*Y)*4,n=e*Y*2;for(let e=0;e<Y;e+=1)s[t]=u[n],s[t+1]=u[n+1],s[t+3]=255,t+=4,n+=2}c.set(t,[o/r,l/i,(o+1)/r,(l+1)/i])}),{data:s,width:a,height:o,rects:c}},Tn=/^\s+$/u,En=1.14,Dn=e=>{let t=O(e),n=[],r=0;for(let i of ue(e)){let e=ce(i.segment).length,a=t.slice(r,r+e).map(e=>({char:e.char,t0:e.startTime,t1:e.endTime}));r+=e,a.length!==0&&n.push({text:i.segment,chars:a,wordLike:i.isWordLike,space:Tn.test(i.segment)})}if(r<t.length){let e=t.slice(r).map(e=>({char:e.char,t0:e.startTime,t1:e.endTime})),i=n.at(-1);i?i.chars.push(...e):n.push({text:e.map(e=>e.char).join(``),chars:e,wordLike:!0,space:!1})}return n},On=(e,t)=>le(e).map(e=>({text:e.segment,chars:ce(e.segment).map(e=>({char:e,t0:t,t1:t})),wordLike:e.isWordLike,space:Tn.test(e.segment)})).filter(e=>e.chars.length>0),X=(e,t,n)=>Math.min(n,Math.max(t,e)),kn=(e,t)=>e.chars.reduce((e,n)=>e+t(n.char),0),Z=(e,t,n)=>{let r=[],i=[],a=0;return e.forEach((e,o)=>{i.length===0&&e.space||(i.length>0&&!e.space&&a+t[o]>n&&(r.push(i),i=[],a=0),i.push(o),a+=t[o])}),i.length>0&&r.push(i),r.map(t=>{let n=[...t];for(;n.length>0&&e[n[n.length-1]].space;)n.pop();return n}).filter(e=>e.length>0)},An=(e,t,n)=>e.reduce((e,r)=>e+t[r]*n[r],0),Q=(e,t,n,r,i,a)=>{let o=[],s=0;return e.forEach((e,c)=>{let l=Math.max(...e.map(e=>r[e]))*En,u=i(An(e,n,r),c);for(let i of e){let e=n[i]*r[i];o.push({token:t.tokens[i],index:i,x:u,y:s-l/2,size:r[i],rot:a(i),width:e}),u+=e}s-=l}),o},jn=()=>0,Mn=(e,t,n)=>{let r=t.map(()=>1);return Q(Z(e.tokens,t,X(Math.sqrt(n*2.2),3.5,11)),e,t,r,e=>-e/2,jn)},Nn=(e,t,n)=>{let r=t.map(()=>1),i=Z(e.tokens,t,X(Math.sqrt(n*1.4),3,8)),a=.7+e.rng()*.6;return Q(i,e,t,r,(e,t)=>t*a,jn)},Pn=(e,t,n)=>{let{tokens:r}=e,i=-1;if(r.forEach((e,n)=>{e.wordLike&&(i<0||t[n]>=t[i])&&(i=n)}),i<0)return Mn(e,t,n);let a=X(7/Math.max(t[i],.5),1.6,3),o=t[i]*a,s=t.map((e,t)=>t===i?a:1),c=Math.max(o,4.5),l=Z(r.slice(0,i),t.slice(0,i),c),u=Z(r.slice(i+1),t.slice(i+1),c).map(e=>e.map(e=>e+i+1));return Q([...l,[i],...u],e,t,s,(e,t)=>t<=l.length?0:o-e,jn)},Fn=(e,t,n)=>{let r=e.tokens.map(t=>t.wordLike?.8+e.rng()*.8:1),i=t.map((e,t)=>e*r[t]),a=Z(e.tokens,i,X(Math.sqrt(n*2),3.5,9)),o=e.tokens.map(t=>t.space?0:(e.rng()-.5)*.18),s=a.map(()=>(e.rng()-.5)*2.2);return Q(a,e,t,r,(e,t)=>-e/2+s[t],e=>o[e])},In=2.6,Ln=(e,t,n)=>{let r=Z(e.tokens,t,X(Math.sqrt(n*1.5),3,8)),i=t.map(()=>1),a=r.map(e=>An(e,t,i)),o=Math.max(...a),s=[...i];return r.forEach((e,t)=>{let n=X(o/Math.max(.5,a[t]),1,In);for(let t of e)s[t]=n}),Q(r,e,t,s,(e,t)=>t%2==0?-o/2:o/2-e,jn)},Rn=6,zn=1.08,Bn=1.3,Vn=e=>{let{tokens:t,measure:n,rng:r}=e,i=t.map(e=>kn(e,n)),a=i.reduce((e,t)=>e+t,0),o=[],s=[],c=t.map((t,n)=>t.space?null:e.tints?.[n]??null),l=t.map((t,n)=>!t.space&&(c[n]!==null||!!e.isAccent?.(t.text.trim()))),u=(e,t,n=null)=>{if(e.length===0)return;let i=s.length,a={x0:1/0,y0:1/0,x1:-1/0,y1:-1/0,t0:1/0,t1:-1/0};for(let s of e)a.x0=Math.min(a.x0,s.x-s.half),a.x1=Math.max(a.x1,s.x+s.half),a.y0=Math.min(a.y0,s.y-s.size*.55),a.y1=Math.max(a.y1,s.y+s.size*.55),a.t0=Math.min(a.t0,s.t0),a.t1=Math.max(a.t1,s.t1),o.push({char:s.char,x:s.x,y:s.y,size:s.size,rot:s.rot,t0:s.t0,t1:s.t1,word:i,accent:t,tint:n,seed:r()});s.push(a)};if(e.composition===`column`){let e=t.flatMap((e,t)=>e.space?[]:e.chars.map(e=>({item:e,index:t}))),n=Math.max(1,Math.ceil(e.length/Rn)),r=Math.ceil(e.length/n),i=new Map;e.forEach(({item:e,index:t},n)=>{let a=Math.floor(n/r),o={...e,x:-a*Bn,y:-(n%r)*zn-a*.5,size:1,rot:0,half:.5},s=i.get(t);s?s.push(o):i.set(t,[o])}),i.forEach((e,t)=>u(e,l[t],c[t]))}else{let t={block:Mn,stair:Nn,hero:Pn,scatter:Fn,justify:Ln}[e.composition];for(let r of t(e,i,a)){if(r.token.space)continue;let e=r.x+r.width/2,t=Math.cos(r.rot),i=Math.sin(r.rot),a=r.x;u(r.token.chars.map(o=>{let s=n(o.char)*r.size,c=a+s/2-e;return a+=s,{...o,x:e+c*t,y:r.y+c*i,size:r.size,rot:r.rot,half:s/2}}),l[r.index],c[r.index])}}if(s.length===0)return{composition:e.composition,glyphs:o,words:s,bounds:{x0:-1,y0:-.5,x1:1,y1:.5}};let d=s.reduce((e,t)=>({x0:Math.min(e.x0,t.x0),y0:Math.min(e.y0,t.y0),x1:Math.max(e.x1,t.x1),y1:Math.max(e.y1,t.y1)}),{x0:1/0,y0:1/0,x1:-1/0,y1:-1/0}),f=(d.x0+d.x1)/2,p=(d.y0+d.y1)/2;for(let e of o)e.x-=f,e.y-=p;for(let e of s)e.x0-=f,e.x1-=f,e.y0-=p,e.y1-=p;return{composition:e.composition,glyphs:o,words:s,bounds:{x0:d.x0-f,y0:d.y0-p,x1:d.x1-f,y1:d.y1-p}}},$={paper:[.06,.06,.07],ink:[.95,.94,.9],accent:[.9,.3,.2],tone:[.5,.5,.52]},Hn=(e,t)=>{let n=E(e);return n?[n.r/255,n.g/255,n.b/255]:t},Un=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],Wn=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Gn=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),Kn=(e,t,n,r)=>{let i=e;for(let a=.2;Gn(i,t)<r&&a<=.7;a+=.1)i=Wn(e,n,a);return i},qn=(e,t)=>{let n=E(e);return n?Kn([n.r/255,n.g/255,n.b/255],t.paper,t.ink,.25):t.accent},Jn=(e,t=!1)=>{let n=Hn(e.backgroundColor,$.paper),r=Hn(e.primaryColor,$.ink);Math.abs(Un(r)-Un(n))<.18&&(r=Un(n)>.5?[.08,.08,.09]:[.95,.94,.9]),t&&([n,r]=[r,n]);let i=Kn(Hn(e.secondaryColor,$.tone),n,r,.22),a=Kn(Hn(e.accentColor,$.accent),n,r,.25);return Gn(a,r)<.25&&(a=Wn(n,r,.42)),{paper:n,ink:r,accent:a,tone:i}},Yn=`
attribute vec2 aOffset;
attribute vec2 aTime;
attribute vec3 aMeta;
attribute vec3 aTint;
uniform float uTime;
uniform float uMelt;
uniform float uPop;
varying vec2 vUv;
varying vec2 vTime;
varying vec3 vMeta;
varying vec2 vWorld;
varying vec2 vQuad;
varying vec3 vTint;

void main() {
    float dt = uTime - aTime.x;
    float on = step(0.0, dt);
    // 开唱的一下鼓起来，慢慢收回去；还没唱到的略小一点
    float scale = mix(0.94, 1.0 + uPop * 0.18 * exp(-max(dt, 0.0) * 2.2), on);
    vec3 p = position;
    // 化开：各自朝自己的方向散出去（不是往下淌）
    float away = aMeta.x * 6.2832;
    p.xy += vec2(cos(away), sin(away)) * uMelt * uMelt * (0.4 + fract(aMeta.x * 7.31) * 0.9) * aMeta.z;
    scale *= 1.0 + uMelt * 0.25;
    p.xy += aOffset * scale;
    vUv = uv;
    vTime = aTime;
    vMeta = aMeta;
    vTint = aTint;
    vWorld = (modelMatrix * vec4(p, 1.0)).xy;
    // 这一格里的位置（-1..1）：四个角按左下、右下、右上、左上的顺序排
    int corner = gl_VertexID - (gl_VertexID / 4) * 4;
    vQuad = vec2(corner == 0 || corner == 3 ? -1.0 : 1.0, corner < 2 ? -1.0 : 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`,Xn=`
uniform sampler2D uAtlas;
uniform float uTime;
uniform float uReveal;
uniform float uMelt;
uniform float uShakeTime;
uniform float uWobble;
varying vec2 vUv;
varying vec2 vTime;
varying vec3 vMeta;
varying vec2 vWorld;
varying vec2 vQuad;
varying vec3 vTint;
layout(location = 1) out highp vec4 outTint;

// 注记的字比线细，抖得比线小一点，不然笔画会断
const float NOTE_SHAKE = 0.6;
// 注记周围那圈网点往外探多远（世界单位）。字本身的那团模糊在画面上只有一两个像素，比一颗网点还小，得往外多取几下
const float NOTE_FRINGE = 0.05;

void main() {
    // 注记（结束时间是个很大的负数）和线稿是同一支笔写的：用线稿那张世界位移场把取样位置推歪（和 METAPHOR_SHAPE_FRAGMENT 里的是同一个式子）。
    float note = step(vTime.y, -10000.0);
    vec2 w = vWorld;
    vec2 shake = vec2(sin(w.y * 1.7 + uShakeTime * 0.35) + sin(w.x * 0.9 - uShakeTime * 0.2), sin(w.x * 1.3 - uShakeTime * 0.3) + sin(w.y * 1.1 + uShakeTime * 0.25)) * 0.5
        + 0.32 * vec2(sin(w.y * 7.1 + w.x * 2.3 + uShakeTime * 0.6), sin(w.x * 6.3 - w.y * 1.9 - uShakeTime * 0.5))
        + 0.12 * vec2(sin(w.y * 37.0 + w.x * 17.0) + sin(w.x * 53.0), sin(w.x * 41.0 - w.y * 13.0) + sin(w.y * 59.0));
    shake *= uWobble * NOTE_SHAKE * note;
    // 世界里的位移换成贴图坐标的位移：用屏幕上相邻像素的差解出来，字转了角度也对
    vec2 wx = dFdx(vWorld);
    vec2 wy = dFdy(vWorld);
    float det = wx.x * wy.y - wx.y * wy.x;
    float inv = abs(det) > 1e-12 ? 1.0 / det : 0.0;
    vec2 ux = dFdx(vUv);
    vec2 uy = dFdy(vUv);
    vec2 qx = dFdx(vQuad);
    vec2 qy = dFdy(vQuad);
    vec2 step2 = vec2(shake.x * wy.y - shake.y * wy.x, shake.y * wx.x - shake.x * wx.y) * inv;
    vec2 uv = vUv + ux * step2.x + uy * step2.y;
    vec2 s = texture2D(uAtlas, uv).rg;
    float fringe = 0.0;
    if (note > 0.5) {
        // 绕一圈取六下宽通道，取最浓的：字周围就有了和线两边一样宽的一圈。探出这一格的不算（那边是图集里别的字）
        for (int i = 0; i < 6; i++) {
            float a = float(i) * 1.0472 + 0.3;
            vec2 o = vec2(cos(a), sin(a)) * NOTE_FRINGE;
            vec2 k = vec2(o.x * wy.y - o.y * wy.x, o.y * wx.x - o.x * wx.y) * inv;
            vec2 q = vQuad + qx * k.x + qy * k.y;
            float inside = step(max(abs(q.x), abs(q.y)), 1.0);
            fringe = max(fringe, textureLod(uAtlas, uv + ux * k.x + uy * k.y, 0.0).g * inside);
        }
    }
    float dt = uTime - vTime.x;
    float on = step(0.0, dt);
    float age = max(dt, 0.0);
    // 墨凝出来：先是一团（宽通道），很快收紧成字形（紧通道）
    float set = on * (1.0 - exp(-age * 4.5));
    float bulge = on * exp(-age * 1.5);
    float keep = 1.0 - uMelt;
    float ink = s.r * set * keep * keep + s.g * (bulge * 1.25 + 0.3 * set + 0.9 * uMelt * set) * keep;
    // 没唱到的字只是一层网点的影子；唱过的字周围留一圈网点
    float tone = (s.r * (1.0 - set) * 0.85 + s.g * (0.3 + 0.45 * set)) * uReveal * keep;
    // 注记到时候直接出现：细的墨字，没有那一团；字周围留一圈淡的网点，和线两边的毛边是一回事
    ink = mix(ink, s.r * on * keep * keep * 1.12, note);
    tone = mix(tone, min(0.55, max(s.g, fringe) * 1.6) * on * keep, note);
    gl_FragColor = vec4(ink * (1.0 - vMeta.y), tone, ink * vMeta.y, 1.0);
    outTint = vec4(vTint * (ink * vMeta.y), ink * vMeta.y);
}
`,Zn=`
attribute vec2 iPos;
attribute vec2 iScale;
attribute float iRot;
attribute vec3 iMix;
attribute float iShape;
attribute float iParam;
varying vec2 vL;
varying vec2 vWorld;
varying vec2 vTurn;
varying vec3 vMix;
varying float vShape;
varying float vParam;
varying vec2 vScale;

// 每一格四周多留的边（世界单位）：给抖动和线两边那圈网点留地方
const float MARGIN = 0.2;

void main() {
    // 圆弧那一格是正方的：sy 是线宽的倍数，不是半轴
    vec2 scale = iShape > 2.5 && iShape < 3.5 ? vec2(iScale.x) : iScale;
    vec2 local = position.xy * (scale + MARGIN);
    float c = cos(iRot);
    float s = sin(iRot);
    vec2 o = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
    vL = local;
    vWorld = iPos + o;
    vTurn = vec2(c, s);
    vMix = iMix;
    vShape = iShape;
    vParam = iParam;
    vScale = iScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(iPos + o, 0.0, 1.0);
}
`,Qn=`
uniform float uTime;
uniform float uWobble;
uniform vec3 uAccent;
layout(location = 1) out highp vec4 outTint;
varying vec2 vL;
varying vec2 vWorld;
varying vec2 vTurn;
varying vec3 vMix;
varying float vShape;
varying float vParam;
varying vec2 vScale;

// 线稿的线的半宽（世界单位），和 metaphorFigures.ts 的 STROKE 一致
const float STROKE = 0.016;
// 线两边那圈网点有多宽
const float FRINGE = 0.11;

void main() {
    // 手抖：整个世界共用一张位移场（大的慢慢晃、中的、细碎的三层），同一个地方的线和点挪得一样，接头不会散开。
    // 细碎的那层不随时间动：它是纸的毛糙，线的边缘靠它变毛。
    vec2 w = vWorld;
    vec2 shake = vec2(sin(w.y * 1.7 + uTime * 0.35) + sin(w.x * 0.9 - uTime * 0.2), sin(w.x * 1.3 - uTime * 0.3) + sin(w.y * 1.1 + uTime * 0.25)) * 0.5
        + 0.32 * vec2(sin(w.y * 7.1 + w.x * 2.3 + uTime * 0.6), sin(w.x * 6.3 - w.y * 1.9 - uTime * 0.5))
        + 0.12 * vec2(sin(w.y * 37.0 + w.x * 17.0) + sin(w.x * 53.0), sin(w.x * 41.0 - w.y * 13.0) + sin(w.y * 59.0));
    shake *= uWobble;
    // 位移场是世界方向的，转回这一格自己的方向
    vec2 L = vL + vec2(shake.x * vTurn.x + shake.y * vTurn.y, shake.y * vTurn.x - shake.x * vTurn.y);
    float inked = min(1.0, vMix.x + vMix.z);
    float core;
    float halo;
    if (vShape < 0.5) {
        // 融球：中间高、边上平滑落到 0，几个挨近了相加就连成一片
        vec2 q = L / vScale;
        float k = max(0.0, 1.0 - dot(q, q));
        core = k * k * k * 1.45;
        halo = k * k * 0.55;
        gl_FragColor = vec4(core * vMix.x, k * k * vMix.y * 0.6 + halo * (vMix.x + vMix.z), core * vMix.z, 1.0);
        outTint = vec4(uAccent * (core * vMix.z), core * vMix.z);
        return;
    }
    if (vShape < 1.5) {
        // 圆环：一道细的环带
        float band = abs(length(L / vScale) - 0.88);
        core = 1.0 - smoothstep(0.012, 0.03, band);
        halo = 1.0 - smoothstep(0.02, 0.12, band);
        gl_FragColor = vec4(core * vMix.x, core * vMix.y + halo * 0.35, core * vMix.z, 1.0);
        outTint = vec4(uAccent * (core * vMix.z), core * vMix.z);
        return;
    }
    // 细线、圆弧、波浪线：先算到线的中心有多远（d）和线的半宽（reach）
    float d;
    float reach = STROKE;
    float cut = 1.0;
    if (vShape < 2.5) {
        // 细线（也是版面里的色带）：一个长方形；param 大于 0 时切成那么多段虚线
        reach = vScale.y;
        d = max(abs(L.y), abs(L.x) - vScale.x + reach);
        if (vParam > 0.5) cut = step(fract((L.x / vScale.x * 0.5 + 0.5) * vParam + 0.25), 0.55);
    } else if (vShape < 3.5) {
        // 圆弧：线宽按世界单位算，不跟着半径变粗；只画转角两边 param × π 以内的那一段
        reach = STROKE * vScale.y;
        d = abs(length(L) - 0.9 * vScale.x);
        cut = step(abs(atan(L.y, L.x)), vParam * 3.14159 + 0.001);
    } else {
        // 波浪线：param 个半波，两头都落在零点上；到曲线的距离按斜率折算
        float phase = 1.5708 * vParam * (L.x / vScale.x + 1.0);
        float amp = vScale.y * 0.75;
        float slope = amp * cos(phase) * 1.5708 * vParam / vScale.x;
        d = abs(L.y - amp * sin(phase)) / sqrt(1.0 + slope * slope);
        cut = step(abs(L.x), vScale.x);
    }
    // 线的边是一道缓坡，不是一刀切：显影时阈值被噪点搅过，缓坡上切出来的边才是毛的
    float soft = min(reach, STROKE);
    core = (1.0 - smoothstep(reach - soft * 0.8, reach + soft * 1.4, d)) * cut;
    // 墨线两边一圈网点：线不是干干净净浮在纸上的
    halo = (1.0 - smoothstep(reach, reach + FRINGE, d)) * cut * max(inked * 0.55, vMix.y * 0.4);
    gl_FragColor = vec4(core * vMix.x, core * vMix.y + halo, core * vMix.z, 1.0);
    outTint = vec4(uAccent * (core * vMix.z), core * vMix.z);
}
`,$n=`
varying vec2 vUv;

void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,er=`
uniform sampler2D uField;
uniform sampler2D uTint;
uniform vec2 uRes;
uniform float uPixelRatio;
uniform float uTime;
uniform float uFlow;
uniform float uGrain;
uniform float uDot;
uniform float uAngle;
uniform float uFlood;
uniform float uInvert;
uniform float uSeed;
uniform float uSeeThrough;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform vec3 uTone;
varying vec2 vUv;

// 坐标是整像素、数值大：用这个不带 sin 的散列，便宜的那种在大坐标上会排出一列列竖纹
float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
    // CSS 像素：网点、颗粒的大小不跟着屏幕的像素密度变
    vec2 frag = vUv * uRes / uPixelRatio;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(vUv.x * aspect, vUv.y);
    // 流场每秒 8 格，颗粒每秒 6 格
    float tq = floor(uTime * 8.0) / 8.0;
    float beat = floor(uTime * 6.0);

    // 流场：一层大的慢慢推，一层小的抖
    vec2 warp = (vec2(vnoise(p * 3.2 + vec2(0.0, tq * 0.16)), vnoise(p * 3.2 + vec2(17.3, -tq * 0.13))) - 0.5) * 0.024
        + (vec2(vnoise(p * 9.0 + vec2(tq * 0.3, 3.0)), vnoise(p * 9.0 + vec2(31.7, -tq * 0.27))) - 0.5) * 0.007;
    warp *= uFlow;
    warp.x /= aspect;
    vec2 uv = vUv + warp;
    vec4 field = texture2D(uField, uv);
    // 这一处强调色的墨是什么颜色（关键字各有各的）；没有墨的地方用主题的强调色
    vec4 tint = texture2D(uTint, uv);
    vec3 accentColor = tint.a > 0.002 ? clamp(tint.rgb / tint.a, 0.0, 1.0) : uAccent;

    // 阈值被噪点搅过：墨的边缘像砂纸上蹭出来的
    float rough = (vnoise(frag * 0.45 + uSeed * 91.0) - 0.5) * 0.16 + (hash(floor(frag * 0.9) + uSeed * 13.0) - 0.5) * 0.08;
    float threshold = 0.5 + rough * uGrain;
    float inkField = field.r + uFlood;
    float inkEdge = max(fwidth(inkField), 0.0001) * 0.75;
    float ink = smoothstep(threshold - inkEdge, threshold + inkEdge, inkField);
    float accentEdge = max(fwidth(field.b), 0.0001) * 0.75;
    float accent = smoothstep(threshold - accentEdge, threshold + accentEdge, field.b);

    // 半调：阈值以下的那圈模糊、没唱到的字、网点云和四角的暗角，都画成大小不一的圆点
    vec2 centered = vUv - 0.5;
    float vignette = smoothstep(0.42, 1.0, length(centered) * 1.3);
    float tone = clamp(field.g * 0.9 + (field.r + field.b) * 0.5 + vignette * 0.3, 0.0, 1.0);
    float ca = cos(uAngle);
    float sa = sin(uAngle);
    vec2 grid = vec2(frag.x * ca - frag.y * sa, frag.x * sa + frag.y * ca) / uDot;
    // 最浓的地方圆点也只是刚好相连，留着格子间的纸，不糊成一片平的灰
    float radius = sqrt(tone) * 0.58;
    float soft = 0.9 / uDot;
    float dots = (1.0 - smoothstep(radius - soft, radius + soft, length(fract(grid) - 0.5))) * step(0.015, tone);

    vec3 paper = mix(uPaper, uInk, uInvert);
    vec3 inkColor = mix(uInk, uPaper, uInvert);
    vec3 color = mix(paper, mix(paper, uTone, 0.82), dots);
    color = mix(color, accentColor, accent);
    // 强调色融球盖着还没唱到的字时：字的网点影子压在它上面，照样看得见
    color = mix(color, mix(accentColor, inkColor, 0.4), dots * accent * smoothstep(0.85, 1.0, field.g));
    // 墨最后画：强调色融球漂到字上时，字压在它上面照样读得出来
    color = mix(color, inkColor, ink);

    // 画面四角的裁切标记：钉在屏幕上，不跟着镜头走
    vec2 edge = min(frag, uRes / uPixelRatio - frag);
    float mark = max(
        step(abs(edge.x - 18.0), 0.75) * step(18.0, edge.y) * step(edge.y, 34.0),
        step(abs(edge.y - 18.0), 0.75) * step(18.0, edge.x) * step(edge.x, 34.0));
    color = mix(color, inkColor, mark * 0.85);

    // 砂纸：细颗粒每格换一次，纸的斑驳不动，再撒一点杂点（纸上是墨色的，墨里是纸色的）
    float fine = hash(floor(frag / 1.4) + beat * 7.13 + uSeed * 3.0);
    float mottle = vnoise(frag * 0.12 + uSeed * 50.0);
    float speck = step(0.988, hash(floor(frag / 2.2) + beat * 3.7 + 0.5));
    color *= 1.0 + ((fine - 0.5) * 0.22 + (mottle - 0.5) * 0.1) * uGrain;
    color = mix(color, mix(inkColor, paper, ink), speck * 0.55 * min(uGrain, 1.5));

    // 播放页透明时纸不画：只留墨、强调色和网点（反相的镜头整个是实的）
    float alpha = mix(1.0, max(max(ink, accent), max(max(dots * 0.82, mark), uInvert)), uSeeThrough);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0) * alpha, alpha);
}
`,tr=e=>[oe(e),w(e,rr),e.animationIntensity,(e.wordColors??[]).map(e=>`${e.word}:${e.color}`).join(`,`)].join(`|`),nr=-1e5,rr=300,ir=.05,ar=2.5,or=1e3,sr=7,cr=Math.PI/180,lr=e=>(e.blending=5,e.blendEquation=100,e.blendSrc=201,e.blendDst=201,e.blendSrcAlpha=201,e.blendDstAlpha=201,e.depthTest=!1,e.depthWrite=!1,e.transparent=!0,e.side=2,e),ur=class T{static async create(e){e.signal.throwIfAborted();let t=new T(e);try{t.fontReady||await Promise.race([document.fonts.ready,new Promise(e=>setTimeout(e,400))]),e.signal.throwIfAborted(),t.fontReady=t.glyphs.fontReady(),t.readyToRender=!0,t.render(),t.requestFrame()}catch(e){throw t.destroy(),e}return t}constructor(u){this.options=u,this.fieldScene=new p,this.camera=new b(32,1,.05,400),this.developScene=new p,this.developCamera=new v(-1,1,1,-1,0,1),this.shapeData=new Float32Array(fe*10),this.shapeGeometry=new e,this.developGeometry=new x,this.sets=new Map,this.fx={flood:0},this.shown=null,this.width=0,this.height=0,this.pixelRatio=1,this.layoutAspect=1.6,this.readyToRender=!1,this.raf=0,this.disposed=!1,this.audio=0,this.palette=null,this.paletteKey=``,this.audioRaw=!1,this.audioAt=0,this.debugTime=null,this.current=-1,this.generation=0,this.preparing=-1,this.cancelPrepare=null,this.handleContextLost=e=>{e.preventDefault(),this.disposed||(cancelAnimationFrame(this.raf),this.options.onContextLost())},this.handleFontsLoaded=()=>{if(this.disposed)return;let e=this.glyphs.fontReady(),t=e&&!this.fontReady;this.fontReady=e,t&&(this.glyphs.clear(),this.clearSets(),this.requestFrame())},this.frame=()=>{this.raf=0,!this.disposed&&this.readyToRender&&(this.render(),!this.paused&&this.debugTime===null&&(this.raf=requestAnimationFrame(this.frame)))},this.song=u.song,this.theme=u.theme,this.themeKey=tr(u.theme),this.tuning=u.tuning,this.renderScale=u.renderScale,this.paused=u.paused,this.staticMode=u.staticMode,this.showText=u.showText,this.glyphs=new Cn(oe(u.theme),w(u.theme,rr)),this.fontReady=this.glyphs.fontReady(),this.program=this.compile(),this.renderer=new d({antialias:!1,alpha:u.seeThrough,depth:!1,stencil:!1,powerPreference:`high-performance`}),this.renderer.autoClear=!1,this.renderer.debug.checkShaderErrors=!1;let h=this.renderer.domElement;h.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block;visibility:hidden`,u.host.appendChild(h);let y=this.renderer.extensions.has(`EXT_color_buffer_float`)||this.renderer.extensions.has(`EXT_color_buffer_half_float`);this.fieldTarget=new m(1,1,{type:y?r:t,format:_,count:2,minFilter:n,magFilter:n,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1}),this.glyphMaterial=lr(new f({vertexShader:Yn,fragmentShader:Xn,uniforms:{uAtlas:{value:null},uTime:{value:0},uReveal:{value:1},uMelt:{value:0},uPop:{value:1},uShakeTime:{value:0},uWobble:{value:ir}}})),this.shapeMaterial=lr(new f({vertexShader:Zn,fragmentShader:Qn,uniforms:{uTime:{value:0},uWobble:{value:ir},uAccent:{value:new g}}})),this.shapeGeometry.setAttribute(`position`,new o([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),this.shapeGeometry.setIndex([0,1,2,0,2,3]),this.shapeBuffer=new l(this.shapeData,10),this.shapeBuffer.setUsage(i),this.shapeGeometry.setAttribute(`iPos`,new c(this.shapeBuffer,2,0)),this.shapeGeometry.setAttribute(`iScale`,new c(this.shapeBuffer,2,2)),this.shapeGeometry.setAttribute(`iRot`,new c(this.shapeBuffer,1,4)),this.shapeGeometry.setAttribute(`iMix`,new c(this.shapeBuffer,3,5)),this.shapeGeometry.setAttribute(`iShape`,new c(this.shapeBuffer,1,8)),this.shapeGeometry.setAttribute(`iParam`,new c(this.shapeBuffer,1,9)),this.shapeGeometry.instanceCount=0;let S=new s(this.shapeGeometry,this.shapeMaterial);S.frustumCulled=!1,this.fieldScene.add(S),this.developMaterial=new f({vertexShader:$n,fragmentShader:er,blending:0,depthTest:!1,depthWrite:!1,uniforms:{uField:{value:this.fieldTarget.textures[0]},uTint:{value:this.fieldTarget.textures[1]},uRes:{value:new a(1,1)},uPixelRatio:{value:1},uTime:{value:0},uFlow:{value:1},uGrain:{value:1},uDot:{value:sr},uAngle:{value:.5},uFlood:{value:0},uInvert:{value:0},uSeed:{value:0},uSeeThrough:{value:+!!u.seeThrough},uPaper:{value:new g},uInk:{value:new g},uAccent:{value:new g},uTone:{value:new g}}}),this.developGeometry.setAttribute(`position`,new o([-1,-1,0,3,-1,0,-1,3,0],3));let C=new s(this.developGeometry,this.developMaterial);C.frustumCulled=!1,this.developScene.add(C),this.applyPalette(),h.addEventListener(`webglcontextlost`,this.handleContextLost),document.fonts.addEventListener(`loadingdone`,this.handleFontsLoaded),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(u.host),this.resize()}swapSong(e){this.song=e,this.rebuildProgram()}setTheme(e){let t=tr(e);this.theme=e,this.applyPalette(),t!==this.themeKey&&(this.themeKey=t,this.glyphs.setFont(oe(e),w(e,rr))&&(this.fontReady=this.glyphs.fontReady()),this.rebuildProgram()),this.requestFrame()}setTuning(e){let t=this.tuning;this.tuning=e,t.cutPace!==e.cutPace||t.negative!==e.negative||t.transitions!==e.transitions?this.rebuildProgram():(t.blobs!==e.blobs||t.keywordColors!==e.keywordColors)&&this.clearSets(),t.flip!==e.flip&&this.applyPalette(),this.requestFrame()}setRenderScale(e){e!==this.renderScale&&(this.renderScale=e,this.resize())}setShowText(e){this.showText=e,this.requestFrame()}setPlayback(e,t){this.paused=e,this.staticMode=t,this.requestFrame()}requestFrame(){!this.raf&&!this.disposed&&(this.raf=requestAnimationFrame(this.frame))}destroy(){if(this.disposed)return;this.disposed=!0,cancelAnimationFrame(this.raf),this.resizeObserver.disconnect(),document.fonts.removeEventListener(`loadingdone`,this.handleFontsLoaded);let e=this.renderer.domElement;e.removeEventListener(`webglcontextlost`,this.handleContextLost),this.clearSets(),this.shapeGeometry.dispose(),this.developGeometry.dispose(),this.glyphMaterial.dispose(),this.shapeMaterial.dispose(),this.developMaterial.dispose(),this.fieldTarget.dispose(),this.renderer.dispose(),this.renderer.forceContextLoss(),e.remove()}compile(){return it(this.song.lines,{seed:this.song.seed,title:this.song.title,cutPace:this.tuning.cutPace,negative:this.tuning.negative,transitions:this.tuning.transitions,intensity:this.theme.animationIntensity})}rebuildProgram(){this.program=this.compile(),this.clearSets(),this.requestFrame()}applyPalette(){let e=Jn(this.theme,this.tuning.flip),{uniforms:t}=this.developMaterial;t.uPaper.value.fromArray(e.paper),t.uInk.value.fromArray(e.ink),t.uAccent.value.fromArray(e.accent),this.shapeMaterial.uniforms.uAccent.value.fromArray(e.accent);let n=[...e.paper,...e.ink,...e.accent].join(`,`);this.palette&&n!==this.paletteKey&&this.dropSets(e=>e.tinted),this.paletteKey=n,this.palette=e,t.uTone.value.fromArray(e.tone)}resize(){let{clientWidth:e,clientHeight:t}=this.options.host;if(e<1||t<1)return;let n=ie(Math.min(2,window.devicePixelRatio||1),this.renderScale);if(e===this.width&&t===this.height&&n===this.pixelRatio)return;this.width=e,this.height=t,this.pixelRatio=n,this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1);let r=Math.max(1,Math.round(e*n)),i=Math.max(1,Math.round(t*n));this.fieldTarget.setSize(r,i),this.developMaterial.uniforms.uRes.value.set(r,i),this.developMaterial.uniforms.uPixelRatio.value=n,this.camera.aspect=e/t,Math.abs(Math.log(e/t/this.layoutAspect))>.25&&(this.layoutAspect=e/t,this.clearSets()),this.requestFrame()}disposeSet(e){e.mesh&&(this.fieldScene.remove(e.mesh),e.mesh.geometry.dispose()),e.texture?.dispose(),this.shown===e&&(this.shown=null)}clearSets(){this.dropSets(()=>!0)}dropSets(e){this.sets.forEach((t,n)=>{e(t)&&(this.disposeSet(t),this.sets.delete(n))}),this.generation+=1,this.cancelPrepare?.(),this.cancelPrepare=null,this.preparing=-1}prepare(e){if(this.preparing===e)return;this.cancelPrepare?.(),this.preparing=e;let t=this.generation;this.cancelPrepare=de(()=>{this.cancelPrepare=null,this.preparing=-1,this.disposed||t!==this.generation||e!==this.current+1||this.sets.has(e)||this.ensureSet(e)},or)}buildSet(e){let r=this.program.cues[e],i=D(`metaphor:${this.song.seed}:${e}`),a=r.lineIndex>=0?this.song.lines[r.lineIndex]:null,o=a?Dn(a):r.text?On(r.text,r.start-10):[],c=o.some(e=>!e.space)?Vn({tokens:o,composition:r.composition,measure:this.glyphs.measure,rng:i,tints:a?this.keywordTints(o):void 0}):{composition:`block`,glyphs:[],words:[],bounds:ct},l=r.lineIndex<0,d=_e(c.bounds,i,this.tuning.blobs,l),f=we(c.bounds,i,this.collisionTimes(r,c,i),this.tuning.blobs,l),p=ln(c.bounds,i,this.tuning.blobs,l,{index:r.lineIndex+1,time:r.singStart}),m=sn(c.bounds,i,this.tuning.blobs,l,this.layoutAspect),g=ve(p.shapes,d,m.shapes),v=un([...p.notes,...m.notes],this.glyphs.measureNote),b=[...c.glyphs.map(e=>({...e,key:e.char})),...v.map(e=>({key:``+e.char,x:e.x,y:e.y,size:e.size,rot:e.rot,t0:r.start+e.born,t1:nr,accent:!1,tint:null,seed:i()}))];if(b.length===0)return{layout:c,shapes:g,collisions:f,mesh:null,texture:null,tinted:!1};let S=wn(this.glyphs,b.map(e=>e.key)),C=new h(S.data,S.width,S.height,_,t);C.minFilter=y,C.magFilter=n,C.generateMipmaps=!0,C.needsUpdate=!0;let w=b.length,ee=new Float32Array(w*12),T=new Float32Array(w*8),te=new Float32Array(w*8),ne=new Float32Array(w*8),re=new Float32Array(w*12),ie=new Float32Array(w*12),E=this.palette??Jn(this.theme,this.tuning.flip),ae=new Map,oe=e=>{if(!e)return E.accent;let t=ae.get(e);return t||ae.set(e,t=qn(e,E)),t},se=[],ce=[[-1,-1],[1,-1],[1,1],[-1,1]];b.forEach((e,t)=>{let n=e.size*dn/2,r=Math.cos(e.rot),i=Math.sin(e.rot),[a,o,s,c]=S.rects.get(e.key)??[0,0,0,0],l=oe(e.tint);ce.forEach(([u,d],f)=>{let p=t*4+f;ee.set([e.x,e.y,0],p*3),T.set([(u*r-d*i)*n,(u*i+d*r)*n],p*2),te.set([u<0?a:s,d>0?o:c],p*2),ne.set([e.t0,e.t1],p*2),re.set([e.seed,+!!e.accent,e.size],p*3),ie.set(l,p*3)}),se.push(t*4,t*4+1,t*4+2,t*4,t*4+2,t*4+3)});let O=new x;O.setAttribute(`position`,new u(ee,3)),O.setAttribute(`aOffset`,new u(T,2)),O.setAttribute(`uv`,new u(te,2)),O.setAttribute(`aTime`,new u(ne,2)),O.setAttribute(`aMeta`,new u(re,3)),O.setAttribute(`aTint`,new u(ie,3)),O.setIndex(se);let le=new s(O,this.glyphMaterial);return le.frustumCulled=!1,{layout:c,shapes:g,collisions:f,mesh:le,texture:C,tinted:c.glyphs.some(e=>e.accent)}}keywordTints(e){let t=S(this.theme.wordColors,this.tuning.keywordColors),n=e.map(()=>null);if(t.length===0)return n;let r=se(e.map(e=>e.text).join(``),t);if(r.length===0)return n;let i=0,a=e.map((e,t)=>{let n={key:String(t),timed:!e.space,startOffset:i,endOffset:i+e.text.length};return i+=e.text.length,n}),o=te(a,r);return e.map((e,t)=>o.get(String(t))??null)}collisionTimes(e,t,n){if(e.lineIndex>=0){let e=[...new Set(t.words.map(e=>e.t0))].sort((e,t)=>e-t),r=Math.floor(n()*Math.min(3,e.length));return e.filter((e,t)=>t>=r&&(t-r)%3==0).slice(0,3)}let r=[],i=e.loop>0?e.start+e.loop:e.end;for(let t=e.start+be;t<i-6.5&&r.length<12;t+=5+n()*4)r.push(t);return r}snappedCollisions(e,t,n){return t.loop>0?e.collisions:(e.snapped?.from!==n&&(e.snapped={from:n,collisions:Fe(e.collisions,n,t.start)}),e.snapped.collisions)}ensureSet(e){let t=this.sets.get(e);return t||(t=this.buildSet(e),this.sets.set(e,t),this.sets.forEach((t,n)=>{Math.abs(n-e)>1&&(this.disposeSet(t),this.sets.delete(n))})),t}show(e){this.shown!==e&&(this.shown?.mesh&&this.fieldScene.remove(this.shown.mesh),this.shown=e,e.mesh&&this.fieldScene.add(e.mesh),this.glyphMaterial.uniforms.uAtlas.value=e.texture)}sampleAudio(e){let t=this.options.audioPower.get();t>1&&(this.audioRaw=!0);let n=this.paused||!Number.isFinite(t)?0:Math.min(1,Math.max(0,this.audioRaw?t/255:t)),r=this.audioAt>0?Math.min(.1,(e-this.audioAt)/1e3):.016;this.audioAt=e,this.audio+=(n-this.audio)*(1-Math.exp(-r/(n>this.audio?.3:.9)))}aim(e){this.camera.fov=e.fov,this.camera.position.set(e.x,e.y,e.distance),this.camera.rotation.set(0,0,e.roll),this.camera.updateProjectionMatrix()}render(){if(this.disposed||!this.readyToRender||!this.width||!this.height)return;let e=this.staticMode,t=this.tuning,n=this.debugTime??this.options.currentTime.get(),r=Number.isFinite(n)?Math.max(0,n):0,i=at(this.program,r),a=this.program.cues[i];this.current=i;let o=this.ensureSet(i);this.show(o);let s=i+1;s<this.program.cues.length&&this.program.cues[s].start-r<ar&&!this.sets.has(s)&&this.prepare(s);let c=ot(a,r),l=st(a,c),u=Ot(this.program,i,r,this.fx),d=this.width/this.height;this.aim(e?Tt(o.layout,d):wt({shot:l,layout:o.layout,time:c,aspect:d,motion:t.cameraMotion}));let f=e?a.start:r;this.sampleAudio(performance.now());let p=e?0:this.audio,m=this.glyphMaterial.uniforms;m.uTime.value=r,m.uReveal.value=kt(a,r),m.uMelt.value=At(a,r),m.uPop.value=+!e,o.mesh&&(o.mesh.visible=this.showText);let h=ye(o.shapes,f,p,t.flow,this.shapeData,e?1/0:r-a.start);if(!e){this.showText&&(h=De(o.layout.glyphs,r,this.shapeData,h));let e=ee()?re(C.metaphorAnnihilation):0,t=e>0?ne():null,n=t?this.snappedCollisions(o,a,t):o.collisions;h=Te(n,c,this.shapeData,h),t&&(h=Ie(n,t,r,c-r,e,ae(),this.shapeData,h))}this.shapeMaterial.uniforms.uTime.value=Math.floor(f*8)/8,m.uShakeTime.value=Math.floor(f*8)/8,m.uWobble.value=ir*t.flow,this.shapeMaterial.uniforms.uWobble.value=ir*t.flow,this.shapeGeometry.instanceCount=h,h>0&&(this.shapeBuffer.addUpdateRange(0,h*10),this.shapeBuffer.needsUpdate=!0);let g=this.developMaterial.uniforms;g.uTime.value=f,g.uFlow.value=e?t.flow*.5:t.flow*(1+p*.6),g.uGrain.value=t.grain,g.uDot.value=sr*t.halftone,g.uAngle.value=e?30*cr:l.screenAngle,g.uFlood.value=e?0:u.flood,g.uInvert.value=!e&&l.invert?1:0,g.uSeed.value=e?.37:l.seed,this.renderer.setRenderTarget(this.fieldTarget),this.renderer.setClearColor(0,0),this.renderer.clear(),this.renderer.render(this.fieldScene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.developScene,this.developCamera);let _=this.renderer.domElement;_.style.visibility===`hidden`&&(_.style.visibility=``)}};export{ur as MetaphorRuntime};