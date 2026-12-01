$(function () {
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement,
      nameEl = document.getElementById('name'), cur = document.getElementById('cur'), rail = document.getElementById('railName'),
      panels = [], secs = $('main section').toArray(), t = 0, tt = 0, curName = '', stT = 0,
      ink = [10, 15, 20], teal = [15, 61, 62], mx = -99, my = -99, cx = -99, cy = -99,
      touch = matchMedia('(hover:none)').matches, skillsEl = document.getElementById('skills-list'),
      pxm = -9999, pym = -9999, letters = [];
  if (touch) { skillsEl.classList.add('touch'); }
  var li = function (s) { return '<li>' + s + '</li>'; };

  function render(d) {
    $('#panels').html(d.projects.map(function (p) {
      return '<article class="panel"><div><span class="cat">' + p.category + '</span><h3>' + p.title + '</h3><p class="d">' + p.description + '</p>' +
        '<ul class="chips">' + p.tech.map(li).join('') + '</ul><ul class="feat">' + p.features.map(li).join('') + '</ul>' +
        '<a class="btn primary" href="' + p.url + '" target="_blank" rel="noopener">Visit live site</a></div>' +
        '<div class="frame"><iframe src="' + p.url + '" loading="lazy" tabindex="-1" title="' + p.title + ' preview"></iframe></div></article>';
    }).join(''));
    $('#skills-list').html(d.skills.map(function (s) { return '<li><h3>' + s.name + '</h3><p>' + s.note + '</p></li>'; }).join(''));
    $('#timeline').html(d.journey.map(function (j) { return '<li><small>' + j.when + '</small><h3>' + j.title + '</h3><p>' + j.text + '</p></li>'; }).join(''));
    panels = $('.panel').toArray(); fit();
  }
  function fit() {
    panels.forEach(function (el) { el.style.top = Math.min(0, innerHeight - el.offsetHeight) + 'px'; });
  }
  $(window).on('resize load', fit); if (document.fonts) document.fonts.ready.then(fit);
  if (window.SITE_DATA) render(window.SITE_DATA);
  else $.getJSON('projects.json', render).fail(function () {
    $('#panels').html('<p class="mut" style="padding:0 6vw 10vh">Open this site through a local server (for example VS Code Live Server) so projects.json can load.</p>');
  });

 
  $('#name span').each(function () {
    var el = this, txt = $(el).text(); $(el).empty().attr('aria-hidden', 'true');
    txt.split('').forEach(function (ch) { var b = document.createElement('b'); b.textContent = ch; el.appendChild(b); letters.push({ el: b, k: 0 }); });
  });
  $(window).on('pointermove', function (e) { pxm = e.clientX; pym = e.clientY; })
    .on('pointerup pointercancel', function (e) { if (e.pointerType !== 'mouse') { pxm = pym = -9999; } });
  document.addEventListener('mouseleave', function () { pxm = pym = -9999; });

  function frame(ts) {
    var y = scrollY, vh = innerHeight, max = Math.max(1, root.scrollHeight - vh), hp = Math.min(1, y / (vh * .9));
    root.style.setProperty('--p', (y / max).toFixed(4));
    if (y < vh * 1.3) {
      var rects = letters.map(function (L) { return L.el.getBoundingClientRect(); }), reach = Math.max(180, innerWidth * .16),
          bw = RM ? 110 : 78 + hp * 47, bt = RM ? 700 : 380 + hp * 470;
      letters.forEach(function (L, i) {
        var r = rects[i], dx = pxm - (r.left + r.width / 2), dy = pym - (r.top + r.height / 2), k = 0;
        if (!RM) {
          k = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / reach); k = k * k * (3 - 2 * k);
        }
        L.k += (k - L.k) * .14;
        var m = Math.max(0, (L.k - .35) / .65) * .85;
        L.el.style.fontVariationSettings = '"wdth" ' + Math.min(125, bw + L.k * 47).toFixed(1) + ',"wght" ' + Math.min(900, bt + L.k * 470).toFixed(0);
        L.el.style.color = 'rgb(' + [234 - 36 * m, 220 - 124 * m, 200 - 169 * m].map(Math.round) + ')';
      });
    }
    if (!RM) panels.forEach(function (el, i) {
      var n = panels[i + 1], q = n ? Math.min(1, Math.max(0, 1 - n.getBoundingClientRect().top / vh)) : 0;
      el.style.transform = 'scale(' + (1 - .06 * q).toFixed(4) + ')'; el.style.setProperty('--d', (q * .7).toFixed(3));
    });
    secs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= vh * .5 && r.bottom > vh * .5) { tt = +s.dataset.tone; if (s.dataset.name !== curName) { curName = s.dataset.name; rail.textContent = curName; } }
    });
    if (touch) {
      var sr = skillsEl.getBoundingClientRect();
      if (sr.top < vh && sr.bottom > 0) {
        var best = null, bd = 1e9;
        [].forEach.call(skillsEl.children, function (li) { var b = li.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh * .5); if (d < bd) { bd = d; best = li; } });
        [].forEach.call(skillsEl.children, function (li) { li.classList.toggle('on', li === best); });
      }
    }
    t += (tt - t) * .06;
    document.body.style.backgroundColor = 'rgb(' + ink.map(function (v, k) { return Math.round(v + (teal[k] - v) * t); }) + ')';
    cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (matchMedia('(hover:hover)').matches && !RM) {
    $(window).on('mousemove', function (e) { mx = e.clientX; my = e.clientY; cur.style.opacity = 1; });
    $(document).on('mouseover', 'a,button,input,textarea', function () { cur.classList.add('on'); })
      .on('mouseout', 'a,button,input,textarea', function () { cur.classList.remove('on'); });
    $(document).on('mousemove', '.btn.primary', function (e) {
      var r = this.getBoundingClientRect();
      this.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)';
    }).on('mouseleave', '.btn', function () { this.style.transform = ''; });
  }
  $(document).on('mouseenter mouseleave', '.btn', function (e) {
    var r = this.getBoundingClientRect();
    this.style.setProperty('--x', (e.clientX - r.left) + 'px'); this.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });

  $(document).on('pointerdown', '.btn', function (e) {
    var r = this.getBoundingClientRect();
    this.style.setProperty('--x', (e.clientX - r.left) + 'px'); this.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });

  $('#lead').on('submit', function (e) {
    e.preventDefault();
    var f = this, v = function (n) { return $.trim(f.elements[n].value); }, st = $('#status');
    if (!v('name') || !v('phone')) { st.text('Please add your name and contact number.'); return; }
    if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) { st.text('That email looks incomplete. Check it and try again.'); return; }
    var msg = ['Hi Fatim, I found you through your portfolio.', '', 'Name: ' + v('name'), 'Email: ' + (v('email') || '-'),
      'Contact no: ' + v('phone'), 'Business: ' + (v('business') || '-'), 'Project: ' + (v('msg') || '-')].join('\n');
    var url = 'https://wa.me/923703074825?text=' + encodeURIComponent(msg);
    st.text('Opening WhatsApp. Tap send there to deliver your message.');
    var w = window.open(url, '_blank'); if (w) { w.opener = null; } else { location.href = url; }
    f.reset(); clearTimeout(stT); stT = setTimeout(function () { st.text(''); }, 3500);
  });
  $('#lead').on('input', function () { $('#status').text(''); });


  /* grey fog on the photo: the cursor wipes it away, then it drifts back */
  (function () {
    var img = document.querySelector('.pic img'), cv = document.getElementById('fog'), g = cv.getContext('2d'),
        grey = document.createElement('canvas'), gg = grey.getContext('2d'), W, H, R, last = null, inside = false, lastMove = 0, busy = false;
    function build() {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = grey.width = cv.width = Math.round(r.width * d); H = grey.height = cv.height = Math.round(r.height * d); R = 80 * d;
      gg.globalCompositeOperation = 'source-over'; gg.globalAlpha = 1; gg.drawImage(img, 0, 0, W, H);
      gg.globalCompositeOperation = 'saturation'; gg.globalAlpha = .88; gg.fillStyle = '#808080'; gg.fillRect(0, 0, W, H);
      gg.globalCompositeOperation = 'soft-light'; gg.globalAlpha = .75; gg.fillStyle = '#0F3D3E'; gg.fillRect(0, 0, W, H);
      gg.globalCompositeOperation = 'source-over'; gg.globalAlpha = 1; gg.fillStyle = 'rgba(210,218,216,.14)'; gg.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(grey, 0, 0);
    }
    function wipe(x, y) {
      var gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over';
    }
    function move(e) {
      var r = cv.getBoundingClientRect(), p = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
      inside = true; busy = true; lastMove = performance.now();
      if (last) { var dx = p[0] - last[0], dy = p[1] - last[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (R * .3))); for (var i = 1; i <= n; i++) wipe(last[0] + dx * i / n, last[1] + dy * i / n); }
      else wipe(p[0], p[1]);
      last = p;
    }
    function leave() {
      inside = false; last = null; lastMove = performance.now();
      if (RM) { g.globalAlpha = 1; g.drawImage(grey, 0, 0); busy = false; }
    }
    function loop(t) {
      if (busy) {
        if (!inside && t - lastMove > 1500) { g.globalAlpha = 1; g.drawImage(grey, 0, 0); busy = false; }
        else { g.globalAlpha = inside ? .018 : .07; g.drawImage(grey, 0, 0); }
        g.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    }
    $('.pic').on('pointermove pointerdown', move).on('pointerleave pointercancel', leave);
    if (img.complete) build(); else img.onload = build;
    $(window).on('resize', function () { if (img.complete) build(); });
    requestAnimationFrame(loop);
  })();

  function tick() { $('#clock').text(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' })); }
  tick(); setInterval(tick, 20000); $('#year').text(new Date().getFullYear());
});
