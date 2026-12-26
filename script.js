window.onload = function() {}
    var garland = document.getElementById('garland');
    if (garland) {
        for (var i = 0; i < 24; i++) {
            var b = document.createElement('div');
            b.className = 'bulb';
            garland.appendChild(b);
        }
    }

    var themeBtns = document.querySelectorAll('.theme-btn');
    for (var i = 0; i < themeBtns.length; i++) {
        themeBtns[i].onclick = function() {
            for (var j = 0; j < themeBtns.length; j++) themeBtns[j].classList.remove('active');
            this.classList.add('active');
            document.body.className = this.getAttribute('data-theme');
            playTone(660, 0.15);
        };
    }

    var testTarget = null;
    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function updateTimer() {
        var now = new Date();
        var nextYear = now.getFullYear() + 1;
        var target = testTarget ? testTarget : new Date(nextYear, 0, 1, 0, 0, 0);
        var diff = target - now;
        if (diff <= 0) {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
            document.getElementById('main-title').textContent = '🎉 С НОВЫМ ' + nextYear + ' ГОДОМ! УРА! 🎉';
            if (testTarget) { testTarget = null; salute(); }
            return;
        }
        document.getElementById('days').textContent = pad(Math.floor(diff / 86400000));
        document.getElementById('hours').textContent = pad(Math.floor((diff / 3600000) % 24));
        document.getElementById('minutes').textContent = pad(Math.floor((diff / 60000) % 60));
        document.getElementById('seconds').textContent = pad(Math.floor((diff / 1000) % 60));
    }
    setInterval(updateTimer, 250);
    updateTimer();

    document.getElementById('test-ny-btn').onclick = function() {
        testTarget = new Date(Date.now() + 5200);
        document.getElementById('main-title').textContent = '⏳ Обратный отсчёт пошёл!';
    };

    var audioCtx = null, musicPlaying = false, musicTimer = null, noteIdx = 0;
    var notes = '659:250,659:250,659:500,659:250,659:250,659:500,659:250,784:250,523:350,587:150,659:800,698:250,698:250,698:350,698:150,698:250,659:250,659:250,659:250,659:250,587:250,587:250,659:250,587:500,784:500'.split(',');

    function playTone(f, d, t, v) {
        d = d || 0.2; t = t || 'sine'; v = v || 0.07;
        try {
            if (!audioCtx) { var AC = window.AudioContext || window.webkitAudioContext; audioCtx = new AC(); }
            if (audioCtx.state === 'suspended') audioCtx.resume();
            var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
            osc.type = t; osc.frequency.value = f;
            g.gain.setValueAtTime(v, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + d);
            osc.connect(g); g.connect(audioCtx.destination);
            osc.start(); osc.stop(audioCtx.currentTime + d);
        } catch (e) {}
    }

    var musicBtn = document.getElementById('music-btn');
    musicBtn.onclick = function() {
        musicPlaying = !musicPlaying;
        musicBtn.textContent = musicPlaying ? '🎵 Музыка: ВКЛ' : '🎵 Музыка: ВЫКЛ';
        if (musicPlaying) {
            noteIdx = 0;
            var nextNote = function() {
                if (!musicPlaying) return;
                var parts = notes[noteIdx].split(':');
                playTone(Number(parts[0]), Number(parts[1]) / 1100, 'triangle', 0.06);
                noteIdx = (noteIdx + 1) % notes.length;
                musicTimer = setTimeout(nextNote, Number(parts[1]));
            };
            nextNote();
        } else clearTimeout(musicTimer);
    };
    var canvas = document.getElementById('fx-canvas'), ctx = canvas.getContext('2d');
    var w = canvas.width = window.innerWidth, h = canvas.height = window.innerHeight;
    window.onresize = function() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };

    var snow = new Array();
    for (var i = 0; i < 80; i++) snow.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 3 + 1, v: Math.random() + 0.5 });
    var sparks = new Array(), autoSalute = true;
    var cols = '#ff4d4d,#ffd700,#38ef7d,#3399ff,#ff66ff,#ffffff'.split(',');

    function boom(x, y) {
        var c = cols[Math.floor(Math.random() * cols.length)];
        for (var i = 0; i < 40; i++) {
            var a = (Math.PI * 2 / 40) * i, s = Math.random() * 5 + 2;
            sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, alpha: 1, c: c });
        }
    }

    function salute() {
        for (var i = 0; i < 5; i++) {
            setTimeout(function() { boom(w * (0.2 + Math.random() * 0.6), h * (0.15 + Math.random() * 0.4)); playTone(200, 0.2); }, i * 200);
        }
    }

    document.getElementById('salute-btn').onclick = salute;
    var autoBtn = document.getElementById('auto-salute-btn');
    autoBtn.onclick = function() { autoSalute = !autoSalute; autoBtn.textContent = autoSalute ? '✨ Авто-салют: ВКЛ' : '✨ Авто-салют: ВЫКЛ'; };
    document.onpointerdown = function(e) { if (!e.target.closest('button, .card, .theme-bar')) boom(e.clientX, e.clientY); };
    setInterval(function() { if (autoSalute) boom(Math.random() * w, Math.random() * h * 0.5); }, 2200);

    function loop() {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath();
        for (var i = 0; i < snow.length; i++) {
            var s = snow[i]; s.y += s.v;
            if (s.y > h) { s.y = -5; s.x = Math.random() * w; }
            ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        }
        ctx.fill();
        var alive = new Array();
        for (var j = 0; j < sparks.length; j++) {
            var p = sparks[j]; p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.alpha -= 0.02;
            if (p.alpha > 0) {
                alive.push(p); ctx.globalAlpha = p.alpha; ctx.fillStyle = p.c;
                ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
            }
        }
        sparks = alive; ctx.globalAlpha = 1; requestAnimationFrame(loop);
    }
    loop();

    var wishes = 'в 2027 году тебя ждёт яркое путешествие и море эмоций!|финансовая удача будет сопровождать тебя весь год!|самая заветная мечта сбудется уже этой весной!|тебя ждёт судьбоносное знакомство, которое изменит жизнь к лучшему!|новый год принесёт мощный заряд энергии и больших побед!'.split('|');
    document.getElementById('new-wish-btn').onclick = function() {
        var name = document.getElementById('user-name').value.trim();
        var txt = wishes[Math.floor(Math.random() * wishes.length)];
        document.getElementById('wish-text').textContent = name ? ('🎄 ' + name + ', ' + txt) : ('🎄 ' + txt.charAt(0).toUpperCase() + txt.slice(1));
        playTone(880, 0.2); boom(w / 2, h / 3);
    };
    document.getElementById('copy-wish-btn').onclick = function() {
        navigator.clipboard.writeText(document.getElementById('wish-text').textContent);
        alert('Скопировано!');
    };

    var toy = '🔴', toyOpts = document.querySelectorAll('.toy-opt');
    for (var k = 0; k < toyOpts.length; k++) {
        toyOpts[k].onclick = function() {
            for (var m = 0; m < toyOpts.length; m++) toyOpts[m].classList.remove('active');
            this.classList.add('active'); toy = this.getAttribute('data-toy');
        };
    }
    var tree = document.getElementById('tree-area');
    tree.onclick = function(e) {
        var r = tree.getBoundingClientRect(), t = document.createElement('div');
        t.className = 'placed-toy'; t.textContent = toy;
        t.style.left = (e.clientX - r.left) + 'px'; t.style.top = (e.clientY - r.top) + 'px';
        tree.appendChild(t); playTone(1046, 0.15);
    };
    document.getElementById('clear-tree-btn').onclick = function() {
        var placed = document.querySelectorAll('.placed-toy');
        for (var i = 0; i < placed.length; i++) placed[i].remove();
    };

    var canvas = document.getElementById('fx-canvas'), ctx = canvas.getContext('2d');
    var w = canvas.width = window.innerWidth, h = canvas.height = window.innerHeight;
    window.onresize = function() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };

    var snow = new Array();
    for (var i = 0; i < 80; i++) snow.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 3 + 1, v: Math.random() + 0.5 });
    var sparks = new Array(), autoSalute = true;
    var cols = '#ff4d4d,#ffd700,#38ef7d,#3399ff,#ff66ff,#ffffff'.split(',');

    function boom(x, y) {
        var c = cols[Math.floor(Math.random() * cols.length)];
        for (var i = 0; i < 40; i++) {
            var a = (Math.PI * 2 / 40) * i, s = Math.random() * 5 + 2;
            sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, alpha: 1, c: c });
        }
    }

    function salute() {
        for (var i = 0; i < 5; i++) {
            setTimeout(function() { boom(w * (0.2 + Math.random() * 0.6), h * (0.15 + Math.random() * 0.4)); playTone(200, 0.2); }, i * 200);
        }
    }

    document.getElementById('salute-btn').onclick = salute;
    var autoBtn = document.getElementById('auto-salute-btn');
    autoBtn.onclick = function() { autoSalute = !autoSalute; autoBtn.textContent = autoSalute ? '✨ Авто-салют: ВКЛ' : '✨ Авто-салют: ВЫКЛ'; };
    document.onpointerdown = function(e) { if (!e.target.closest('button, .card, .theme-bar')) boom(e.clientX, e.clientY); };
    setInterval(function() { if (autoSalute) boom(Math.random() * w, Math.random() * h * 0.5); }, 2200);

    function loop() {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath();
        for (var i = 0; i < snow.length; i++) {
            var s = snow[i]; s.y += s.v;
            if (s.y > h) { s.y = -5; s.x = Math.random() * w; }
            ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        }
        ctx.fill();
        var alive = new Array();
        for (var j = 0; j < sparks.length; j++) {
            var p = sparks[j]; p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.alpha -= 0.02;
            if (p.alpha > 0) {
                alive.push(p); ctx.globalAlpha = p.alpha; ctx.fillStyle = p.c;
                ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
            }
        }
        sparks = alive; ctx.globalAlpha = 1; requestAnimationFrame(loop);
    }
    loop();

    var wishes = 'в 2027 году тебя ждёт яркое путешествие и море эмоций!|финансовая удача будет сопровождать тебя весь год!|самая заветная мечта сбудется уже этой весной!|тебя ждёт судьбоносное знакомство, которое изменит жизнь к лучшему!|новый год принесёт мощный заряд энергии и больших побед!'.split('|');
    document.getElementById('new-wish-btn').onclick = function() {
        var name = document.getElementById('user-name').value.trim();
        var txt = wishes[Math.floor(Math.random() * wishes.length)];
        document.getElementById('wish-text').textContent = name ? ('🎄 ' + name + ', ' + txt) : ('🎄 ' + txt.charAt(0).toUpperCase() + txt.slice(1));
        playTone(880, 0.2); boom(w / 2, h / 3);
    };
    document.getElementById('copy-wish-btn').onclick = function() {
        navigator.clipboard.writeText(document.getElementById('wish-text').textContent);
        alert('Скопировано!');
    };

    var toy = '🔴', toyOpts = document.querySelectorAll('.toy-opt');
    for (var k = 0; k < toyOpts.length; k++) {
        toyOpts[k].onclick = function() {
            for (var m = 0; m < toyOpts.length; m++) toyOpts[m].classList.remove('active');
            this.classList.add('active'); toy = this.getAttribute('data-toy');
        };
    }
    var tree = document.getElementById('tree-area');
    tree.onclick = function(e) {
        var r = tree.getBoundingClientRect(), t = document.createElement('div');
        t.className = 'placed-toy'; t.textContent = toy;
        t.style.left = (e.clientX - r.left) + 'px'; t.style.top = (e.clientY - r.top) + 'px';
        tree.appendChild(t); playTone(1046, 0.15);
    };
    document.getElementById('clear-tree-btn').onclick = function() {
        var placed = document.querySelectorAll('.placed-toy');
        for (var i = 0; i < placed.length; i++) placed[i].remove();
    };


