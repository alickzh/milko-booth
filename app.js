import { DESIGNS, loadAssets, renderStrip, stripInfo } from './strips.js?v=202612110952';
import { filmPhoto } from './film.js?v=202612110952';

const SHOTS = 3, COUNTDOWN = 3, PHOTO_SCALE = 2;  // photos captured at 2x window size
const $ = id => document.getElementById(id);
let design = DESIGNS[0], stream = null, running = false, stripBlob = null;

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- home ----------
function buildCards() {
  const wrap = $('cards');
  DESIGNS.forEach(d => {
    const card = document.createElement('button');
    card.className = 'card';
    card.append(renderStrip(d, [], stripInfo(), 0.5));
    card.insertAdjacentHTML('beforeend', `<span class="card-title">${d.title}</span><span class="card-sub">3 photos</span>`);
    card.onclick = () => openCamera(d);
    wrap.append(card);
  });
}

// ---------- camera ----------
async function startStream() {
  $('cam-error').hidden = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false,
    });
    $('video').srcObject = stream;
    await $('video').play();
  } catch (e) {
    console.warn(e);
    $('cam-error').hidden = false;
  }
}
function stopStream() {
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
}
function resetShots() {
  $('shots').innerHTML = '<span></span>'.repeat(SHOTS);
  $('shutter').disabled = false;
  $('cam-hint').textContent = `We'll take ${SHOTS} photos, ${COUNTDOWN} seconds apart`;
  $('countdown').textContent = '';
}
async function openCamera(d) {
  design = d;
  $('cam-title').textContent = d.title;
  resetShots();
  show('camera');
  await startStream();
}

async function countdown() {
  const el = $('countdown');
  for (let n = COUNTDOWN; n > 0; n--) {
    if (!running) return;
    el.textContent = n;
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    await sleep(1000);
  }
  el.textContent = '';
}

async function runSession() {
  if (running || !stream) return;
  running = true;
  $('shutter').disabled = true;
  const photos = [];
  for (let i = 0; i < SHOTS && running; i++) {
    $('cam-hint').textContent = `Photo ${i + 1} of ${SHOTS}`;
    await countdown();
    if (!running) break;
    const [, , w, h] = design.windows[i];
    const shot = filmPhoto($('video'), w * PHOTO_SCALE, h * PHOTO_SCALE, { mirror: true });
    photos.push(shot);
    const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    const slot = $('shots').children[i];
    slot.style.backgroundImage = `url(${shot.toDataURL('image/jpeg', .6)})`;
    slot.classList.add('filled');
    await sleep(700);
  }
  if (!running) return;
  running = false;
  stopStream();
  await showResult(photos);
}

// ---------- result ----------
async function showResult(photos) {
  const img = $('strip');
  img.classList.remove('show');
  $('developing').hidden = false;
  show('result');
  await sleep(50);
  const canvas = renderStrip(design, photos, stripInfo(), 2);
  stripBlob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92));
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(stripBlob);
  await img.decode().catch(() => {});
  $('developing').hidden = true;
  img.classList.add('show');
}

function fileName() {
  const d = new Date();
  return `milko-strip-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${d.getHours()}${d.getMinutes()}${d.getSeconds()}.jpg`;
}
function save() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(stripBlob);
  a.download = fileName();
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function share() {
  const file = new File([stripBlob], fileName(), { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'My Milko strip' }); } catch (e) { /* cancelled */ }
  } else {
    save();
  }
}

// ---------- wiring ----------
$('shutter').onclick = runSession;
$('cam-close').onclick = () => { running = false; stopStream(); show('home'); };
$('cam-retry').onclick = startStream;
$('share').onclick = share;
$('save').onclick = save;
$('again').onclick = () => openCamera(design);
$('done').onclick = () => show('home');
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) { running = false; resetShots(); }
});

loadAssets().then(buildCards);
