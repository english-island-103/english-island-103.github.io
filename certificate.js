// Certificate for players who collect every sticker. Reads the saved player, never clears progress.
window.Cert = (() => {
  const W = 1600, H = 1131, NAVY = '#0f5a80', INK = '#123a52', SUN = '#ffd23f';
  const FONT = '"Baloo Bhaijaan 2","Ar",Tahoma,sans-serif';
  let box, last;

  document.head.insertAdjacentHTML('beforeend', `<style>
#cert{position:fixed;inset:0;z-index:20;overflow:auto;background:#0f5a80;padding:14px;display:flex;flex-direction:column;align-items:center;gap:12px;color:#fff;text-align:center}
.party{z-index:30!important}
#cert h2{margin:0;font-size:clamp(22px,6vw,34px);line-height:1.2}
#cert img{width:min(100%,1000px,calc((100dvh - 230px)*1.414));min-width:min(100%,300px);border-radius:10px;background:#fff}
#cert label{display:grid;gap:4px;font-weight:700;font-size:17px;width:min(420px,100%)}
#cert input{font:inherit;font-size:20px;text-align:center;min-height:48px;border:3px solid #ffd23f;border-radius:14px;background:#fff;color:#123a52;width:100%}
#cert .slow,#cert .go{color:#123a52}#certb{margin-top:16px}#certb p{margin:0;font-weight:700}
@media print{@page{size:A4 landscape;margin:0}body>*:not(#cert){display:none!important}#cert{position:static;padding:0;background:#fff}#cert>*:not(img){display:none!important}#cert img{width:100vw;max-width:none;border-radius:0}}
</style>`);

  const load = src => new Promise(ok => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = 'data:image/webp;base64,' + src;
  });

  async function draw(name, date, pics) {
    await Promise.all(['500 30px ', '800 60px '].flatMap(f => [
      document.fonts.load(f + '"Baloo Bhaijaan 2"', 'A'), document.fonts.load(f + '"Ar"', 'م')
    ])).catch(() => {});
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = H;
    const text = (t, y, size, color = INK, weight = 700, cx = W / 2, max = 1080) => {
      do x.font = `${weight} ${size}px ${FONT}`; while (x.measureText(t).width > max && --size > 12);
      x.fillStyle = color; x.textAlign = 'center'; x.fillText(t, cx, y);
    };
    const pic = (i, cx, cy, s) => {
      if (!i) return;
      const k = Math.min(s / i.width, s / i.height);
      x.drawImage(i, cx - i.width * k / 2, cy - i.height * k / 2, i.width * k, i.height * k);
    };
    const line = (x1, x2, y, color, w) => { x.fillStyle = color; x.fillRect(x1, y, x2 - x1, w); };

    x.fillStyle = NAVY; x.fillRect(0, 0, W, H);
    x.fillStyle = SUN; x.fillRect(22, 22, W - 44, H - 44);
    x.fillStyle = '#fffdf5'; x.fillRect(32, 32, W - 64, H - 64);
    x.fillStyle = '#dff4fd'; x.fillRect(32, 32, 160, H - 64); x.fillRect(W - 192, 32, 160, H - 64);
    pics.forEach((p, i) => pic(p, i < 10 ? 112 : W - 112, 90 + (i % 10) * 105.5, 84));

    text('Riyadh Region Education Department', 96, 28, INK, 500);
    text('Primary School 103', 138, 36, NAVY, 800);
    pic(pics[19], W / 2, 222, 124);
    text('Certificate of Honor', 378, 88, NAVY, 800);
    text('This certificate is proudly presented to', 446, 32, INK, 500);
    text(name, 544, 90, '#c03c17', 800, W / 2, 1000);
    line(W / 2 - 430, W / 2 + 430, 592, SUN, 6);
    text('for collecting all 20 stickers and finishing the challenge on', 648, 32, INK, 500);
    text('English Island', 716, 58, NAVY, 800);
    text('We Can! 3  -  Grade 3  -  Term 1', 762, 28, INK, 500);
    text('We are so proud of you. Keep learning and keep shining!', 822, 33, INK, 700);
    text(date, 880, 28, INK, 500);
    [['Maram Alahmadi', 'English Teacher', 500], ['Fayzah Alghamdi', 'School Principal', 1100]].forEach(([n, r, cx]) => {
      text(n, 976, 38, NAVY, 800, cx, 480);
      line(cx - 190, cx + 190, 994, INK, 2);
      text(r, 1034, 28, INK, 500, cx, 480);
    });
    return c;
  }

  const close = () => { if (box) box.remove(); box = null; };
  addEventListener('hashchange', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  async function open() {
    const { name, player, IM, STK, save, party } = last;
    const pics = await Promise.all(STK.map(k => load(IM[k])));
    const date = new Date(player.c).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    close();
    box = document.createElement('div');
    box.id = 'cert';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Certificate');
    box.innerHTML = `<h2>Congratulations! You did it!</h2><img alt="Certificate of Honor"><label>Name on the certificate<input maxlength="40" autocomplete="off"></label><div class="sayr"><button class="go" data-a="save">Save</button><button class="slow" data-a="print">Print</button><button class="slow" data-a="close">Close</button></div>`;
    const me = box, view = box.querySelector('img'), input = box.querySelector('input');
    let canvas, blob, turn = 0;
    const paint = async () => {
      const t = ++turn, c = await draw(input.value.trim() || name, date, pics);
      const b = await new Promise(ok => c.toBlob(ok, 'image/png'));
      if (t !== turn) return;
      canvas = c; blob = b; view.src = c.toDataURL('image/png');
    };
    input.value = player.f || name;
    input.oninput = () => { player.f = input.value.trim(); save(); paint(); };
    await paint();
    document.body.append(me);
    party();
    me.onclick = async e => {
      const a = e.target.dataset.a;
      if (a === 'close') close();
      if (a === 'print') print();
      if (a !== 'save' || !blob) return;
      const file = new File([blob], 'English Island Certificate.png', { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (err) { if (err.name === 'AbortError') return; }
      }
      const l = document.createElement('a');
      l.href = URL.createObjectURL(blob); l.download = file.name; l.click();
      setTimeout(() => URL.revokeObjectURL(l.href), 9000);
    };
  }

  // Called each time the home page opens.
  function home(count, info) {
    last = info;
    let b = document.getElementById('certb');
    if (!b) {
      b = document.createElement('div'); b.id = 'certb';
      document.getElementById('stk').after(b);
    }
    const all = info.STK.length;
    if (count < all) { b.innerHTML = `<p>Collect all ${all} stickers to get your certificate! (${count} / ${all})</p>`; return; }
    b.innerHTML = '<button class="go">My certificate</button>';
    b.firstChild.onclick = open;
    if (!info.player.c) { info.player.c = Date.now(); info.save(); open(); }
  }
  return { home };
})();
