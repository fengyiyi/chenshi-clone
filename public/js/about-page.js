
/* i18n language toggle */
(function(){
  var html = document.documentElement;
  var btns = document.querySelectorAll('.nav__lang[data-lang]');
  var saved = localStorage.getItem('blog-lang') || 'zh';
  setLang(saved);
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      var l = this.dataset.lang;
      setLang(l);
      localStorage.setItem('blog-lang',l);
    });
  });
  function setLang(l){
    html.setAttribute('data-lang',l);
    btns.forEach(function(b){b.classList.toggle('is-active',b.dataset.lang===l);});
  }
})();

;

(function(){
  var canvas = document.querySelector('.membrane__canvas');
  if(!canvas)return;

  var ctx = canvas.getContext('2d');
  var PAPER = '#F3EDE3';
  var INK   = '#1A1714';
  var LINE  = '#C9C0B2';
  var dpr = window.devicePixelRatio || 1;
  var running = true;

  function resize(){
    var rect = canvas.parentElement.getBoundingClientRect();
    canvas.width  = rect.width  * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width  = rect.width  + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now){
    if(!running)return;
    var w = canvas.width  / dpr;
    var h = canvas.height / dpr;
    var cx = w / 2;
    var t = now * 0.001;  // seconds

    ctx.clearRect(0, 0, w, h);

    /* ── Build wave path ── */
    ctx.beginPath();
    ctx.moveTo(cx, -4);

    var step = 3;  // px per segment — smooth
    for(var y = 0; y <= h + 4; y += step){
      var progress = y / h;
      /* compound wave: slow large-amplitude + faster small-amplitude + phase shift */
      var amp1 = 10 + Math.sin(t * 0.35) * 3;          // slow breathing 12-24px
      var amp2 = 4  + Math.cos(t * 0.55 + progress * 5) * 2;  // secondary ripple
      var ph1  = Math.sin(t * 0.25) * 0.6;             // phase wobble
      var base = Math.sin(progress * Math.PI * 4.2 + ph1 + t * 0.18);
      var ripple = Math.sin(progress * Math.PI * 13 + t * 0.7) * 0.35;
      var x = cx + base * amp1 + ripple * amp2;
      ctx.lineTo(x, y);
    }

    /* close along center line (bottom → top) */
    ctx.lineTo(cx, h + 4);
    ctx.lineTo(cx, -4);
    ctx.closePath();

    /* ── Fill: left-of-wave = ink, right-of-wave = paper ── */
    ctx.save();
    ctx.clip();

    /* Left zone: ink filling → visible on light bg where wave bulges left */
    ctx.fillStyle = INK;
    ctx.fillRect(0, -4, cx, h + 8);

    /* Right zone: paper filling → visible on dark bg where wave bulges right */
    ctx.fillStyle = PAPER;
    ctx.fillRect(cx, -4, cx, h + 8);

    ctx.restore();

    /* wave outline hidden — only fill visible */

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(draw);
})();
