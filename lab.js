// Illustrative browser simulations. All sensor and drive values are calculated locally.
function launchLab(root,which) {
  const solar = which==='solar';
  const prompt = solar ?
    tr('Drag the sun or adjust the slider to aim the panel.','Déplacez le soleil ou utilisez le curseur pour orienter le panneau.') :
    tr('Draw a track with your finger or mouse, then press Start. You can also use the sample track.','Tracez une piste au doigt ou à la souris, puis appuyez sur Départ. Vous pouvez aussi utiliser le circuit proposé.');
  root.innerHTML = `<div class="lab">
    <p>${prompt}</p>
    <canvas width="640" height="320" aria-label="${prompt}"></canvas>
    <div class="meter"></div>
    <div class="labControls">${solar ?
    '<label>'+tr('Sun position','Position du soleil')+' <input type="range" min="-70" max="70" value="-46"></label>' :
    '<button id="drive"></button><button id="sample">'+tr('Sample track','Piste exemple')+'</button>'}
    <button id="resetLab">${tr('Reset','Réinitialiser')}</button></div>
    <small>${tr('Arduino demo · Simulated readings','Démo Arduino · Mesures simulées')}</small>
  </div>`;
  const canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
  const meter=root.querySelector('.meter');
  const reset=root.querySelector('#resetLab');
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const rad=Math.PI/180;
  let raf, previous, drag;
  function animate(time) {
    const dt=previous ? Math.min(.05,(time-previous)/1000) : 0;
    previous=time;
    raf=null;
    if (frame(dt)) raf=requestAnimationFrame(animate);
  }
  function refresh(){ if (!raf) {previous=0;raf=requestAnimationFrame(animate);} }
  function point(event) {
    const box=canvas.getBoundingClientRect();
    return [clamp((event.clientX-box.left)*640/box.width,18,622),
            clamp((event.clientY-box.top)*320/box.height,18,302)];
  }
  canvas.onpointerdown=e=>{
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag=e.pointerId;
    draw(point(e),true);
  };
  canvas.onpointermove=e=>{if (drag===e.pointerId) draw(point(e),false);};
  canvas.onlostpointercapture=()=>{drag=null;};

  let frame,draw;
  if (solar) {
    const slider=root.querySelector('input');
    let angle=0;
    slider.oninput=refresh;
    draw=([x])=>{slider.value=Math.round(Math.asin(clamp((x-320)/168,-1,1))/rad);refresh();};
    reset.onclick=()=>{slider.value=-46;angle=0;refresh();};
    frame=dt=>{
      const target=Number(slider.value);
      const step=dt*65;
      angle = reduced.matches ? target : angle+clamp(target-angle,-step,step);
      const delta=(target-angle)*rad;
      const sx=320+168*Math.sin(target*rad), sy=206-168*Math.cos(target*rad);
      const sky=ctx.createLinearGradient(0,0,0,275);
      sky.addColorStop(0,'#273488');sky.addColorStop(.63,'#b65899');sky.addColorStop(1,'#ffad61');
      rect(0,0,640,320,sky);
      for(let x=0;x<640;x+=8) rect(x,251+Math.round(2*Math.sin(x*.016)+Math.sin(x*.05))*6,8,90,'#342655');
      rect(0,275,640,45,'#131f45');
      rect(0,278,640,4,'#66ecc1');
      for(let x=0;x<640;x+=32) rect(x,291,18,3,'#314475');
      ctx.save();ctx.translate(sx,sy);
      for(let i=0;i<8;i++){rect(-2,26,5,9,'#fff194');ctx.rotate(Math.PI/4);}
      rect(-15,-19,30,38,'#ffd64a');rect(-19,-15,38,30,'#ffd64a');rect(-15,-14,30,27,'#fff49a');
      ctx.restore();
      ctx.strokeStyle='#ffef9b';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(320,206);ctx.stroke();ctx.setLineDash([]);
      rect(311,206,18,87,'#899cb0');rect(282,286,76,10,'#d6edff');
      ctx.save();ctx.translate(320,206);ctx.rotate(angle*rad);
      rect(-73,-24,146,42,'#0c173d');rect(-71,-25,142,38,'#cceaff');
      for(let i=0;i<7;i++)for(let j=0;j<2;j++)rect(-69+i*20,-23+j*18,18,16,'#2354a8');
      rect(-11,-30,8,5,'#80ff84');rect(3,-30,8,5,'#80ff84');
      ctx.restore();
      const light=offset=>Math.round(100*Math.max(0,Math.cos(delta+offset)));
      meter.textContent=tr('Light L/R','Lumière G/D')+' '+light(.32)+' / '+light(-.32)+'%   ·   '+tr('Panel','Panneau')+' '+Math.round(angle)+'°   ·   '+tr('Motor','Moteur')+' '+(Math.abs(delta)<.001?tr('idle','arrêt'):delta>0?'→':'←');
      return angle!==target;
    };
  } else {
    const drive=root.querySelector('#drive');
    let path=[],dist=[],progress=0,heading=0,running=false;
    const length=()=>dist[dist.length-1]||0;
    function append(p){
      const last=path[path.length-1];
      const d=last?Math.hypot(p[0]-last[0],p[1]-last[1]):0;
      if(last && d<3)return;
      dist.push(length()+d);path.push(p);
    }
    function sample(){
      path=[];dist=[];
      for(let x=36;x<=604;x+=4)append([x,160+91*Math.sin((x-36)/568*2*Math.PI)]);
      restart();
    }
    function restart(){
      progress=0; running=false; refresh();
    }
    draw=(p,first)=>{
      if(first){path=[];dist=[];restart();}
      append(p);refresh();
    };
    // Interpolate by distance so driving speed is independent of drawing speed.
    function at(d){
      if(d<=0)return path[0];
      if(d>=length())return path[path.length-1];
      let low=0,high=path.length-1;
      while(high-low>1){const mid=(low+high)>>1;if(dist[mid]<d)low=mid;else high=mid;}
      const t=(d-dist[low])/(dist[high]-dist[low]);
      return path[low].map((v,i)=>v+t*(path[high][i]-v));
    }
    drive.onclick=()=>{
      if(progress>=length())progress=0;
      running=!running;refresh();
    };
    reset.onclick=restart;
    root.querySelector('#sample').onclick=sample;
    frame=dt=>{
      const total=length();
      if(running)progress=Math.min(total,progress+dt*100);
      if(progress>=total)running=false;
      drive.disabled=total<25;
      drive.textContent=running?'Pause':progress>=total && total?tr('Replay','Rejouer'):progress?tr('Resume','Reprendre'):tr('Start','Départ');
      rect(0,0,640,320,'#e2e3c8');
      for(let i=0;i<640;i+=20)for(let j=0;j<320;j+=20)rect(i,j,2,2,'#b1b99e');
      ctx.beginPath();for(const [x,y] of path)ctx.lineTo(x,y);
      ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=10;ctx.strokeStyle='#151932';ctx.stroke();
      const finish=at(total);
      rect(finish[0]-6,finish[1]-6,12,12,'#bc2751');
      const [x,y]=at(progress),before=at(progress-9),after=at(progress+9);
      heading=Math.atan2(after[1]-before[1],after[0]-before[0]);
      const ahead=at(progress+23);
      const error=(ahead[1]-y)*Math.cos(heading)-(ahead[0]-x)*Math.sin(heading);
      const turn=clamp(Math.round(error*5),-35,35);
      ctx.save();ctx.translate(x,y);ctx.rotate(heading);
      for(const a of [-15,6])for(const b of [-14,8])rect(a,b,10,6,'#0a0a1a');
      rect(-16,-10,32,20,'#11213b');rect(-14,-8,28,16,'#eb5026');
      rect(-7,-7,12,14,'#ffca47');rect(5,-6,5,12,'#132145');
      rect(15,-9,4,5,'#29ffd3');rect(15,4,4,5,'#29ffd3');ctx.restore();
      const motor=dir=>running?65+dir*turn:0;
      meter.textContent=drive.disabled?tr('Draw a longer track','Tracez une piste plus longue'):
        tr('Line','Ligne')+' '+(turn>2?'→':turn< -2?'←':'↑')+'   ·   '+tr('Motors L/R','Moteurs G/D')+' '+motor(1)+' / '+motor(-1)+'%   ·   '+Math.round(progress/total*100)+'%';
      return running;
    };
    sample();
  }
  refresh();
  return ()=>cancelAnimationFrame(raf);
}