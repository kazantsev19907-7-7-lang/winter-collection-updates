/* A small orthographic renderer for the invitation's roadside post.
   World axes: x across the door, y upwards, z from the rear towards the door.
   Only the camera and two hinges move. Each texture has one support plane;
   the curved roof and snow are extrusions, not overlapping CSS rectangles. */
(() => {
  'use strict';
  const stage=document.getElementById('stage');
  const canvas=document.getElementById('postbox'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const hit=document.getElementById('open'),cue=hit.querySelector('.hit-text');
  const anchor=document.getElementById('mailExit');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rad=Math.PI/180,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const R=40,D=78,Y=56,hingeZ=D+3.15;
  let width,height,dpr,baseX,baseY,leg,scale,pixel=1;
  let sinA,cosA,sinE,cosE,progress=0,hover=0,hoverGoal=0;
  let opening=false,opened=false,frame=0,last=0,start=0,duration=670;
  const side=new Image();
  side.addEventListener('load',()=>render());
  side.src='./mail-enamel.svg';

  function layout(){
    const area=canvas.getBoundingClientRect();
    if(!area.width||!area.height)return;
    width=area.width;height=area.height;
    const narrow=width<544, low=height<390,portrait=!low&&(narrow||height>width*1.12);
    dpr=Math.min(2.5,Math.max(1.5,window.devicePixelRatio||1));
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    const label=cue.getBoundingClientRect(),bw=label.width||Math.min(width*.58,220),bh=label.height||48;
    const margin=clamp(height*(low?.073:.06),17,52);
    const gap=clamp(height*.052,13,44);
    const center=portrait?.65:low?.68:.683;
    baseX=Math.round(Math.min(width*center,width-bw/2-17));
    baseY=Math.round(height-margin-bh-gap);
    const top=portrait?
      Math.max(height*.245,stage.querySelector('.stage-note').getBoundingClientRect().bottom-area.top+7):
      Math.max(12,height*(low?.064:.115));
    const space=Math.max(140,baseY-top);
    const maxW=Math.min(width*(portrait?.59:low?.35:.367),2*(width-baseX-19));
    leg=portrait?clamp(space*165/maxW-114,122,207):low?124:148;
    scale=Math.min(space/(leg+113),maxW/165);
    /* A tall portrait needs enough timber below the box. On very narrow views
       keep the roof high by extending the leg, not by stretching the texture. */
    if(portrait)leg=Math.max(leg,space/scale-113);
    pixel=1/scale;
    const hitWidth=Math.max(bw+14,scale*174);
    stage.style.setProperty('--model-x',baseX+'px');
    stage.style.setProperty('--cue-bottom',margin+'px');
    stage.style.setProperty('--box-top',Math.max(0,baseY-scale*(leg+116))+'px');
    stage.style.setProperty('--box-w',hitWidth+'px');
    stage.style.setProperty('--foot-x',baseX+'px');
    stage.style.setProperty('--foot-y',baseY+'px');
    stage.dispatchEvent(new CustomEvent('postlocated',{detail:{x:baseX/width,y:baseY/height}}));
    render();
  }

  /* Path helpers use world-space lengths in the projected image. */
  const point=(x,y,z)=>[x*cosA-z*sinA, -(y+leg)*cosE+(x*sinA+z*cosA)*sinE];
  const poly=(ps,fill,edge=0)=>{
    ctx.beginPath();for(let i=0;i<ps.length;i++)i?ctx.lineTo(...ps[i]):ctx.moveTo(...ps[i]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if(edge){ctx.strokeStyle=fill;ctx.lineWidth=edge;ctx.stroke()}
  };
  const face=(ps,c,edge=.32*pixel)=>poly(ps.map(p=>point(...p)),c,edge);
  const line=(ps,c,weight=1)=>{
    ctx.beginPath();for(let i=0;i<ps.length;i++)i?ctx.lineTo(...ps[i]):ctx.moveTo(...ps[i]);
    ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.stroke();
  };
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,c)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()};
  const glow=(x,y,w,h,c)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(-1,-1,2,2,g);ctx.restore();
  };
  const grad=(x,y,u,v,stops)=>{
    const g=ctx.createLinearGradient(x,y,u,v);
    for(const [p,c] of stops)g.addColorStop(p,c);return g;
  };
  function plane(fn,paint){
    const p=fn(0,0),u=fn(1,0),v=fn(0,1);
    ctx.save();
    ctx.transform(u[0]-p[0],u[1]-p[1],v[0]-p[0],v[1]-p[1],p[0],p[1]);
    paint();ctx.restore();
  }
  function block(x0,x1,y0,y1,z0,z1,a,b,c){
    face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],a);
    face([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],b);
    face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],c);
  }

  function ground(){
    glow(11,2,73,11,'#38506685');
    poly([[-13,-4],[25,-9],[49,-8],[82,-4],[93,0],[70,1],[57,4],[32,5],[9,9],[-8,4]],'#43657a66');
    poly([[-32,1],[-29,-3],[-17,-6],[-10,-7],[-2,-6],[13,-7],[30,-3],[27,1],[21,3],[4,6],[-17,6]],'#b8cdd0');
    oval(0,0,22,6,'#7899a4');
  }
  function foot(){
    poly([[-31,1],[-23,-1],[-23,-3],[-17,-4],[-14,-8],[-8,-7],[-6,-4],[-1,-3],[0,-1],[9,0],[12,-2],[18,-1],
      [19,1],[28,1],[27,4],[21,5],[26,7],[13,7],[13,9],[-7,8],[-10,6],[-18,6],[-18,4],[-29,3]],'#aec7ce');
    poly([[-27,0],[-21,-1],[-17,-5],[-13,-8],[-7,-6],[-6,-4],[-3,-4],[-1,-1],[7,1],[17,-1],[21,1],[10,2],[5,4],[-7,3],[-14,1]],'#e4eee2');
    rect(-35,3,7,1,'#c7dddc');rect(29,6,6,1,'#adcbcc');rect(-7,8,7,.9,'#94b1bb');
  }
  function wood(){
    ground();
    /* The far knee brace, timber and near brace have a fixed painter's order. */
    face([[9,-74,-5],[9,-57,-5],[9,-12,-50],[9,-12,-68]],'#63402c');
    face([[9,-74,-5],[9,-68,-5],[9,-12,-61],[9,-12,-68]],'#452e27');
    block(-10.5,10.5,-leg,-11,-10.5,10.5,'#a26a43','#724532','#bb8452');
    plane((u,v)=>point(u-10.5,-11-v,10.5),()=>{
      const h=leg-11;
      rect(0,0,21,h,grad(0,0,20,0,[[0,'#724630'],[.12,'#ba8250'],[.3,'#ac7248'],[.93,'#875838'],[1,'#bb8350']]));
      rect(1,0,1.3,h,'#e1a46280');rect(17,0,1.5,h,'#67422d99');
      for(let j=0;j<21;j++){
        const x=2+(j*13%16),y=8+((j*23)%(h-16)),len=Math.min(h-y,4+(j*5%23));
        rect(x,y,j%3===0?1.8:1,len,j%4?'#63402d6b':'#e5a56b73');
        if(j%3===0)rect(x+1.9,y+len-3,1,3,'#67392970');
      }
      rect(0,0,21,30,grad(0,0,0,30,[[0,'#422a25a8'],[1,'#422a2500']]));
      rect(0,h-24,21,24,grad(0,h-24,0,h,[[0,'#41536500'],[1,'#354658af']]));
      line([[7,h*.52],[5,h*.54],[6,h*.59],[9,h*.61],[11,h*.58],[11,h*.55],[7,h*.52]],'#673c2a',.9);
      rect(7,h*.555,2,4,'#71402a');
    });
    plane((u,v)=>point(10.5,-11-v,10.5-u),()=>{
      const h=leg-11;
      rect(0,0,21,h,grad(0,0,21,0,[[0,'#835234'],[.38,'#6f4532'],[.95,'#563c30'],[1,'#945e42']]));
      for(let j=0;j<17;j++){
        const y=4+((j*47)%(h-12));rect(1+j*7%19,y,1+(j%3===1),Math.min(21,h-y),j%4?'#3f2a2588':'#aa79504f');
      }
      rect(0,0,21,40,grad(0,0,0,40,[[0,'#392820d0'],[1,'#39282000']]));
      rect(0,h-22,21,22,grad(0,h-22,0,h,[[0,'#42556b00'],[1,'#45586aaa']]));
    });
    face([[-8,-66,10],[-8,-12,64],[-8,-12,47],[-8,-49,10]],'#79442e');
    face([[-8,-66,10],[8,-66,10],[8,-12,64],[-8,-12,64]],'#b67c4e');
    face([[8,-66,10],[8,-49,10],[8,-12,47],[8,-12,64]],'#74452e');
    line([point(-6,-64,12),point(-6,-13,63)],'#d39a61',1.8);
    line([point(4,-63,13),point(4,-13,63)],'#875131',1.2);
    line([point(1,-54,22),point(1,-38,38)],'#855035',1.1);
    block(-24,24,-12,-4,-70,70,'#9b5b39','#74422e','#c58d5b');
    plane((u,v)=>point(24,-4-v,70-u),()=>{
      rect(0,0,140,1.2,'#432c24');rect(0,1.4,140,1,'#ad6d43');rect(0,6.6,140,1.4,'#523226');
      for(const x of [6,43,86,125]){
        rect(x,2,4,4,'#523327');rect(x,2,3,3,'#b9935d');rect(x,2,2,1,'#f1bc79');
      }
    });
    block(-36,36,-4,0,-77,77,'#57342a','#542e28','#603831');
    plane((u,v)=>point(10.65,-11-v,10.5-u),()=>{
      for(const y of [26,44]){
        rect(7,y,5,5,'#422c24');rect(7,y,4,4,'#9e7a54');rect(7,y,3,1,'#e3b979');
      }
    });
    foot();
  }

  /* A tied spruce sprig on the beam. Painted as actual short, overlapping
     boughs with a few packed-snow pixels, not a floating UI ornament. */
  function sprig(){
    const [x,y]=point(4,-12,39);
    ctx.save();ctx.translate(x,y);ctx.rotate(-.07);
    for(const [dx,dy,k] of [[-19,13,0],[27,12,1],[-30,4,2],[32,1,3],[-9,19,4],[14,20,5]]){
      const size=Math.hypot(dx,dy);
      ctx.save();ctx.rotate(Math.atan2(dy,dx));
      line([[0,0],[size,0]],'#473326',1.7);
      for(let j=0;j<7;j++){
        const t=(j+.2)/7,u=t*size,v=(1-t*.62)*(4+j%3);
        poly([[u-1,0],[u+v*.93,-v],[u+v*.76,-1],[u+v*1.9,0],[u+v*.95,1],[u+v*.78,v],[u,1]],j%3===0?'#174237':'#1f5343');
        line([[u,0],[u+v*1.25,-v*.68]],(j+k)%3?'#3a7153':'#638361',1.1);
      }
      ctx.restore();
    }
    for(const [u,v] of [[-21,3],[21,3],[-11,10],[8,11],[14,8],[-10,0]]){
      rect(u-1,v-1,4,4,'#862f29');rect(u-1,v-1,3,3,'#e55938');rect(u-1,v-1,1.5,1.5,'#ffb765');
    }
    poly([[-12,-5],[-8,-5],[-2,-1],[3,-1],[8,-6],[12,-5],[10,3],[5,5],[1,2],[-7,5],[-11,3]],'#b84230');
    line([[-10,-4],[-3,-1],[3,-1],[10,-5]],'#ef7d45',1.4);
    poly([[-4,1],[-6,13],[-3,11],[-1,14],[1,1],[6,14],[7,11],[10,12],[4,1]],'#c24c30');
    rect(-2,-2,6,6,'#c9934b');rect(-2,-2,5,4,'#f6c575');
    ctx.restore();
  }

  const arc=[];
  for(let i=0;i<=16;i++)arc.push((-90+i*180/16)*rad);
  const rim=(angle,r=R)=>[Math.sin(angle)*r,Y+Math.cos(angle)*r];
  function shell(){
    /* A single uninterrupted red underpainting below the arch facets closes
       anti-aliasing hairlines at oblique camera elevations. */
    const outline=[[-R,0],...arc.map(a=>rim(a)),[R,0]];
    face(outline.map(([x,y])=>[x,y,-D]),'#7b352e');
    face([[R,0,-D],[R,0,D],[R,Y,D],[R,Y,-D]],'#a74334',.55*pixel);
    plane((u,v)=>point(R,Y-v,D-u),()=>{
      if(side.complete&&side.naturalWidth)ctx.drawImage(side,0,0,2*D,Y);
      else {
        rect(0,0,2*D,Y,'#ad4939');rect(15,21,90,23,'#f2c583');
        ctx.font='18px Snowpost,monospace';ctx.fillStyle='#563c2b';ctx.fillText('ПОЧТА',27,39);
      }
    });
    /* Snow wraps around the shell with one physical overhang, away from
       the lid. All adjacent strips share the same 3D vertices. */
    const bands=arc.map((a,i)=>{
      const [x,y]=rim(a,R+3.9);
      return [x,y+(i===0||i===16?-2.4:Math.cos(a)*2.1)];
    });
    const colours=['#7b9da7','#8faeb8','#9ab7bf','#abc5c8','#bfd4d2','#dae4d8','#e7eddf','#f3f2df',
                   '#fcf2d8','#f0efdc','#def0e7','#d7e7e2','#bdd5d8','#a7c3ca','#96b6c1','#87a9b5'];
    for(let i=0;i<16;i++){
      const [x,y]=bands[i],[u,v]=bands[i+1];
      face([[x,y,D],[x,y,-D-1.6],[u,v,-D-1.6],[u,v,D]],colours[i],.67*pixel);
      if(i<7||i===15)continue;
      for(let j=0;j<4;j++){
        const z=71-(j*41+((i*37+j*11)%26)),len=4+(j*6+i)%13;
        const t=.20+((j*.26)% .53);
        const X=x+(u-x)*t,B=y+(v-y)*t;
        line([point(X,B,z),point(X,B,z-len)],(i+j)%3?'#fff5d650':'#7da7b249',1.7);
      }
    }
    const arch=[...bands,...arc.map(a=>rim(a,R)).reverse()];
    face(arch.map(([x,y])=>[x,y,D+.08]),'#d5e6db',.26*pixel);
    line(bands.slice(2,14).map(([x,y])=>point(x,y,D+.09)),'#fff2d6',1.25);
    plane((u,v)=>point(R+3.9,Y-v,D-u),()=>{
      const edge=[[0,2],[0,5],[8,5],[8,7],[16,7],[16,4],[27,4],[27,6],[33,6],[33,7],[38,7],[38,5],
        [50,5],[50,3],[58,3],[58,6],[65,6],[65,9],[69,9],[69,5],[78,5],[78,6],[85,6],[85,4],
        [92,4],[92,7],[108,7],[108,5],[115,5],[115,4],[131,4],[131,7],[137,7],[137,5],
        [142,5],[142,3],[151,3],[151,6],[157.5,6],[157.5,2]];
      poly(edge,'#aecbd1',.36);line(edge.slice(1,-1),'#79a3ae',1.5);
      line([[0,2.4],[157.5,2.4]],'#e1eee0',1.3);
    });
    /* A small, warm chain of lights, attached directly to the side. */
    plane((u,v)=>point(R+.4,Y-v,D-u),()=>{
      const cable=u=>5.3+10*Math.abs(Math.sin(Math.PI*(u-6)/71));
      const cord=[];for(let u=6;u<150;u+=2)cord.push([u,cable(u)]);
      line(cord,'#61392b',1.55);
      for(const [i,x] of [15,29,44,58,71,87,101,115,130,143].entries()){
        const y=cable(x),c=['#ffd46c','#fedca0','#a4dbaf','#ffd46c','#ff955f'][i%5];
        glow(x,y+3.5,9,7,'#ffc46065');rect(x-1,y-.2,2,2.2,'#5b402e');
        rect(x-1.6,y+1.7,3.8,3.4,c);rect(x-.9,y+2,1.6,2,'#fff6c1');
      }
    });
    /* Cup-shaped mouth: visibly hollow when the door rotates down. */
    face(outline.map(([x,y])=>[x,y,D+.2]),'#60322a');
    const lip=[[-R+2,1.4],...arc.map(a=>rim(a,R-2)),[R-2,1.4]];
    face(lip.map(([x,y])=>[x,y,D+.24]),'#cb6843');
    const hole=[[-R+4,3.4],...arc.map(a=>rim(a,R-4)),[R-4,3.4]];
    face(hole.map(([x,y])=>[x,y,D+.29]),'#2b2223');
    face([[-35,3.7,D+.31],[35,3.7,D+.31],[35,12,D+.31],[-24,22,D+.31],[-35,18,D+.31]],'#51362f');
    line([point(-34,4,D+.33),point(34,4,D+.33)],'#996048',1.4);
  }

  function flag(f){
    const angle=76*rad*f,sn=Math.sin(angle),cs=Math.cos(angle);
    const pivotY=23,pivotZ=-39;
    const q=(u,v)=>point(R+5,pivotY+v*cs-u*sn,pivotZ+u*cs+v*sn);
    plane(q,()=>{
      rect(-3,-4,7,90,'#6c2c26');rect(-3,-3,5.6,88,'#df553b');rect(.8,-3,1.4,88,'#ff9361');
      poly([[2,84],[-29,84],[-29,78],[-26,73],[-29,69],[-29,62],[2,62]],'#832d29');
      poly([[2,85],[-28,85],[-28,81],[-25,74],[-28,68],[-28,64],[2,64]],'#e34d36');
      rect(-28,83,30,1.8,'#ff9b60');rect(-6,66,2,16,'#bd3d2c');
      rect(-28,85,28,2.3,'#e8ebd9');rect(-24,87,9,1.7,'#fff3dc');
      rect(-9,84,5,1.5,'#c2d9cf');
    });
    plane((u,v)=>point(R+5.25,pivotY-v,pivotZ-u),()=>{
      oval(0,0,8.5,8.5,'#6c3328');oval(0,-.8,7,7,'#bc804a');oval(-.3,-1,5,5,'#e5b573');
      rect(-2,-2.5,4,4,'#6e4630');rect(-2,-2.5,3,1,'#fff1c4');
    });
  }

  function envelope(t){
    const emerged=smooth((t-.665)/.335);
    const z=D+.52+emerged*24,cy=27+emerged*12;
    const center=point(0,cy,z);
    const wide=54*scale*cosA;
    anchor.style.left=(baseX+center[0]*scale-wide/2)+'px';
    const high=32*scale*cosE;
    anchor.style.top=(baseY+center[1]*scale-high/2)+'px';
    anchor.style.width=wide+'px';anchor.style.height=high+'px';
    if(t<.025||stage.dataset.state!=='opening')return;
    plane((u,v)=>point(u-27,cy+16-v,z),()=>{
      rect(0,0,54,33,'#8a613b');rect(0,0,54,31,'#eacc93');
      poly([[0,31],[25,10],[54,31]],'#f5dfa8');
      poly([[0,1],[54,1],[27,21]],'#b99665');
      poly([[0,0],[54,0],[27,19]],'#fff0c4');
      oval(27,16.3,3.65,3.65,'#743423');oval(27,15.9,3.5,3.45,'#b8553d');
      for(const [x,y] of [[0,2.1],[1.8,1.1],[-1.8,1.1]])line([[27-x,16-y],[27+x,16+y]],'#ffcb80',.56);
    });
  }

  function door(t){
    const angle=rad*(102*smooth(t/.79)+2.4*Math.sin(clamp((t-.79)/.21)*Math.PI));
    const sa=Math.sin(angle),ca=Math.cos(angle);
    const doorPoint=(x,y,h)=>point(x,y*ca-h*sa,hingeZ+y*sa+h*ca);
    const pts=[[-R,0],...arc.map(a=>rim(a)),[R,0]];
    const surface=h=>pts.map(([x,y])=>doorPoint(x,y,h));
    const frontVisible=ca*cosA*cosE-sa*sinE>=0;
    poly(surface(frontVisible?-1.5:1.5),'#75372b',.42*pixel);
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length];
      poly([doorPoint(...a,-1.5),doorPoint(...a,1.5),doorPoint(...b,1.5),doorPoint(...b,-1.5)],
        i%3===1?'#8a402f':'#9a4933',.41*pixel);
    }
    if(frontVisible){
      const edge=surface(1.5);
      poly(edge,'#763428',.8*pixel);
      const inner=[[-R+1.6,1.7],...arc.map(a=>rim(a,R-1.6)),[R-1.6,1.7]];
      const p=doorPoint(-R,92,1.5),q=doorPoint(R,-1,1.5);
      poly(inner.map(([x,y])=>doorPoint(x,y,1.5)),
           grad(...p,...q,[[0,'#f28852'],[.38,'#d45439'],[.85,'#b0402e'],[1,'#923828']]));
      line(edge.slice(1,16),'#e49a5d',1.2);
      plane((u,v)=>doorPoint(u-40,96-v,1.5),()=>{
        /* Handle, pressed envelope, burrs, two riveted hinges. */
        rect(29,14,23,10,'#823523');rect(29,13,23,7,'#603426');rect(29,12,23,3,'#db9255');
        rect(30,12,21,1.7,'#fdd38c');rect(32,16,17,1.5,'#9b6337');
        line([[7,83],[7,44],[10,38],[15,33],[20,31],[60,31],[65,33],[70,38],[73,44],[73,83],[7,83]],'#883e2c',2.4);
        line([[7,82],[7,44],[10,38],[15,33],[20,31],[60,31],[65,33],[70,38],[73,44],[73,82],[7,82]],'#ed9663',1.4);
        rect(20,44,40,26,'#903a28');rect(20,43,40,25,'#f4c579');
        poly([[22,45],[58,45],[40,58]],'#ffe0a2');
        line([[20,44],[40,59],[60,44]],'#9a5030',1.7);
        line([[21,67],[33,55]],'#b26a39',1.6);line([[59,67],[47,55]],'#b26a39',1.6);
        rect(37,54,6,6,'#a43d2e');rect(38,54,4,5,'#c94d2b');
        rect(12,75,3,3,'#ffd088');rect(65,75,3,3,'#ffd088');
        for(const x of [13,56]){
          rect(x,85,11,11,'#693526');rect(x,85,10,9,'#b3713f');rect(x,85,10,2,'#e8b26a');rect(x+4,88,2,2,'#79472c');
        }
        rect(12,43,2,5,'#e88d56');rect(14,39,2,2,'#f89660');rect(65,64,3,1,'#f2814c');
        rect(20,26,6,1,'#ee9860');rect(56,24,3,1,'#e98558');
      });
    }else{
      poly(surface(-1.5),'#6b352d',.54*pixel);
      const inside=[[-R+3,4],...arc.map(a=>rim(a,R-3)),[R-3,4]];
      poly(inside.map(([x,y])=>doorPoint(x,y,-1.5)),'#bc583c');
      plane((u,v)=>doorPoint(u-40,96-v,-1.5),()=>{
        rect(12,36,56,48,'#964631');rect(14,38,52,43,'#a44f35');
        rect(19,40,1.5,37,'#bc6d47');rect(59,40,1.5,37,'#bc6d47');
        rect(29,13,23,9,'#7f422f');rect(31,15,19,5,'#c48654');
      });
    }
    for(const x of [-21.5,21.5]){
      block(x-6,x+6,-2.7,2.7,hingeZ-2.8,hingeZ+3.7,'#865131','#6c402d','#e4ae68');
      line([point(x-5,.6,hingeZ+3.85),point(x+5,.6,hingeZ+3.85)],'#e4a866',1.8);
    }
  }

  function render(){
    if(!width)return;
    const t=progress,turn=smooth(t/.76);
    const yaw=rad*(39-4*hover-9*turn),elev=rad*(9.5+1.8*hover+5.2*turn);
    sinA=Math.sin(yaw);cosA=Math.cos(yaw);sinE=Math.sin(elev);cosE=Math.cos(elev);
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*baseX,dpr*baseY);
    ctx.lineJoin='round';ctx.lineCap='butt';ctx.imageSmoothingEnabled=true;
    wood();sprig();shell();flag(smooth((t-.14)/.84));
    if(t<.76){envelope(t);door(t)}else{door(t);envelope(t)}
  }
  function tick(now){
    frame=0;
    if(opening){
      progress=clamp((now-start)/duration);
      hover=hoverGoal*(1-smooth(progress/.4));
      if(progress>=1){opening=false;opened=true}
    }else if(!opened){
      const step=Math.min(1,Math.max(1,now-(last||now-16))/85);
      hover+=(hoverGoal-hover)*step;
      if(Math.abs(hover-hoverGoal)<.005)hover=hoverGoal;
    }
    last=now;render();
    if(opening||(!opened&&hover!==hoverGoal))frame=requestAnimationFrame(tick);
  }
  function wantHover(next){
    if(opening||opened||reduced.matches)return;
    hoverGoal=next;last=0;
    if(!frame)frame=requestAnimationFrame(tick);
  }
  hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')wantHover(1)});
  hit.addEventListener('pointerleave',()=>wantHover(0));
  hit.addEventListener('focus',()=>{if(hit.matches(':focus-visible'))wantHover(1)});
  hit.addEventListener('blur',()=>wantHover(0));
  window.winterBox={
    open(ms){
      cancelAnimationFrame(frame);start=performance.now();duration=ms;opening=true;opened=false;
      hoverGoal=hover;frame=requestAnimationFrame(tick);
    },
    release(){
      /* The moving paper takes over exactly once, at the box mouth. */
      cancelAnimationFrame(frame);frame=0;opened=true;opening=false;progress=1;hover=0;render();
    },
    reset(){
      cancelAnimationFrame(frame);frame=0;
      progress=hover=hoverGoal=0;opened=opening=false;layout();
    }
  };
  if('ResizeObserver'in window)new ResizeObserver(layout).observe(canvas);
  else window.addEventListener('resize',layout,{passive:true});
  document.fonts?.ready.then(layout);
  layout();
})();
