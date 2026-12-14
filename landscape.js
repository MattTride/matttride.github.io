// A rose dusk connects warm daylight to deep blue without a grey midpoint.
function skyColor(k) {
  const stops = [[0,250,247,240],[.25,246,215,185],[.41,219,164,143],
    [.5,137,107,117],[.68,69,67,98],[1,27,36,52]];
  const i = stops.findIndex(s=>s[0]>=k);
  const b=stops[i], a=stops[Math.max(0,i-1)];
  const f=i===0?0:(k-a[0])/(b[0]-a[0]);
  return 'rgb('+a.slice(1).map((v,j)=>Math.round(v+(b[j+1]-v)*f)).join(',')+')';
}

// Each panorama is drawn on its original pixel grid. Share one clock and
// palette so changing scenes or scrolling never restarts the sun's path.
function createLandscape() {
  const clamp = n => Math.max(0, Math.min(1, n));
  const wave = Math.sin;
  const mix = (day, night, k) => 'rgb(' + day.map((v, i) =>
    Math.round(v + (night[i] - v) * k)).join(',') + ')';
  const views = [...document.querySelectorAll('canvas[data-view]')].map(canvas => {
    const ctx = canvas.getContext('2d');
    const name = canvas.dataset.view;
    const view = { canvas, ctx, name, visible: true };
    for (const time of ['day', 'night']) {
      const image = new Image();
      image.src = 'assets/' + name + '-' + time + '.png';
      view[time] = image;
    }
    return view;
  });

  let time = 0, k = 0;
  function sky(c, hero) {
    const g = c.createLinearGradient(0, 0, 0, hero ? 185 : 142);
    g.addColorStop(0, skyColor(k));
    g.addColorStop(.23, skyColor(k));
    g.addColorStop(.64, k < .42 ? mix([255,237,205],[255,173,124],k/.42)
      : mix([255,173,124],[53,57,82],(k-.42)/.58));
    g.addColorStop(1, mix([255,209,142],[157,102,99], k));
    c.fillStyle = g;
    c.fillRect(0,0,720,hero ? 252 : 152);
    if (!k) return;
    for (let i=1; i<146; i++) {
      const x = (197*i + i*i*3) % 719;
      const y = (i*67 + i*i*19) % (hero ? 144 : 100);
      if (hero && x<345 && x>40) continue;
      const light = .5 + .45 * wave(time*(1+i%3*.21)+i);
      c.globalAlpha = k * light;
      c.fillStyle = '#fff1cf';
      c.fillRect(x,y,1,1);
      if (i%15===0) {
        c.fillRect(x-1,y,3,1);
        c.fillRect(x,y-1,1,3);
      }
    }
    c.globalAlpha = 1;
  }

  function heavens(c) {
    const dusk = clamp(k*2);
    const x = Math.round(450 + 15*dusk);
    const y = Math.round(102 + 85*dusk*dusk + 3*wave(time/9));
    for (let j=-37; j<=37; j++) {
      const r = Math.round(Math.sqrt(1369-j*j));
      c.fillStyle = mix([255,190,104],[247,114,62],clamp((j+37)/74+dusk*.46));
      c.fillRect(x-r,y+j,2*r+1,1);
    }
    if (k > .5) {
      const rise = 2*k-1;
      const mx = Math.round(432 + 20*rise);
      const my = Math.round(184 - 83*Math.sin(rise*Math.PI/2) + 2*wave(time/11));
      c.fillStyle = '#ffedbe';
      // Draw only the illuminated part so the sky shows through the crescent.
      for (let j=-28; j<=28; j++) {
        const r = Math.round(Math.sqrt(784-j*j));
        const inner = 625-(j+7)**2;
        const edge = inner<0 ? r+1 : Math.min(r+1,12-Math.round(Math.sqrt(inner)));
        if (edge>-r) c.fillRect(mx-r,my+j,edge+r,1);
      }
    }
  }

  function clouds(c) {
    const base = mix([251,225,184],[65,70,100],k);
    const top = mix([255,242,215],[79,85,118],k);
    const banks = [[380,86,24],[487,64,15],[679,74,41],[614,98,20],
      [507,116,35],[383,128,47],[15,115,36],[50,145,29],[710,106,50],[277,170,38]];
    banks.forEach(([x0,y,r],i) => {
      const x = x0 + Math.round(19*(wave(time*.095+i)-wave(i)));
      c.fillStyle=base;
      c.fillRect(x-r-5,y,2*r+10,2);
      c.fillRect(x-r+5,y+4,r,1);
      for(let j=-r;j<=r;j++) {
        const v = Math.round((r-Math.abs(j))*(.29+.11*wave(j*.23+i)+.07*wave(j*.6)));
        c.fillStyle=top;
        c.fillRect(x+j,y-v,1,v);
        c.fillStyle=base;
        c.fillRect(x+j,y-Math.floor(v*.34),1,Math.floor(v*.34));
      }
    });
  }

  function flock(c) {
    c.globalAlpha = 1-k;
    c.fillStyle='#634639';
    [[368,68],[389,58],[400,66],[419,51],[349,80],[605,56],[623,48]].forEach(([x,y],i)=>{
      x += Math.round(18*wave(time*.16+i*.08));
      y += Math.round(5*wave(time*.5+i));
      const lift=1.65 + 1.4*wave(time*4+i*2.1);
      for(let j=-4;j<=4;j++) c.fillRect(x+j,y-Math.round(lift*Math.min(1,Math.abs(j)/3)),1,1);
    });
    c.globalAlpha=1;
  }

  function lookout(c) {
    for(let j=0;j<24;j++) {
      const y = 44 + Math.round((1+j/10)*wave(time*3.6-j*.39)*.62);
      const notch = j>18 ? j-18 : 0;
      c.fillStyle = mix([220,81,40],[166,61,45],k);
      c.fillRect(528-j,y,1,8-notch);
      if (notch) c.fillRect(528-j,y+4+Math.floor(notch/2),1,4-Math.floor(notch/2));
      if ((j+Math.round(time*5))%17===0) {
        c.fillStyle = '#e38447';
        c.fillRect(528-j,y,1,7-notch);
      }
    }
    c.globalAlpha=k*(.52+.47*wave(time*2.5));
    c.fillStyle='#ffab64';
    c.fillRect(562,27,3,3);
    c.globalAlpha=1;
    water(c,350,200,25,38);
  }

  function water(c,x,y,w,h) {
    c.fillStyle = mix([255,253,223],[255,217,154],k);
    for(let i=0;i<26;i++) {
      const dx = Math.round((w-8)*wave(i*8+time*.24));
      const dy = i*11 % h;
      c.globalAlpha = .45+.38*wave(time*1.8+i);
      c.fillRect(x+dx,y+dy,3+(i*7)%10,1);
    }
    c.globalAlpha=1;
  }

  function lake(c) {
    water(c,355,117,138,33);
    const x = 336 + Math.round(28*wave(time*.09));
    const y = 131 + Math.round(wave(time*1.7));
    c.fillStyle = mix([129,109,76],[40,37,51],k);
    c.fillRect(x+4,y+6,31,1);
    for (let i=0;i<5;i++) {
      c.fillStyle = i===0 ? '#573a2c' : mix([187,77,33],[127,58,36],k);
      c.fillRect(x+2*i,y+i,39-4*i,1);
    }
    c.fillStyle = '#613b2b';
    for (let i=0;i<10;i++) c.fillRect(x+15+i,y-4+i,2,1);
    c.fillRect(x+22,y+3,4,3);
    c.fillStyle = '#ffcf65';
    c.fillRect(x+7,y-3,3,3);
  }

  function camp(c) {
    const glow = c.createRadialGradient(495,124,0,495,124,28);
    glow.addColorStop(0,'rgba(255,154,55,'+(.58*k+.1)+')');
    glow.addColorStop(1,'rgba(255,124,30,0)');
    c.fillStyle = glow;
    c.fillRect(466,95,58,58);
    for(let j=-6; j<=6; j++) {
      const h = Math.round((7-Math.abs(j))*(1.8+.45*wave(j+time*7)+.48*wave(time*5-j*2)));
      c.fillStyle='#ed6122';
      c.fillRect(495+j,127-h,1,h);
      c.fillStyle='#ffd464';
      c.fillRect(495+j,127-Math.ceil(h*.6),1,Math.ceil(h*.6));
    }
    for (let i=0;i<9;i++) {
      const y=(time*9+i*9)%26;
      c.globalAlpha=1-y/26;
      c.fillStyle='#ffb655';
      c.fillRect(495+Math.round(wave(i+y*.25)*6),116-Math.floor(y),1,1);
    }
    c.globalAlpha=1;
  }

  function paint({canvas, ctx:c, name, day, night, visible}) {
    if (!visible || !c || !day.naturalWidth || !night.naturalWidth) return;
    sky(c,name==='ridge');
    if (name==='ridge') { heavens(c); clouds(c); flock(c); }
    c.drawImage(day,0,0);
    c.globalAlpha=k;
    c.drawImage(night,0,0);
    c.globalAlpha=1;
    if (name==='ridge') lookout(c);
    if (name==='lake') lake(c);
    if (name==='camp') camp(c);
    if (!canvas.classList.contains('ready')) canvas.classList.add('ready');
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const view=views.find(v=>v.canvas===entry.target);
        view.visible=entry.isIntersecting;
        if (view.visible) paint(view);
      }
    }, {rootMargin:'60px'});
    views.forEach(v=>observer.observe(v.canvas));
  }
  for(const v of views) v.day.onload=v.night.onload=()=>paint(v);
  return (seconds, darkness) => {
    time=seconds;
    k=darkness;
    views.forEach(paint);
  };
}
