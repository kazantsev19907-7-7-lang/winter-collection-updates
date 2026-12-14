// "У заставы", original pixel scenery. It redraws for the aspect ratio rather
// than cropping a desktop painting. All world props share this coordinate grid.
(() => {
const canvas=document.querySelector('#valley'), land=canvas.parentElement, ctx=canvas.getContext('2d',{alpha:false});
if(!ctx)return;
let W,H,rng;
const seed=n=>()=>{n|=0;n=n+0x6d2b79f5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const rnd=(a,b)=>a+(b-a)*rng(), I=Math.round;
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(I(x),I(y),Math.max(1,I(w)),Math.max(1,I(h)))};
const L=(x0,y0,x1,y1,c,n=1)=>{x0=I(x0);x1=I(x1);y0=I(y0);y1=I(y1);let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;for(;;){R(x0,y0,n,n,c);if(x0==x1&&y0==y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
const P=(p,c)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<p.length;i++)i?ctx.lineTo(I(p[i][0]),I(p[i][1])):ctx.moveTo(I(p[i][0]),I(p[i][1]));ctx.closePath();ctx.fill()};
const E=(x,y,rx,ry,c)=>{for(let v=-I(ry);v<=I(ry);v++){const a=rx*Math.sqrt(Math.max(0,1-v*v/(ry*ry+.01)));R(x-a,y+v,Math.max(1,a*2),1,c)}};
const tint=(a,b,p)=>{let f=(i)=>I(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0');return '#'+f(1)+f(3)+f(5)};
const glow=(x,y,r,inner,outer)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)};

const stage=land.closest('main'),active=document.getElementById('track'),hit=active.querySelector('path');
let foot={x:.683,y:.818},pending=0;
const clamp=(v,L,U)=>Math.min(U,Math.max(L,v));
function ovalGlow(x,y,rx,ry,c){
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);
  glow(0,0,rx,c,c.slice(0,7)+'00');ctx.restore();
}
function star(x,y,s,c){
  R(x,y-s,1,2*s+1,c);R(x-s,y,s*2+1,1,c);
  if(s>2){R(x-1,y-1,3,3,c);R(x,y,1,1,'#fff6d8')}
}
function sky(stacked,low,quietX,quietY){
  const g=ctx.createLinearGradient(0,0,0,H*.57);
  g.addColorStop(0,'#0e2035');g.addColorStop(.4,'#1b3d4c');
  g.addColorStop(.75,'#37636a');g.addColorStop(1,'#ab9997');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  /* Thin curtains of northern light, raked across the sky behind the moon. */
  for(let x=0;x<W;x++){
    let t=x/W,env=Math.max(0,Math.sin((t-.18)*Math.PI*1.14));
    const top=(.056+.045*Math.cos(t*10.8)+.012*Math.sin(17*t))*H;
    const h=(.13+.037*Math.sin(t*11)+.017*Math.cos(t*29)+.009*Math.sin(x*.071))*H;
    const a=env*(.78+.12*Math.sin(x*.17)+rnd(-.07,.08));
    const veil=ctx.createLinearGradient(0,top-.084*H,0,top+h);
    veil.addColorStop(0,'#70ceb100');veil.addColorStop(.60,'rgba(75,197,163,'+a*.15+')');
    veil.addColorStop(.84,'rgba(85,226,180,'+a*.32+')');veil.addColorStop(1,'#a1f2c100');
    ctx.fillStyle=veil;ctx.fillRect(x,I(top-.084*H),1,I(h+.084*H));
    const lower=top+h*.8+Math.sin(t*26)*H*.012;
    const vein=ctx.createLinearGradient(0,lower-H*.029,0,lower+H*.026);
    vein.addColorStop(0,'#cff9ba00');vein.addColorStop(.67,'rgba(145,232,181,'+a*.20+')');
    vein.addColorStop(1,'#95dfba00');ctx.fillStyle=vein;ctx.fillRect(x,I(lower-H*.029),1,I(H*.055));
  }
  for(let i=0;i<Math.round(W*.16);i++){
    const x=rnd(4,W-4),y=rnd(0,H*.47),a=rnd(.3,.81);
    if((x/W<quietX&&y/H<quietY)&&rng()<.89)continue;
    if(i%18===0)star(x,y,i%36?1:2,'#ede6c7');else R(x,y,1,1,'rgba(223,238,216,'+a+')');
  }
  const mx=W*(stacked?.785:low?.467:.452),my=H*(stacked?.158:low?.134:.154);
  const r=Math.max(6,Math.min(W,H)*(stacked?.050:.047));
  glow(mx,my,r*3.1,'#ffe89931','#ead29e00');
  for(let y=-I(r);y<=I(r);y++)for(let x=-I(r);x<=I(r);x++){
    if(x*x+y*y<r*r&&(x-r*.41)**2+(y+r*.30)**2>(r*.91)**2)
      R(mx+x,my+y,1,1,y<r*.46?'#fff0c1':'#f1dba2');
  }
  star(mx-r*1.67,my-r*.43,2,'#fce0a9');star(mx+r*.82,my-r*.43,1,'#fff0bc');
}
function ranges(stacked,low,quietX,quietY){
  /* Each peak has a different ridge, snowline and broken series of facets.
     Reserve dark sky behind the complete title, even at landscape height. */
  const safe=(x,y)=>x<quietX+.01?Math.max(y,quietY+.023):y;
  function peak(cx,py,wl,wr,far,k){
    const yTop=safe(cx,py),height=.595-yTop;
    const cols=far?['#728da1','#668298','#57728b','#bac8cc','#9aafbe','#8ea8b8']:
      ['#688696','#7895a5','#476681','#d9dfd9','#adc2ca','#95adb9'];
    const map=([x,y])=>{
      const tx=cx+x*(x<0?wl:wr);
      const rise=yTop+(y+.035*Math.sin((x+y)*9+k)*Math.sin(y*Math.PI))*height;
      return [W*tx,H*safe(tx,rise)];
    };
    const f=(pts,c)=>P(pts.map(map),cols[c]);
    const sc=Math.sin(k*7.7)*.043;
    const crown=[[-1,1],[-.83,.77],[-.71,.69],[-.61,.51+sc],[-.48,.46],[-.34,.27],
      [-.23,.24-sc],[-.12,.10],[0,0],[.12,.16+sc],[.22,.19],[.32,.34],[.39,.36],
      [.57,.64+sc],[.62,.65],[.78,.76],[1,1]];
    f(crown,0);
    f([...crown.slice(0,9),[-.08,.22],[-.04,.28],[-.27,.53],[-.21,.57],[-.43,.76],[-.56,.91],[-.71,1]],1);
    f([[0,0],...crown.slice(9),[.55,1],[.23,.64],[.18,.54],[.16,.41],[.075,.29]],2);
    f([[-.62,.54],...crown.slice(4,13),[.30,.32],[.27,.33],[.15,.24],[.14,.33+sc],[.065,.22],
      [.041,.30],[-.014,.18],[-.10,.32],[-.13,.30],[-.19,.40],[-.21,.34],[-.29,.43],[-.36,.41],[-.43,.49]],3);
    f([[0,0],[.074,.12],[.13,.17],[.15,.26],[.14,.33+sc],[.065,.22],[.041,.30],[-.014,.18],[-.04,.22]],4);
    f([[-.22,.27],[-.29,.47],[-.4,.59],[-.49,.62],[-.55,.72],[-.50,.60],[-.37,.49]],4);
    f([[.22,.19],[.32,.34],[.39,.36],[.57,.64+sc],[.44,.52],[.39,.43],[.33,.40],[.26,.34]],5);
    f([[-.10,.54],[-.16,.66],[-.33,.79],[-.48,.84],[-.39,.76],[-.31,.74],[-.25,.67]],2);
  }
  if(stacked){
    peak(-.04,.394,.16,.29,true,8);peak(.26,.382,.25,.29,true,2);
    peak(.65,.402,.36,.33,true,3);peak(.397,.376,.315,.34,false,4);
    peak(1.015,.389,.24,.26,false,5);peak(.078,.42,.25,.29,false,1);
  }else{
    peak(.068,.4,.19,.16,true,1);peak(.261,.378,.15,.19,true,2);
    peak(.371,.348,.177,.14,true,5);peak(.573,.33,.22,.21,true,3);
    peak(.916,.306,.23,.16,true,7);peak(.787,.372,.16,.22,false,6);
    peak(.47,low?.271:.245,.185,.217,false,4);peak(.126,.427,.22,.25,false,8);
    peak(.995,.385,.119,.19,false,14);
  }
  for(let i=0;i<3;i++){
    const pairs=[['#49647a','#597688'],['#355966','#476872'],['#294b53','#365762']];
    for(let x=0;x<W;x+=2){
      const t=x/W;
      const y=H*(.49+i*.031+.034*Math.sin(t*(10-i)+i*2.7)+.017*Math.cos(t*21-i*.78));
      R(x,y,2,H*.21,pairs[i][0]);
      const h=rnd(2,5+i*4);P([[x-2,y+2],[x,y-h],[x+2,y+2]],pairs[i][1]);
    }
  }
}

const distant=['#304e5c','#3d6069','#688891','#9eb9bd','#b9cecc'];
const woods=['#203e47','#2a5256','#507579','#86a6ad','#c6d6d3'];
const near=['#162f37','#18403f','#2b5851','#5d827f','#a3bdb3'];
function tree(x,base,h,c,snow=true,shadow=true){
  const [ink,shade,green,ice,light]=c,half=h*rnd(.165,.251),top=base-h;
  if(shadow){
    E(x+half*.32,base+1,half*.89,Math.max(1,h*.025),'#698b9b70');
    P([[x-1,base],[x+half*.48,base-h*.018],[x+h*.52,base+h*.03],[x+h*.28,base+h*.04],[x,base+1]],'#698b9b49');
  }
  R(x-h*.027,top+h*.39,h*.054,h*.61,ink);
  if(h>26)R(x-h*.021,base-h*.15,h*.015,h*.15,shade);
  const n=h<19?3:h<36?4:h<82?5:7;
  /* Start at the foot so upper layers shed snow onto lower branches. */
  for(let j=n-1;j>=0;j--){
    const t=(j+1)/n,span=(.12+.88*t)*half;
    const apex=top+Math.max(0,(j-.66)/n)*h*.82,end=top+(.205+.715*t)*h;
    const drop=end-apex,l=span*rnd(.87,1.14),r=span*rnd(.87,1.14);
    const at=(a,b)=>[x+a*(a>0?r:l),apex+b*drop];
    const branch=(pts,color)=>P(pts.map(p=>at(...p)),color);
    branch([[0,0],[-.39,.49],[-.30,.47],[-.68,.74],[-.57,.72],[-1,.91],[-.66,.89],[-.79,1.06],[-.29,.90],[-.32,1],
      [.06,.90],[.32,1.05],[.27,.9],[.75,1.04],[.66,.91],[1,.96],[.67,.75],[.79,.74],[.43,.49],[.55,.51]],ink);
    branch([[0,.01],[-.4,.53],[-.33,.51],[-.72,.76],[-.55,.74],[-1,.91],[-.67,.87],[-.47,.91],[-.13,.79],
      [.06,.89],[.28,.75],[.51,.85],[.46,.7],[.73,.74],[.37,.54],[.18,.44]],shade);
    branch([[0,.05],[-.37,.55],[-.27,.51],[-.56,.77],[-.23,.69],[-.31,.82],[.02,.68],[.11,.76],[.24,.57]],green);
    if(!snow||h<12)continue;
    branch([[0,0],[-.36,.50],[-.29,.48],[-.60,.71],[-.37,.63],[-.41,.7],[-.15,.61],[.04,.67],
      [.08,.57],[.31,.71],[.26,.57],[.52,.68],[.24,.41]],ice);
    if(h>23){
      branch([[0,.02],[-.36,.49],[-.29,.45],[-.54,.66],[-.22,.54],[-.16,.59],[.04,.48],[.11,.55]],light);
      const a=at(-.79,.81),b=at(-.51,.76);
      L(...a,...b,ice,Math.max(1,I(h/133)));
    }
  }
}
function snowfield(stacked,low,cx,s){
  const snow=ctx.createLinearGradient(0,H*.55,0,H);
  snow.addColorStop(0,'#c7d7d4');snow.addColorStop(.37,'#a8c3cc');snow.addColorStop(1,'#5e8294');
  const top=[];
  for(let x=0;x<=W+2;x+=2)top.push([x,H*(.555+.009*Math.sin(x/W*11)+.013*Math.cos(x/W*5.8))]);
  P([...top,[W,H],[0,H]],snow);
  for(let k=0;k<3;k++){
    const band=[];
    for(let x=0;x<W+3;x+=3){
      const t=x/W;const y=H*(.655+k*.108+.05*Math.sin(t*4.8+k*2.2)+.023*Math.cos(t*9.5+1));
      band.push([x,y]);
    }
    const under=band.map(([x,y])=>[x,y+H*(.018+.016*Math.sin(x/W*6))]).reverse();
    P([...band,...under],['#a8c0c94a','#7699ad4a','#5a829535'][k]);
    for(let i=0;i<band.length-3;i+=4)if(rng()>.57)R(...band[i],rnd(2,9),1,'#e0ead952');
  }
  for(let i=0;i<W*.89;i++){
    const y=rnd(H*.59,H),d=(y/H-.54)/.46,x=rnd(-2,W),l=rnd(1,1+8*d);
    R(x,y,l,1,rng()>.43?'#e4eddd5e':'#33617641');
    if(l>6&&rng()<.41)R(x+2,y-1,l*.35,1,'#d7e3dd61');
  }
  for(let j=0;j<2;j++){
    const n=I(W/(j?14:7.6));
    for(let i=0;i<n;i++){
      const x=rnd(-6,W+6),y=H*(j?rnd(.578,.613):rnd(.548,.579)),h=rnd(9,j?H*.145:H*.089);
      if(x>cx-36*s&&x<cx+58*s)continue;
      if(j&&x/W>.416&&x/W<.56&&rng()>.45)continue;
      tree(x,y,h,j?woods:distant,true,!!j);
    }
  }
  const rows=stacked?
    [[-.013,.663,.208],[.063,.63,.184],[.100,.63,.126],[.312,.631,.148],[.342,.64,.117],[.936,.669,.154],[.992,.693,.226]]:
    [[-.005,.714,.251],[.047,.661,.163],[.128,.655,.228],[.165,.624,.153],[.19,.634,.118],
     [.392,.626,.165],[.428,.643,.18],[.46,.623,.107],[.834,.645,.123],[.88,.665,.216],[.91,.677,.186],[.969,.698,.32],[1.008,.704,.27]];
  for(const [x,y,h] of rows)tree(W*x,H*y,h*H,woods);
}

function cabin(cx,cy,s,stacked){
  ctx.save();ctx.translate(I(cx),I(cy));ctx.scale(s,s);
  const post='#69432e',edge='#493235',snow='#e9eddb',ice='#9abac1';
  ovalGlow(8,3,68,9,'#49647e86');
  P([[-31,0],[32,-10],[68,-6],[76,0],[14,6],[-23,4]],'#708f9d79');
  /* Smoke is attached to the brick chimney, not the peak. */
  for(let i=0;i<7;i++){
    const dx=31-i*1.9-i*i*.26,dy=-65-i*3.1;
    ctx.globalAlpha=.35-i*.042;E(dx,dy,2.1+i*.7,1.3+i*.17,'#d0d5c6');
  }
  ctx.globalAlpha=1;
  R(27,-61,8,26,'#5d4141');R(28,-61,5,26,'#915747');
  for(let j=0;j<6;j++)R(28,-59+j*3,3+(j%2),1,'#b57652');
  R(26,-63,10,3,'#523d38');R(26,-64,10,2,snow);
  /* Fencing and a lit track flank the doorway at a common snow level. */
  for(const [x,y,step,count] of [[-30,-2,-10,stacked?2:5],[50,-8,10,3]]){
    for(let i=0;i<count;i++){
      const a=x+i*step,b=y+i*.9;
      L(a,b-7,a+step,b-6,post);L(a,b-8,a+step,b-7,ice);L(a,b-4,a+step,b-3,post);
      R(a-1,b-10,2,11,'#664d40');R(a-1,b-9,1,7,'#bd9461');R(a-2,b-11,4,2,snow);
      R(a-3,b,5,1,'#94acb3');
    }
  }
  /* Logs and corner locking timbers: warm front, cooler return wall. */
  P([[-28,-24],[2,-43],[28,-25],[28,0],[-28,0]],'#754230');
  P([[28,-25],[53,-31],[53,-6],[28,0]],'#533638');
  for(let k=0;k<8;k++){
    const y=-2-k*3;
    R(-27,y,55,1,k%2?'#9d6340':'#b26f43');R(-28,y-1,55,1,'#5c372c');
    L(28,y,52,y-6,'#735048');
    for(const x of [-29,25]){R(x,y-1,4,2,'#bd8050');R(x,y,3,1,'#986342')}
  }
  for(let i=0;i<6;i++)R(-23+4*i,-25-i*2.7,48-i*8,1,'#9b5836');
  /* Heavy snow cap, exposed rafters and broken icicles at the eaves. */
  P([[-35,-24],[1,-50],[33,-26],[33,-21],[2,-41],[-29,-19],[-35,-20]],edge);
  P([[1,-50],[26,-55],[59,-33],[59,-29],[33,-22],[33,-26]],'#6b5148');
  P([[0,-50],[26,-56],[59,-34],[57,-31],[33,-25]],ice);
  P([[0,-50],[26,-56],[59,-34],[47,-32],[39,-36],[33,-35],[26,-40],[17,-40],[9,-45]],'#dce8df');
  P([[0,-50],[26,-56],[34,-51],[24,-50],[23,-48],[14,-48],[11,-46]],snow);
  P([[-36,-24],[0,-51],[4,-50],[36,-26],[29,-24],[2,-45],[-28,-21]],snow);
  L(-35,-23,-29,-23,'#dbe6de',2);L(32,-25,59,-32,'#d6e0d9',2);
  L(-28,-20,1,-41,'#b47547',2);L(2,-41,30,-21,'#a5603f',2);
  for(let k=0;k<6;k++){
    const xx=32+k*5,yy=-24-k*1.3;
    R(xx,yy,1,2+(k%3),'#c5dcdb');R(xx+1,yy,1,1,'#e1e9dd');
  }
  function windowAt(x,y,w){
    R(x-2,y-2,w+4,14,'#483132');R(x-1,y-1,w+2,11,'#d58642');R(x,y,w,9,'#ffb04e');
    R(x,y,w,4,'#ffeaa0');R(x+1,y+5,w-2,3,'#ffd678');
    R(x+I(w/2),y,1,9,'#925832');R(x,y+4,w,1,'#935632');
    R(x-3,y+10,w+6,2,'#503930');R(x-3,y+9,w+6,1,'#d7e3d3');
    glow(x+w*.5,y+4,16,'#ffad4258','#ffad4200');
  }
  windowAt(-22,-18,10);windowAt(13,-18,8);windowAt(36,-21,8);
  R(-6,-22,13,22,'#4e3027');R(-4,-21,9,20,'#b86e39');R(-3,-19,7,9,'#ffe399');
  R(0,-19,1,9,'#be7d41');R(-3,-15,7,1,'#be7d41');R(-3,-9,6,6,'#895031');
  R(3,-7,1,1,'#ffdc77');
  R(-3,-34,8,8,edge);R(-2,-33,6,6,'#ffd575');R(1,-33,1,6,'#a46339');R(-2,-30,6,1,'#a46339');
  glow(0,-30,11,'#ffae4f47','#ffae4f00');
  for(let k=0;k<15;k++){
    const xx=-27+k*4,yy=-22-Math.max(0,16-Math.abs(k-7)*2.34);
    const c=['#ffdc72','#ec8960','#d3e2ac','#ffcb65'][k%4];
    R(xx,yy,1,2,post);R(xx,yy+1,1.7,1.8,c);glow(xx+.7,yy+2,3.8,c+'48',c+'00');
  }
  R(-9,-1,18,3,'#84634d');R(-11,1,22,2,'#896952');R(-11,1,21,1,'#dbe3d3');
  P([[-5,2],[5,2],[13,7],[-13,7]],'#fbc97855');
  ovalGlow(0,4,19,6,'#ffce7460');
  /* The pointer shares the fence posts' timber, fasteners, snow and light. */
  /* Fasten the sign to the end of the right-hand fence. In a low window a
     separate post in the foreground could otherwise interrupt the prints. */
  const mx=68,my=0;
  E(mx+2,my+1,9,1.7,'#6d8d96');R(mx-1,my-13,3,14,post);R(mx-1,my-12,1,11,'#ad7747');
  P([[mx-13,my-11],[mx-8,my-15],[mx+10,my-15],[mx+10,my-7],[mx-8,my-7]],'#583b2d');
  P([[mx-12,my-11],[mx-8,my-14],[mx+9,my-14],[mx+9,my-9],[mx-8,my-9]],'#ad7444');
  R(mx-6,my-15,16,2,ice);R(mx-5,my-16,9,2,snow);R(mx+5,my-15,4,1,snow);
  R(mx-5,my-12,6,1,'#efca84');R(mx+6,my-12,1,1,'#5b402e');R(mx-4,my,7,1,'#d1e2db');
  ctx.restore();
}

function traces(cx,cy,s,stacked,low){
  /* The paper and the tracks point at real projected locations. Drawing and
     hit testing use the same path; visitors can click any visible print. */
  const x0=cx,y0=cy+3.1*s;
  const x1=W*foot.x-Math.min(W*.066,H*.081),y1=H*foot.y-Math.max(7,H*.016);
  const w=Math.max(1,x1-x0),h=Math.max(1,y1-y0);
  const pos=t=>[x0+w*(t-.103*Math.sin(t*2*Math.PI)),y0+h*(t+.039*Math.sin(t*2*Math.PI))];
  const n=stacked?10:low?12:19;
  const path=[];
  for(let i=0;i<=42;i++){
    const [x,y]=pos(i/42);path.push((i?'L':'M')+(x-x0).toFixed(2)+' '+(y-y0).toFixed(2));
  }
  active.style.left=x0/W*100+'%';active.style.top=y0/H*100+'%';
  active.style.width=w/W*100+'%';active.style.height=h/H*100+'%';
  const svg=hit.parentElement;
  svg.setAttribute('viewBox','0 0 '+w+' '+h);hit.setAttribute('d',path.join(''));
  for(let i=0;i<n;i++){
    const t=(i+1)/n,[x,y]=pos(t);
    const u=(stacked?1.16:.91)+t*(stacked?1.23:low?1.44:2.40);
    const [px,py]=pos(t-.024),dx=x-px,dy=y-py,d=Math.hypot(dx,dy)||1;
    const jitter=(i%2?1:-1)*u*1.65;
    const X=x-dy/d*jitter,Y=y+dx/d*jitter;
    /* Paired, short rectangular pads, lighter front lip, darker footprint. */
    const a=1.33*u,b=.87*u;
    for(const offset of [-1,1]){
      const ax=X+(dy/d*1.1+dx/d*.14)*u*offset,ay=Y-dx/d*.84*u*offset;
      R(ax-a*.5,ay-b*.5,a,b+.8,'#627e8c');
      R(ax-a*.5,ay-b*.5,a,1,'#486473');
      R(ax-a*.5,ay+b*.5+.7,a+.3,1,'#dfe9df');
    }
  }
}

function logpile(x,y,s){
  ctx.save();ctx.translate(I(x),I(y));ctx.scale(s,s);
  E(1,1,18,3,'#829ea9');
  function log(a,b){
    P([[a,b],[a+14,b-4],[a+18,b-2],[a+18,b+1],[a+4,b+6],[a,b+4]],'#664a38');
    P([[a+1,b],[a+14,b-4],[a+17,b-3],[a+4,b+2]],'#ad8359');
    R(a,b+1,5,4,'#d0a674');R(a+1,b+2,2,2,'#8e6243');
  }
  log(-13,-3);log(-8,-4);log(-3,-5);log(-10,-8);log(-5,-9);log(-8,-13);
  P([[-10,-13],[5,-17],[13,-13],[-5,-9]],'#d9e3db');ctx.restore();
}

function bough(x,y,len,drop,decorated){
  /* Layered needles enter the picture from a tree outside the frame. */
  ctx.save();ctx.translate(I(x),I(y));
  const branch=(a,b,length,fall,u)=>{
    L(a,b,a-length,b+fall,'#483d32',I(Math.max(1,length*.032)));
    for(let j=19;j>=0;j--){
      const t=j/20,X=a-length*t,B=b+fall*t,v=(1-t*.58)*length*rnd(.117,.18);
      const needles=[[X+2,B+1],[X-v*.5,B+v*.11],[X-v*.94,B+v*.35],[X-v*.63,B+v*.28],
        [X-v*.89,B+v*.64],[X-v*.43,B+v*.48],[X-v*.59,B+v*.83],[X-v*.22,B+v*.55],
        [X-v*.28,B+v],[X+1,B+v*.58]];
      P(needles,j%2?'#133e39':'#1b4c42');
      L(X,B,X-v*.68,B+v*.55,u%2?'#5e8a70':'#46735e',Math.max(1,I(v/13)));
      L(X+1,B,X-v*.28,B+v*.66,'#346754');
      if(j%2===0){
        P([[X+1,B-2],[X-v*.42,B],[X-v*.73,B+v*.25],[X-v*.39,B+v*.21],
          [X-v*.49,B+v*.33],[X,B+v*.12]],'#9bbdb5');
        L(X,B-1,X-v*.42,B+v*.06,'#e3ebdb',Math.max(1,I(v/11)));
      }
    }
  };
  branch(0,0,len,drop,1);branch(-len*.02,drop*.29,len*.62,drop*.88,0);
  if(decorated){
    for(const [t,k] of [[.28,1],[.51,0],[.73,2]]){
      const X=-t*len,Y=t*drop+len*(k===1?.146:.08),u=Math.max(1.6,len/57);
      L(X,Y-u*3,X,Y,'#ab955c');R(X-u,Y-u,u*2,u,'#ecbf69');
      const c=['#dc6446','#f7c469','#f4bd6c'][k];
      E(X,Y+u*.85,u*1.6,u*1.65,c);R(X-u*.7,Y+.1,u*.71,u*.73,'#ffe1a3');
      glow(X,Y+u,u*4.8,c+'36',c+'00');
    }
  }
  ctx.restore();
}

function paint(){
  const b=land.getBoundingClientRect();
  if(!b.width||!b.height)return;
  const low=b.height<390,stacked=!low&&(b.width<544||b.height>b.width*1.12);
  W=Math.min(990,I(b.width*(stacked?.80:.69)));H=I(W*b.height/b.width);
  canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;rng=seed(248519);
  const note=stage.querySelector('.stage-note').getBoundingClientRect();
  const quietX=(note.right-b.left+12)/b.width,quietY=(note.bottom-b.top+8)/b.height;
  sky(stacked,low,quietX,quietY);ranges(stacked,low,quietX,quietY);
  const cx=W*(stacked?.189:low?.316:.297),cy=H*(stacked?.647:low?.608:.643);
  const s=Math.min(W*(stacked?.305:.202)/95,H*(low?.263:.217)/62);
  snowfield(stacked,low,cx,s);
  glow(cx,cy-10*s,45*s,'#f9b25031','#f9b25000');cabin(cx,cy,s,stacked);
  if(stacked)logpile(cx-18*s,cy+18*s,s*.70);
  else logpile(cx-56*s,cy+13*s,s*.90);
  traces(cx,cy,s,stacked,low);
  for(let i=0;i<(stacked?9:19);i++){
    const x=rnd(0,W),y=rnd(.694,.967)*H;
    if(Math.abs(x-W*foot.x)<W*.14||Math.abs(x-cx)<W*.095)continue;
    const h=rnd(2,5);
    L(x,y,x-1,y-h,'#587780');L(x+2,y,x+5,y-h*.85,'#597777');R(x-2,y,7,1,'#c7d7cd');
  }
  if(stacked){
    tree(-W*.042,H*.83,H*.245,near);tree(W*1.046,H*.828,H*.253,near);
  }else{
    tree(-W*.03,H*1.015,H*.56,near);tree(W*1.026,H*.961,H*.583,near);
    tree(W*.965,H*.849,H*.291,woods);
  }
  const span=Math.min(W*(stacked?.302:.225),H*.403);
  bough(W+span*.045,-span*.042,span,span*.28,true);
  /* A snow-lit hoarfrost edge makes the nearest plane read as foreground. */
  for(let i=0;i<W*.032;i++){
    const x=rnd(0,W),y=rnd(.962,.999)*H;
    R(x,y,rnd(2,7),1,'#98b7bf4a');
  }
}
function refresh(){
  cancelAnimationFrame(pending);pending=requestAnimationFrame(paint);
}
stage.addEventListener('postlocated',e=>{
  if(Math.abs(foot.x-e.detail.x)+Math.abs(foot.y-e.detail.y)<.00001)return;
  foot=e.detail;refresh();
});
if('ResizeObserver'in window)new ResizeObserver(refresh).observe(land);
else window.addEventListener('resize',refresh,{passive:true});
document.fonts?.ready.then(refresh);paint();
})();
