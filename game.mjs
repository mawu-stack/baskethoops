import { aim, basket, point, positions, rim, rivalShot, shotCount, startY } from './physics.mjs';
const get = id => document.getElementById(id);
const court = get('court');
const ctx = court.getContext('2d');
let round, scores, side, flight, drag, message, timer;
const x = () => positions[round] ?? positions.at(-1);
const inputAim = () => aim(+get('angle').value,+get('power').value);
const ready = () => side === 0 && !flight && round < shotCount;
const status = () => {
  get('player').textContent = scores[0];
  get('rival').textContent = scores[1];
  get('round').textContent = round < shotCount ? `Round ${round+1} / ${shotCount}` : 'Final score';
  get('status').textContent = message;
  for (const id of ['angle','power','shoot']) get(id).disabled = !ready();
};

function shot({vx,vy}) {
  const hit = basket(x(),vx,vy);
  flight = {vx,vy,hit,start:performance.now(),x:x(),credited:false};
  message = side ? 'Rival AI shoots' : 'Ball in flight';
  status();
}

function complete() {
  flight = null;
  if (!side) {
    side = 1;
    message += ' · Rival AI is aiming';
    timer = setTimeout(() => shot(rivalShot(x(),round)),530);
  } else {
    round++;
    side = 0;
    if (round === shotCount) {
      message = scores[0] === scores[1] ? 'Draw' : scores[0] > scores[1] ? 'You win!' : 'Rival AI wins';
    } else message += ' · Your shot';
  }
  status();
}

function reset() {
  clearTimeout(timer);
  round=0; scores=[0,0]; side=0; flight=null; drag=null; message='Your shot';
  status();
}

function circle(x,y,r,color) {
  ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
}

function drawCourt() {
  const sky=ctx.createLinearGradient(0,0,0,410);
  sky.addColorStop(0,'#211a3e'); sky.addColorStop(1,'#93484e');
  ctx.fillStyle=sky; ctx.fillRect(0,0,880,470);
  circle(132,105,33,'#ffc881');
  for(let i=0;i<24;i++){
    const h=28+(i*41)%100;
    ctx.fillStyle=i%2?'#3b2948':'#4b304d';
    ctx.fillRect(i*39,413-h,33,h);
  }
  ctx.fillStyle='#b36648'; ctx.fillRect(0,401,880,69);
  ctx.strokeStyle='#ffcf90'; ctx.lineWidth=2; ctx.strokeRect(6,407,868,54);
  ctx.beginPath(); ctx.ellipse(170,441,83,15,0,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#352439'; ctx.fillRect(775,124,10,278);
  ctx.fillStyle='#ecd8cd'; ctx.fillRect(756,115,15,63);
  ctx.fillStyle='#42324c'; ctx.fillRect(759,124,8,45);
  ctx.strokeStyle='#fff2d6'; ctx.beginPath();
  ctx.moveTo(rim.x-29,rim.y); ctx.lineTo(rim.x-17,rim.y+37); ctx.lineTo(rim.x+17,rim.y+37); ctx.lineTo(rim.x+29,rim.y);
  ctx.moveTo(rim.x-18,rim.y); ctx.lineTo(rim.x+8,rim.y+37);
  ctx.moveTo(rim.x+18,rim.y); ctx.lineTo(rim.x-8,rim.y+37); ctx.stroke();
  ctx.strokeStyle='#ff794d'; ctx.lineWidth=5; ctx.beginPath();
  ctx.moveTo(rim.x-29,rim.y); ctx.lineTo(rim.x+29,rim.y); ctx.stroke();
}

function drawBall({x,y}) {
  circle(x,y,12,side?'#9e9bf3':'#ffab51');
  ctx.strokeStyle='#352332'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(x-11,y); ctx.lineTo(x+11,y); ctx.moveTo(x,y-11); ctx.lineTo(x,y+11); ctx.stroke();
}
function dragAim() {
  return {vx:Math.min(810,Math.max(210,(x()-drag.x)*6)),vy:-Math.min(780,Math.max(250,(drag.y-startY)*7.5))};
}
function render(now) {
  drawCourt();
  if (flight) {
    const t = (now-flight.start)/1000;
    const p = point(flight.x,flight.vx,flight.vy,t);
    if (flight.hit !== null && t >= flight.hit && !flight.credited) {
      scores[side]++;
      flight.credited = true;
      status();
    }
    drawBall(p);
    if (p.y > 420 || p.x > 900 || t > 4) {
      message = flight.credited ? (side ? 'AI scored' : 'Basket!') : (side ? 'AI missed' : 'Missed shot');
      complete();
    }
  } else if (round < shotCount) {
    if (ready()) {
      const {vx,vy} = drag ? dragAim() : inputAim();
      for(let t=.13;t<1.65;t+=.105){
        const p=point(x(),vx,vy,t);
        circle(p.x,p.y,2.5,'#fff0b5');
      }
    }
    drawBall({x:x(),y:startY});
  }
  requestAnimationFrame(render);
}
function location(e) {
  const rect=court.getBoundingClientRect();
  return {x:(e.clientX-rect.left)*880/rect.width,y:(e.clientY-rect.top)*470/rect.height};
}
court.addEventListener('pointerdown',e=>{
  if (!ready() || drag) return;
  const p=location(e);
  if(Math.hypot(p.x-x(),p.y-startY)>46)return;
  drag={...p,id:e.pointerId};court.setPointerCapture(e.pointerId);
});
court.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)drag={...location(e),id:e.pointerId};});
court.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;});
court.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  drag={...location(e),id:e.pointerId};
  const moved=Math.hypot(drag.x-x(),drag.y-startY)>18;
  const vector=dragAim();
  drag=null;
  if(moved&&ready())shot(vector);
});
get('restart').onclick=reset;
get('shoot').onclick=()=>{if(ready()){drag=null;shot(inputAim());}};
reset();
requestAnimationFrame(render);
