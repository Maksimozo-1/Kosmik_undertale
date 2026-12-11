// --- 1. КОСМОС И ЧЕРНАЯ ДЫРА ---
const canvas = document.getElementById('space-canvas');
const ctx = canvas.getContext('2d');
let stars = [], width, height, time = 0, lastSpace = 0, spaceRAF = 0;
const TAU_SPACE = Math.PI * 2;
const hole = {r:1, size:96, scale:1, rear:null, front:null, streams:[]};
const reducedSpace = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
function createStars() {
    stars = []; const starCount = Math.floor((width * height) / 8000);
    for (let i = 0; i < starCount; i++) { stars.push({ x: Math.random() * width, y: Math.random() * height, radius: Math.random() * 1.5 + 0.5, speed: Math.random() * 0.5 + 0.1, alpha: Math.random() * 0.8 + 0.2, twinkleSpeed: Math.random() * 0.02 + 0.01 }); }
}
function spaceRandom(seed) {
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function plasmaColor(t,a) {
    const p=[[255,246,216],[255,197,108],[255,116,43],[172,48,25],[78,18,31]];
    const k=Math.max(0,Math.min(3.9999,t*4)),i=Math.floor(k),f=k-i;
    return 'rgba('+p[i].map((v,j)=>Math.round(v+(p[i+1][j]-v)*f)).join(',')+','+Math.max(0,Math.min(1,a))+')';
}
function diskPoint(r,a,back,w=0) {
    const s=Math.sin(a);
    return [r*Math.cos(a),(back?-(1.075+(r-1.10)*0.43)*Math.pow(Math.max(0,s),0.77):r*0.29*s)+w*s];
}
function diskArc(c,r,a0,a1,back,phase=0,rough=0) {
    const n=Math.max(5,Math.ceil((a1-a0)*36));c.beginPath();
    for(let i=0;i<=n;i++){
        const a=a0+(a1-a0)*i/n,p=diskPoint(r,a,back,rough*(Math.sin(a*7+phase)+0.4*Math.sin(a*19-phase*2)));
        if(i===0)c.moveTo(...p);else c.lineTo(...p);
    }
}
function makeHoleLayer(back) {
    const image=document.createElement('canvas');image.width=image.height=hole.size;
    const c=image.getContext('2d');c.translate(hole.size/2,hole.size/2);c.scale(hole.scale,hole.scale);c.lineCap='round';
    const rand=spaceRandom(back?8927:4101);
    for(let i=0;i<60;i++){
        const t=i/59;diskArc(c,1.10+t*1.65,0,Math.PI,back);
        c.strokeStyle=plasmaColor(t,0.11*Math.pow(1-t,1.8));c.lineWidth=back?0.080:0.067;c.stroke();
    }
    for(let i=0;i<560;i++){
        const t=Math.pow(rand(),1.45),r=1.10+t*1.66,a=rand()*Math.PI;
        const end=Math.min(Math.PI,a+0.07+rand()*1.25),phase=rand()*TAU_SPACE;
        const alpha=(0.10+rand()*0.43)*Math.pow(1-t,0.8)*(0.4+0.6*Math.pow(Math.sin(a*0.9+0.6),2));
        diskArc(c,r,a,end,back,phase,0.004+rand()*0.013);
        c.strokeStyle=plasmaColor(Math.max(0,t*0.93-rand()*0.14),alpha);c.lineWidth=0.0025+rand()*0.012;c.stroke();
    }
    for(let i=0;i<26;i++){
        const a=i*Math.PI/26;diskArc(c,1.115,a,Math.min(Math.PI,a+Math.PI/22),back,i,0.003);
        c.strokeStyle=plasmaColor(0.06,0.28+rand()*0.36);c.lineWidth=0.006+rand()*0.010;c.stroke();
    }
    return image;
}
function resizeCanvas() {
    width=canvas.width=window.innerWidth;height=canvas.height=window.innerHeight;createStars();
    hole.r=Math.max(1,Math.min(width,height)*0.18);hole.size=Math.max(96,Math.min(1536,Math.ceil(hole.r*6.2)));hole.scale=hole.size/6.2;
    hole.rear=makeHoleLayer(true);hole.front=makeHoleLayer(false);
    const rand=spaceRandom(71521);
    hole.streams=Array.from({length:96},()=>{
        const t=Math.pow(rand(),1.7);
        return {r:1.13+t*1.55,phase:rand()*TAU_SPACE,speed:(0.40+rand()*0.38)/Math.pow(1+t*1.4,1.5),length:0.045+rand()*0.28,alpha:0.20+rand()*0.55,w:0.003+rand()*0.009,t};
    });
}
function spaceGlow(x,y,r,stops) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);for(const s of stops)g.addColorStop(...s);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU_SPACE);ctx.fill();
}
function movingPlasma(back,t) {
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const p of hole.streams){
        const a=(p.phase+t*p.speed)%TAU_SPACE,start=back?a-Math.PI:a;
        const lo=Math.max(0,start-p.length),hi=Math.min(Math.PI,start);if(hi<=lo)continue;
        const strength=(0.35+0.65*Math.sin((lo+hi)*0.5))*p.alpha;
        diskArc(ctx,p.r,lo,hi,back,p.phase+t*0.25,0.008);ctx.strokeStyle=plasmaColor(p.t*0.75,strength);ctx.lineWidth=p.w;ctx.stroke();
        const q=diskPoint(p.r,hi,back);ctx.fillStyle=plasmaColor(p.t*0.65,strength*0.65);ctx.beginPath();ctx.arc(q[0],q[1],p.w*0.85,0,TAU_SPACE);ctx.fill();
    }
    ctx.restore();
}
function drawBlackHole(t) {
    ctx.save();ctx.translate(width/2,height/2);ctx.rotate(Math.PI/12);ctx.scale(hole.r,hole.r);
    spaceGlow(0,0,2.95,[[0,'rgba(255,132,48,0.17)'],[0.42,'rgba(181,52,21,0.12)'],[0.72,'rgba(100,24,30,0.045)'],[1,'rgba(0,0,0,0)']]);
    ctx.save();ctx.scale(1,0.43);spaceGlow(0,0,3.05,[[0,'rgba(255,161,68,0.13)'],[0.43,'rgba(255,110,30,0.16)'],[0.76,'rgba(176,39,20,0.065)'],[1,'rgba(0,0,0,0)']]);ctx.restore();
    ctx.drawImage(hole.rear,-3.1,-3.1,6.2,6.2);movingPlasma(true,t);
    ctx.save();ctx.scale(1,-0.94);ctx.globalAlpha=0.13;ctx.drawImage(hole.rear,-3.1,-3.1,6.2,6.2);ctx.restore();
    const ring=ctx.createRadialGradient(0,0,0.91,0,0,1.18);
    for(const s of [[0,'rgba(0,0,0,0)'],[0.30,'rgba(255,116,45,0.12)'],[0.40,'rgba(255,200,125,0.70)'],[0.45,'rgba(255,224,170,0.46)'],[0.61,'rgba(255,111,42,0.10)'],[1,'rgba(0,0,0,0)']])ring.addColorStop(...s);
    ctx.fillStyle=ring;ctx.beginPath();ctx.arc(0,0,1.18,0,TAU_SPACE);ctx.fill();
    ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,1.005,0,TAU_SPACE);ctx.fill();
    ctx.drawImage(hole.front,-3.1,-3.1,6.2,6.2);movingPlasma(false,t);ctx.restore();
}
function animate(now) {
    spaceRAF=0;
    if(canvas.style.display==='none'||document.hidden){lastSpace=0;return;}
    const dt=lastSpace?Math.min(0.05,Math.max(0,(now-lastSpace)/1000)):0;lastSpace=now;
    const reduced=reducedSpace&&reducedSpace.matches;if(!reduced)time+=dt;
    ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
    stars.forEach(star=>{
        if(!reduced){
            star.x-=star.speed*dt*60;star.alpha+=star.twinkleSpeed*dt*60;
            if(star.alpha>1||star.alpha<0.2){star.alpha=Math.max(0.2,Math.min(1,star.alpha));star.twinkleSpeed*=-1;}
            if(star.x<0){star.x=width;star.y=Math.random()*height;}
        }
        ctx.beginPath();ctx.arc(star.x,star.y,star.radius,0,TAU_SPACE);ctx.fillStyle='rgba(255,255,255,'+star.alpha+')';ctx.fill();
    });
    drawBlackHole(time);if(!reduced)spaceRAF=requestAnimationFrame(animate);
}
function wakeSpace(){if(!spaceRAF&&!document.hidden&&canvas.style.display!=='none'){lastSpace=0;spaceRAF=requestAnimationFrame(animate);}}
window.addEventListener('resize',()=>{resizeCanvas();wakeSpace();});
document.addEventListener('visibilitychange',wakeSpace);
if(reducedSpace&&reducedSpace.addEventListener)reducedSpace.addEventListener('change',wakeSpace);
resizeCanvas();wakeSpace();

// --- 2. МУЗЫКА И МЕНЮ ---
const music = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');
const MUSIC_VOL = 1;
music.preload = 'auto'; // чтобы после первого касания музыка стартовала сразу, а не догружалась

// Выключил звук — помним это и после перезагрузки
let musicOn = true;
try { musicOn = localStorage.getItem('kosmik_music') !== 'off'; } catch (e) {}
let musicPlaying = false, inGame = false, fadeTimer = null;

// Плавная громкость вместо резкого обрыва (на iPhone громкость из кода не меняется — там просто пауза)
function fadeMusic(to, ms, done) {
    clearInterval(fadeTimer);
    const from = music.volume, t0 = performance.now();
    fadeTimer = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        music.volume = from + (to - from) * k;
        if (k === 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 30);
}

function updateMusicBtn() { musicBtn.textContent = (musicOn && musicPlaying) ? '🎤' : '🔇'; }

function startMusic() {
    if (!musicOn || inGame || document.hidden) return;
    if (!music.paused) { fadeMusic(MUSIC_VOL, 500); return; }
    music.volume = 0;
    music.play().then(() => {
        // пока браузер думал, игрок мог уже начать игру или выключить звук
        if (!musicOn || inGame) { music.pause(); return; }
        fadeMusic(MUSIC_VOL, 2500);
    }).catch(() => {}); // браузер не дал играть без касания — запустим на первом касании
}

function toggleMusic() {
    if (musicOn && musicPlaying) {
        musicOn = false;
        fadeMusic(0, 400, () => music.pause());
    } else {
        musicOn = true;
        startMusic();
    }
    try { localStorage.setItem('kosmik_music', musicOn ? 'on' : 'off'); } catch (e) {}
    updateMusicBtn();
}

music.addEventListener('playing', () => { musicPlaying = true; updateMusicBtn(); });
music.addEventListener('pause', () => { musicPlaying = false; updateMusicBtn(); });

// Браузеры запрещают звук, пока игрок не коснулся страницы, — поэтому стартуем на первом касании, клике или клавише
function unlockMusic(e) {
    if (!music.paused || (e.target.closest && e.target.closest('#music-btn'))) return;
    startMusic();
}
['touchend', 'mousedown', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, unlockMusic));
// Свернул вкладку — музыка не играет в фоне
document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); else startMusic(); });
updateMusicBtn();
startMusic(); // некоторые браузеры разрешают звук сразу

// Общее для «Начать новую» и «Продолжить»: убираем меню, глушим музыку, разворачиваем на весь экран
function enterGame() {
    inGame = true;
    fadeMusic(0, 1200, () => music.pause());
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(e => console.log(e));
    if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(e => console.log(e));
    document.getElementById('main-menu').style.display = 'none';
    document.getElementById('music-info').style.display = 'none';
    document.getElementById('music-btn').style.display = 'none';
    document.getElementById('game-screen').style.display = 'flex';
    canvas.style.display = 'none';
    shipUnlockAudio(); // звуки корабля можно включить только по нажатию — оно как раз сейчас
}

function action(command) {
    if (command === 'new_game') {
        enterGame();
        say(dialogueLines, endIntro);
    } else if (command === 'continue') {
        const save = loadShipSave();
        if (!save) { alert("Сохранений нет!"); return; }
        enterGame();
        document.getElementById('scene-awake').style.display = 'none';
        startShip(save);
    } else { alert("В разработке!"); }
}

// --- 3. ДИАЛОГИ ---
// Текст печатается по буквам (функция say в ship.js). Z, Enter или касание — дальше, X — допечатать сразу
const dialogueLines = [
    "Вы медленно открываете глаза. Всё тело ломит от боли. Вокруг темно, слышен только скрип металла и тихое шипение воздуха...",
    "Вы пытаетесь вспомнить, что произошло. Вспышка. Черная дыра. Крик команды. А потом — тишина.",
    "Вы с трудом поднимаетесь на ноги. Кажется, вы на какой-то неизвестной планете. В иллюминаторе виден странный, фиолетовый свет.",
    "Внезапно, вы слышите странный звук за спиной. Вы не одни..."
];

// После вступления: вспышка, титры — и карта корабля
function endIntro() {
    const gameScreen = document.getElementById('game-screen');
    setTimeout(() => {
        gameScreen.classList.add('flash-effect');
        setTimeout(() => {
            gameScreen.classList.remove('flash-effect');
            document.getElementById('splash-screen').style.display = 'flex';
            setTimeout(() => {
                document.getElementById('splash-screen').style.display = 'none';
                startShip(null);
            }, 2500);
        }, 1500);
    }, 600);
}

// Карта, движение, джойстик и сохранения — в ship.js, бой — в battle.js

// --- 4. ГЕРОЙ ---
// HP, уровень и вещи. Бой (battle.js) их меняет, звезда сохранения (ship.js) записывает в сохранение
const HERO = { name: 'КОСМОНАВТ', lv: 1, exp: 0, hp: 20, maxHp: 20, items: [], found: {}, flags: {} };
