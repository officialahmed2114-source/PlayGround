const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const examples=[
 {name:'Ice cube',icon:'🧊',state:'solid',note:'I keep my own shape!',fact:'An ice cube is solid water. It keeps its shape until it melts.'},
 {name:'Rock',icon:'🪨',state:'solid',note:'I’m hard and sturdy!',fact:'A rock is a solid. It has its own shape and takes up space.'},
 {name:'Book',icon:'📕',state:'solid',note:'I stay just as I am!',fact:'A book is a solid. You can hold it, and it keeps its shape.'},
 {name:'Spoon',icon:'🥄',state:'solid',note:'I don’t pour or float away!',fact:'A spoon is a solid. Its shape stays the same wherever you put it.'},
 {name:'Coin',icon:'🪙',state:'solid',note:'I’m small, round, and keep my shape!',fact:'A coin is a solid made from metal.'},
 {name:'Wood block',icon:'🪵',state:'solid',note:'Stack me up — I stay put!',fact:'A wood block is a solid. It keeps its shape and volume.'},
 {name:'Water',icon:'💧',state:'liquid',note:'I flow and fit my cup!',fact:'Water is a liquid. It flows and takes the shape of its container.'},
 {name:'Milk',icon:'🥛',state:'liquid',note:'Pour me into a glass!',fact:'Milk is a liquid. It flows and takes the shape of its container.'},
 {name:'Orange juice',icon:'🧃',state:'liquid',note:'I splash and pour!',fact:'Orange juice is a liquid. It can be poured and it flows.'},
 {name:'Cooking oil',icon:'🫗',state:'liquid',note:'I slowly slide and flow!',fact:'Cooking oil is a liquid. It flows and takes the shape of its bottle.'},
 {name:'Honey',icon:'🍯',state:'liquid',note:'I’m sticky, but I still flow!',fact:'Honey is a thick liquid. It flows slowly and takes the shape of its jar.'},
 {name:'Liquid soap',icon:'🧼',state:'liquid',note:'Squeeze me out — I can flow!',fact:'Liquid soap is a liquid. It can be poured and takes the shape of its container.'},
 {name:'Water vapor',icon:'☁️',state:'gas',note:'I’m water spread out in the air!',fact:'Water vapor is water in its gas state. It spreads through the air and is invisible.'},
 {name:'Helium',icon:'🎈',state:'gas',note:'I help balloons float!',fact:'Helium is a gas. It spreads out and fills the inside of a balloon.'},
 {name:'Oxygen',icon:'🫧',state:'gas',note:'You breathe me in!',fact:'Oxygen is a gas in the air. It spreads out all around us.'},
 {name:'Carbon dioxide',icon:'🌬️',state:'gas',note:'Plants use me to grow!',fact:'Carbon dioxide is a gas. It spreads through the air around us.'},
 {name:'Air',icon:'💨',state:'gas',note:'You can feel me, even if I’m hard to see!',fact:'Air is a mixture of gases. It fills the space all around you.'},
 {name:'Nitrogen',icon:'🎐',state:'gas',note:'I make up most of the air!',fact:'Nitrogen is a gas. It is the most common gas in the air around us.'}
];
const zones=[{name:'Solid Summit',sub:'The sturdy stuff',icon:'🪨',sky:['#c9e8e6','#e9f0da']},{name:'Liquid Lagoon',sub:'The flowing world',icon:'💧',sky:['#a9dce4','#d4f1dc']},{name:'Gas Galaxy',sub:'The floaty frontier',icon:'☁️',sky:['#c8c7eb','#f4d8ed']}];
const world={spacing:275,start:240};
let W=900,H=400,dpr=1,lastTime=0,camera=0,apples=0,solved=0,quizIndex=-1,quizBusy=false,muted=false,audioCtx=null,toast='',toastUntil=0,lockUntil=0;
const player={x:75,y:0,vy:0,dir:1,grounded:true,walk:0,jumpTime:0};
const keys={left:false,right:false};
const appleSpots=[];
for(let i=0;i<30;i++) appleSpots.push({x:150+i*164,y:i%3===0?-105:i%3===1?-75:-92,got:false,phase:i*.8});
function stationX(i){return world.start+i*world.spacing}
function groundY(){return H-56}
function resize(){const r=canvas.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);player.y=player.y||groundY()-34}
new ResizeObserver(resize).observe(canvas);
function roundedRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function cloud(x,y,s=1,color='rgba(255,255,255,.76)'){ellipse(x,y,27*s,12*s,color);ellipse(x-17*s,y+4*s,16*s,9*s,color);ellipse(x+16*s,y+5*s,17*s,9*s,color);ellipse(x-5*s,y-7*s,16*s,13*s,color)}
function zoneFor(i){return i<6?0:i<12?1:2}
function currentZone(){const idx=quizIndex>=0?quizIndex:Math.min(17,Math.max(0,Math.floor((player.x-world.start+world.spacing*.5)/world.spacing)));return zoneFor(idx)}
function drawBackground(z){const palette=zones[z].sky;let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,palette[0]);grad.addColorStop(1,palette[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // soft sun and drifting clouds
 if(z===0){ellipse(W*.82,72,34,34,'#ffe6a4');ellipse(W*.82,72,45,45,'#ffe6a433')}else if(z===1){ellipse(W*.84,64,30,30,'#fff0ad');}
 const drift=(performance.now()*.008)% (W+180);cloud(((W*.18-drift+W+80)%(W+150))-30,72,1.05);cloud(((W*.72-drift*.58+W+80)%(W+150))-30,125,.8,'rgba(255,255,255,.63)');
 if(z===2){for(let i=0;i<27;i++){let sx=(i*137-camera*.09)%(W+20);if(sx<0)sx+=W+20;const sy=31+(i*59%180);ellipse(sx,sy,(i%3===0?2:1.2),(i%3===0?2:1.2),'#fff9d6aa')}}
 // far landscape
 const farColor=z===0?'#a6cbb4':z===1?'#8dc9c7':'#ada8d3';ctx.fillStyle=farColor;ctx.beginPath();ctx.moveTo(0,H-100);for(let x=-50;x<=W+60;x+=45){const wx=x+camera*.18;const y=H-100-Math.sin(wx*.008)*24-Math.sin(wx*.018)*14;ctx.lineTo(x,y)}ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
 if(z===0){for(let j=0;j<8;j++){const sx=((j*180-camera*.28)%(W+100)+W+100)%(W+100)-50;drawPine(sx,H-121+(j%2)*8,.62+(j%3)*.13)}}
 if(z===1){ctx.fillStyle='#74c3bc';ctx.beginPath();ctx.moveTo(0,H-92);for(let x=0;x<=W+15;x+=24)ctx.lineTo(x,H-86+Math.sin((x+camera*.3)*.035)*6);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();for(let j=0;j<12;j++){const sx=((j*103-camera*.45)%(W+90)+W+90)%(W+90)-20;ellipse(sx,H-103+(j%3)*9,16,2,'#ddf4d466')}}
 if(z===2){for(let j=0;j<7;j++){const sx=((j*190-camera*.24)%(W+150)+W+150)%(W+150)-60;cloud(sx,H-130+(j%3)*20,.8,'#e8e1f5')}}
}
function drawPine(x,y,s){ctx.fillStyle='#527f6a';ctx.beginPath();ctx.moveTo(x,y-67*s);ctx.lineTo(x-26*s,y-21*s);ctx.lineTo(x-12*s,y-24*s);ctx.lineTo(x-35*s,y+2*s);ctx.lineTo(x+35*s,y+2*s);ctx.lineTo(x+13*s,y-24*s);ctx.lineTo(x+28*s,y-21*s);ctx.closePath();ctx.fill();ctx.fillStyle='#806b50';ctx.fillRect(x-4*s,y,8*s,14*s)}
function drawGround(z){const gy=groundY();const color=z===0?'#8cbd8c':z===1?'#70b69b':'#9c8fc5';const edge=z===0?'#679b76':z===1?'#4f9b91':'#7f72ab';ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();ctx.fillStyle=edge;ctx.fillRect(0,gy,W,8);
 ctx.fillStyle='#ffffff2e';for(let i=0;i<40;i++){let x=((i*67-camera*.65)%(W+20)+W+20)%(W+20);ctx.beginPath();ctx.ellipse(x,gy+16+(i%4)*8,3+(i%3),1.4,0,0,Math.PI*2);ctx.fill()}
 // tiny flowers / tufts along ground
 for(let i=0;i<Math.ceil(W/100)+2;i++){let x=((i*103-camera*.82)%(W+80)+W+80)%(W+80)-25;ctx.strokeStyle='#49896d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,gy);ctx.quadraticCurveTo(x-2,gy-9,x+1,gy-13);ctx.stroke();ellipse(x-3,gy-13,2.5,2,'#fff3bd');ellipse(x+4,gy-11,2.5,2,'#fff3bd')}
}
function drawStation(i){const wx=stationX(i),sx=wx-camera;if(sx<-85||sx>W+85)return;const ex=examples[i],gy=groundY();
 // soft spotlight & pedestal
 ellipse(sx,gy-27,54,8,'#314c3016');ctx.fillStyle='#f8f8ed';ctx.strokeStyle='#ffffff';ctx.lineWidth=2;roundedRect(ctx,sx-33,gy-42,66,21,10);ctx.fill();ctx.stroke();
 // small badge base
 ctx.fillStyle='#fffdf6';ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(sx,gy-78,35,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#f7f5e8';ctx.beginPath();ctx.arc(sx,gy-78,30,0,Math.PI*2);ctx.fill();
 ctx.font='28px "Apple Color Emoji","Segoe UI Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ex.icon,sx,gy-79);
 if(i<solved){ctx.fillStyle='#3e9a79';ctx.beginPath();ctx.arc(sx+24,gy-102,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 11px Nunito';ctx.fillText('✓',sx+24,gy-101)}
 ctx.font='800 10px Nunito, sans-serif';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#365248';ctx.fillText(ex.name,sx,gy-16);
 // floating label bubble for upcoming, nearby station
 if(i===solved&&i<18){roundedRect(ctx,sx-40,gy-137,80,18,8);ctx.fillStyle='#fffdf2';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#779185';ctx.font='900 7px Nunito';ctx.textBaseline='middle';ctx.fillText('MEET ME!',sx,gy-128)}
}
function drawApple(a){if(a.got)return;const x=a.x-camera,y=groundY()+a.y+Math.sin(performance.now()*.004+a.phase)*3;if(x<-20||x>W+20)return;ctx.save();ctx.translate(x,y);ctx.shadowColor='#94543b33';ctx.shadowBlur=5;ctx.shadowOffsetY=3;ctx.fillStyle='#ef7052';ctx.beginPath();ctx.arc(-5,0,7,0,Math.PI*2);ctx.arc(4,0,7,0,Math.PI*2);ctx.quadraticCurveTo(8,8,0,11);ctx.quadraticCurveTo(-9,8,-12,1);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#6f9857';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(1,-14);ctx.stroke();ctx.fillStyle='#72a76b';ctx.beginPath();ctx.ellipse(5,-11,4,2.5,-.5,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawMilo(){const x=player.x-camera,gy=player.y+36,bob=player.grounded?Math.sin(player.walk*.18)*1.7:0;ctx.save();ctx.translate(x,gy+bob);if(player.dir<0)ctx.scale(-1,1);
 // shadow
 ellipse(0,3,17,4,'#32473829');
 // legs
 ctx.strokeStyle='#334c60';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-5,-14);ctx.lineTo(-7+(player.grounded?Math.sin(player.walk*.18)*3:0),-3);ctx.moveTo(5,-14);ctx.lineTo(7-(player.grounded?Math.sin(player.walk*.18)*3:0),-3);ctx.stroke();
 ctx.strokeStyle='#e9f0ed';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-10,-2);ctx.lineTo(-4,-2);ctx.moveTo(4,-2);ctx.lineTo(10,-2);ctx.stroke();
 // backpack
 ctx.fillStyle='#e88b52';roundedRect(ctx,-13,-40,9,17,4);ctx.fill();
 // body
 ctx.fillStyle='#f7c951';roundedRect(ctx,-10,-43,20,30,7);ctx.fill();ctx.strokeStyle='#e6ae3e';ctx.lineWidth=1;ctx.stroke();
 // arms
 ctx.strokeStyle='#f2bb88';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-9,-37);ctx.lineTo(-15,-26);ctx.moveTo(9,-37);ctx.lineTo(15,-27);ctx.stroke();
 // head
 ctx.fillStyle='#f5c394';ctx.beginPath();ctx.arc(0,-53,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#47372f';ctx.beginPath();ctx.arc(-1,-58,12,Math.PI,Math.PI*2);ctx.quadraticCurveTo(9,-66,12,-56);ctx.lineTo(8,-56);ctx.quadraticCurveTo(2,-62,-7,-56);ctx.closePath();ctx.fill();
 // cap
 ctx.fillStyle='#4a92a2';ctx.beginPath();ctx.arc(0,-62,10,Math.PI,Math.PI*2);ctx.lineTo(11,-60);ctx.quadraticCurveTo(7,-57,0,-59);ctx.closePath();ctx.fill();ctx.fillStyle='#f4c95d';ctx.beginPath();ctx.ellipse(9,-59,7,2,0,0,Math.PI*2);ctx.fill();
 // face
 ctx.fillStyle='#354750';ellipse(5,-52,1.4,1.7,'#354750');ctx.strokeStyle='#bb7858';ctx.lineWidth=1;ctx.beginPath();ctx.arc(6,-48,3,.1,1.5);ctx.stroke();ctx.restore();
}
function draw(){ctx.clearRect(0,0,W,H);const z=currentZone();drawBackground(z);drawGround(z);
 // decorative zone landmarks
 if(z===0){for(let i=0;i<5;i++){const x=((i*250-camera*.34)%(W+130)+W+130)%(W+130)-65;ctx.fillStyle='#b2c8ae';ctx.beginPath();ctx.moveTo(x-25,groundY()-4);ctx.lineTo(x,groundY()-52-(i%2)*17);ctx.lineTo(x+31,groundY()-4);ctx.closePath();ctx.fill();ctx.fillStyle='#eaf0dc';ctx.beginPath();ctx.moveTo(x,groundY()-52-(i%2)*17);ctx.lineTo(x+13,groundY()-24);ctx.lineTo(x+2,groundY()-28);ctx.lineTo(x-3,groundY()-21);ctx.closePath();ctx.fill()}}
 if(z===1){for(let i=0;i<9;i++){const x=((i*145-camera*.2)%(W+80)+W+80)%(W+80);ellipse(x,groundY()-33,2+(i%3),2+(i%2),'#effff4aa')}}
 if(z===2){for(let i=0;i<6;i++){const x=((i*190-camera*.27)%(W+100)+W+100)%(W+100)-30;cloud(x,groundY()-94-(i%2)*39,.47,'#ffffff70')}}
 for(let i=0;i<18;i++)drawStation(i);for(const a of appleSpots)drawApple(a);drawMilo();
 // foreground zone transition ribbons
 if(toast&&performance.now()<toastUntil){ctx.save();ctx.globalAlpha=Math.min(1,(toastUntil-performance.now())/300);roundedRect(ctx,W/2-95,56,190,28,14);ctx.fillStyle='#fffdfaeb';ctx.fill();ctx.fillStyle='#497765';ctx.font='900 10px Nunito';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(toast,W/2,70);ctx.restore()}
}
function update(dt){if(!quizBusy&&!document.hidden){const speed=220;let move=0;if(keys.left)move-=1;if(keys.right)move+=1;if(move){player.x+=move*speed*dt;player.dir=move;player.walk+=dt*70}player.x=Math.max(22,Math.min(stationX(17)+130,player.x));if(!player.grounded){player.vy+=980*dt;player.y+=player.vy*dt;if(player.y>=groundY()-36){player.y=groundY()-36;player.vy=0;player.grounded=true}}else player.y=groundY()-36;
 // Eat apples when Milo reaches them
 for(const a of appleSpots){if(!a.got&&Math.abs(player.x-a.x)<22){a.got=true;apples++;document.getElementById('apple-count').textContent=apples;playSound('apple');announce('Yum! Apple power! 🍎')}}
 // Meet the next matter buddy
 const next=examples.findIndex((_,i)=>i>=solved);if(next>=0&&player.x>=stationX(next)-42&&player.x<=stationX(next)+72&&performance.now()>lockUntil){openQuiz(next)}
 camera=Math.max(0,Math.min(player.x-W*.36,stationX(17)-W*.65));}
 draw();requestAnimationFrame(loop)}
function loop(t){const dt=Math.min((t-lastTime)/1000||0,0.035);lastTime=t;update(dt)}
function announce(text){toast=text;toastUntil=performance.now()+1250}
function openQuiz(i){quizIndex=i;quizBusy=true;const ex=examples[i];document.getElementById('quiz-buddy').textContent=ex.icon;document.getElementById('quiz-example').textContent=ex.name;document.getElementById('quiz-note').textContent=ex.note;document.getElementById('quiz-number').textContent=String(i+1).padStart(2,'0');document.getElementById('quiz-question').textContent=`What state is ${ex.name.toLowerCase()} in?`;document.getElementById('quiz-feedback').textContent='';document.getElementById('quiz-feedback').className='quiz-feedback';document.getElementById('quiz-overlay').classList.remove('hidden');playSound('encounter');updateHud();}
function closeQuiz(){if(quizIndex<0)return;quizBusy=false;lockUntil=performance.now()+1200;document.getElementById('quiz-overlay').classList.add('hidden');keys.left=keys.right=false}
function answer(state){if(quizIndex<0)return;const ex=examples[quizIndex],fb=document.getElementById('quiz-feedback');if(state===ex.state){fb.textContent='That’s right! '+ex.fact;fb.className='quiz-feedback correct';playSound('correct');document.querySelectorAll('.answer-button').forEach(b=>b.disabled=true);setTimeout(()=>{if(quizIndex<0)return;solved++;quizBusy=false;document.getElementById('quiz-overlay').classList.add('hidden');document.querySelectorAll('.answer-button').forEach(b=>b.disabled=false);player.x=Math.max(player.x,stationX(quizIndex)+45);lockUntil=0;quizIndex=-1;updateHud();if(solved===18)finishGame();else{const z=zoneFor(solved);if(solved===6||solved===12){toast=`Welcome to ${zones[z].name}!`;toastUntil=performance.now()+2400;playSound('zone')}}},1350)}else{fb.textContent='Almost! Hint: '+ex.note;fb.className='quiz-feedback';playSound('wrong')}}
function updateHud(){document.getElementById('mission-count').innerHTML=`${solved}<span>/18</span>`;document.getElementById('progress-label').textContent=`${solved} / 18`;document.getElementById('progress-fill').style.width=`${solved/18*100}%`;const zone=zones[currentZone()];document.getElementById('zone-name').textContent=zone.name;document.getElementById('zone-subtitle').textContent=zone.sub;document.getElementById('zone-icon').textContent=zone.icon;const z=zoneFor(Math.min(solved,17));['solid','liquid','gas'].forEach((name,i)=>document.getElementById('legend-'+name).classList.toggle('active',i===z))}
function finishGame(){document.getElementById('final-apples').textContent=apples;document.getElementById('complete-overlay').classList.remove('hidden');playSound('complete')}
function playSound(type){if(muted)return;try{audioCtx ||= new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const now=audioCtx.currentTime;const notes=type==='correct'?[523,659,784]:type==='apple'?[660,880]:type==='wrong'?[190]:type==='complete'?[523,659,784,1046]:type==='zone'?[392,523]:[440,554];notes.forEach((freq,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type==='wrong'?'triangle':'sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,now+i*.09);g.gain.exponentialRampToValueAtTime(.055,now+i*.09+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.18);o.connect(g);g.connect(audioCtx.destination);o.start(now+i*.09);o.stop(now+i*.09+.2)})}catch(e){}}
function jump(){if(!player.grounded||quizBusy)return;player.vy=-410;player.grounded=false;player.jumpTime=performance.now();playSound('jump')}
function setKey(e,on){const key=e.key.toLowerCase();if(['arrowleft','arrowright',' ','arrowup','w','a','d'].includes(key))e.preventDefault();if(key==='arrowleft'||key==='a')keys.left=on;if(key==='arrowright'||key==='d')keys.right=on;if(on&&(key===' '||key==='arrowup'||key==='w'))jump()}
window.addEventListener('keydown',e=>setKey(e,true));window.addEventListener('keyup',e=>setKey(e,false));window.addEventListener('blur',()=>{keys.left=keys.right=false});
function bindTouch(id,which){const el=document.getElementById(id);const down=e=>{e.preventDefault();if(which==='jump')jump();else keys[which]=true;el.setPointerCapture?.(e.pointerId)};const up=e=>{e.preventDefault();if(which!=='jump')keys[which]=false};el.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up))}
bindTouch('left-control','left');bindTouch('right-control','right');bindTouch('jump-control','jump');
document.querySelectorAll('.answer-button').forEach(b=>b.addEventListener('click',()=>answer(b.dataset.answer)));document.getElementById('close-quiz').addEventListener('click',closeQuiz);document.getElementById('sound-toggle').addEventListener('click',e=>{muted=!muted;e.currentTarget.classList.toggle('off',muted);e.currentTarget.innerHTML=muted?'♫ <span>Sound off</span>':'♫ <span>Sound on</span>';if(!muted)playSound('apple')});
document.getElementById('play-again').addEventListener('click',()=>{solved=0;apples=0;quizIndex=-1;quizBusy=false;camera=0;player.x=75;player.y=groundY()-36;player.vy=0;player.grounded=true;lockUntil=0;appleSpots.forEach(a=>a.got=false);document.getElementById('complete-overlay').classList.add('hidden');document.getElementById('apple-count').textContent='0';updateHud()});
resize();updateHud();requestAnimationFrame(loop);
