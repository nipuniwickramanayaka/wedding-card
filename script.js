const $ = s => document.querySelector(s);
const C = CONFIG, D = new Date(C.date);

// fill text
document.querySelectorAll('[data-c]').forEach(e => e.textContent = C[e.dataset.c]);
document.title = `${C.bride} & ${C.groom} — Wedding Invitation`;

// Original rotating flower petals
$('#petals').innerHTML = Array.from({length:16},(_, i)=>
  `<ellipse cx="100" cy="42" rx="9" ry="30" transform="rotate(${i*22.5} 100 100)"/>`).join('');

// date box
$('#dMonth').textContent = D.toLocaleString('en',{month:'long'});
$('#dDay').textContent = D.getDate();
$('#dYear').textContent = D.getFullYear();

// hero image (falls back to gradient)
if (C.heroImage) {
  const im = new Image();
  im.onload = () => $('#heroBg').style.backgroundImage = `url(${C.heroImage})`;
  im.src = C.heroImage;
}

// story
$('#story').innerHTML = C.story.map(s =>
  `<div class="it"><i>${s.year}</i><h3>${s.title}</h3><p>${s.text}</p></div>`).join('');

// events
$('#events').innerHTML = C.events.map(e =>
  `<div class="ev"><div class="ic">${e.icon}</div><h3>${e.name}</h3>
   <p>📅 ${e.date}<br>🕐 ${e.time}<br>📍 ${e.place}</p></div>`).join('');

// gallery
$('#gallery').innerHTML = C.gallery.map((g,i) =>
  `<div><img src="${g}" alt="" onerror="this.remove()"></div>`).join('');

// venue
$('#map').src = C.mapEmbed; $('#mapBtn').href = C.mapLink;

// countdown
function tick(){
  let t = Math.max(0, D - new Date()) / 1000;
  $('#cd').textContent = Math.floor(t/86400);
  $('#ch').textContent = Math.floor(t%86400/3600);
  $('#cm').textContent = Math.floor(t%3600/60);
  $('#cs').textContent = Math.floor(t%60);
}
tick(); setInterval(tick, 1000);

// save the date (.ics)
$('#saveDate').onclick = () => {
  const f = d => d.toISOString().replace(/[-:]|\.\d+/g,'');
  const end = new Date(D.getTime() + 8*3600e3);
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${C.bride} & ${C.groom} Wedding\nDTSTART:${f(D)}\nDTEND:${f(end)}\nLOCATION:${C.venueName}, ${C.venueCity}\nEND:VEVENT\nEND:VCALENDAR`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
  a.download = 'wedding.ics'; a.click();
};

// RSVP -> WhatsApp
$('#rsvp').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `Hi! ${f.get('name')} — ${f.get('attend')}\nGuests: ${f.get('guests')}\n${f.get('msg')||''}`;
  open(`https://wa.me/${C.whatsappNumber}?text=${encodeURIComponent(text)}`,'_blank');
};

// scroll reveal
const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && x.target.classList.add('show')), {threshold:.15});
const observe = () => document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// music
const audio = new Audio(C.music); audio.loop = true;
audio.addEventListener('canplaythrough', () => $('#musicBtn').hidden = false, {once:true});
$('#musicBtn').onclick = () => audio.paused ? audio.play() : audio.pause();

// falling petals
const cv = $('#petalCanvas'), cx = cv.getContext('2d'); let petals = [], running = false;
function size(){cv.width = innerWidth; cv.height = innerHeight}
addEventListener('resize', size); size();
function softPetalSound(){
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  [523.25,659.25,783.99].forEach((frequency,index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + index * .12;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.018,start + .04);
    gain.gain.exponentialRampToValueAtTime(.0001,start + 1.1);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + 1.15);
  });
}
function burst(){
  petals = Array.from({length:60},()=>({x:Math.random()*cv.width,y:-Math.random()*cv.height*.6,r:4+Math.random()*6,vy:1+Math.random()*2,vx:(Math.random()-.5)*1.2,a:Math.random()*6}));
  running = true; const end = Date.now()+9000; (function loop(){
    cx.clearRect(0,0,cv.width,cv.height);
    petals.forEach(p=>{p.y+=p.vy;p.x+=p.vx+Math.sin(p.a+=.03);
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=['rgba(255,255,255,.85)','rgba(226,184,190,.72)','rgba(210,177,120,.58)'][Math.floor(p.a)%3];
      cx.beginPath();cx.ellipse(0,0,p.r,p.r*.55,0,0,7);cx.fill();cx.restore();
      if(p.y>cv.height && Date.now()<end){p.y=-10;p.x=Math.random()*cv.width}});
    Date.now()<end ? requestAnimationFrame(loop) : cx.clearRect(0,0,cv.width,cv.height);
  })();
}

// open invitation
$('#openBtn').onclick = () => {
  document.body.classList.remove('locked');
  $('#cover').classList.add('gone');
  scrollTo(0,0); observe(); burst(); softPetalSound();
  audio.play().catch(()=>{});
};
