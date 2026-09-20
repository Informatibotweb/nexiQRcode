/* QuarCode - script.js  (main app) */

// FLAGS
const F = {
    'IT':'🇮🇹','DE':'🇩🇪','FR':'🇫🇷','ES':'🇪🇸','PT':'🇵🇹','NL':'🇳🇱','BE':'🇧🇪','AT':'🇦🇹','IE':'🇮🇪','GR':'🇬🇷',
    'US':'🇺🇸','GB':'🇬🇧','CA':'🇨🇦','AU':'🇦🇺','NZ':'🇳🇿','CH':'🇨🇭','SE':'🇸🇪','NO':'🇳🇴','DK':'🇩🇰','FI':'🇫🇮',
    'BR':'🇧🇷','MX':'🇲🇽','AR':'🇦🇷','CL':'🇨🇱','CO':'🇨🇴',
    'JP':'🇯🇵','KR':'🇰🇷','CN':'🇨🇳','IN':'🇮🇳','SG':'🇸🇬','HK':'🇭🇰','TW':'🇹🇼',
    'RU':'🇷🇺','TR':'🇹🇷','ZA':'🇿🇦','NG':'🇳🇬','EG':'🇪🇬','SA':'🇸🇦','AE':'🇦🇪','IL':'🇮🇱',
    'PL':'🇵🇱','CZ':'🇨🇿','HU':'🇭🇺','RO':'🇷🇴','UA':'🇺🇦'
};
const DI = { mobile:'fa-mobile-alt', desktop:'fa-desktop', tablet:'fa-tablet-alt' };
const TL = { url:'URL', text:'Testo', wifi:'WiFi', email:'Email', phone:'Telefono', sms:'SMS', vcard:'Contatto', social:'Social' };
let selType = 'url', selDot = 'square', selErr = 'M', authMode = 'login', menuOn = false, dropOn = false;

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', () => {
    const th = localStorage.getItem('qc_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', th);
    updIcon();
    handleRoute();
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('scroll', () => document.getElementById('navbar').classList.toggle('scrolled', scrollY > 20));
    document.addEventListener('click', e => {
        const d = document.getElementById('userDrop'), b = document.getElementById('btnUser');
        if (dropOn && d && !d.contains(e.target) && !b.contains(e.target)) { dropOn = false; d.classList.remove('show'); }
    });
    setTimeout(() => document.getElementById('loader').classList.add('hide'), 1600);
    updNav();
});

// ===================== ROUTING =====================
function handleRoute() {
    const p = (location.hash.slice(1) || '/');
    updActive(p);
    const app = document.getElementById('app');
    if (p === '/' || p === '') app.innerHTML = pLanding(), initLanding();
    else if (p === '/generator') app.innerHTML = pGen(), initGen();
    else if (p === '/pricing') app.innerHTML = pPricing();
    else if (p === '/auth') { logged() ? go('/dashboard') : (app.innerHTML = pAuth()); }
    else if (p === '/dashboard') { logged() ? (app.innerHTML = pDash(), initDash()) : go('/auth'); }
    else if (p.startsWith('/qr/')) { logged() ? (app.innerHTML = pDetail(p.split('/qr/')[1]), initDetail(p.split('/qr/')[1])) : go('/auth'); }
    else if (p === '/settings') logged() ? (app.innerHTML = pSettings()) : go('/auth');
    else app.innerHTML = p404();
    scrollTo({ top: 0, behavior: 'smooth' });
    if (menuOn) toggleMenu();
}

function go(p) { location.hash = p; }
function logged() { return DB.logged(); }
function updActive(p) { document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('data-p') === p)); }

// ===================== NAV =====================
function updNav() {
    const u = DB.me(), bl = document.getElementById('btnLogin'), bu = document.getElementById('btnUser'), nd = document.getElementById('navDash');
    if (u) { bl.style.display = 'none'; bu.style.display = 'flex'; nd.style.display = 'block'; document.getElementById('avatarEl').textContent = u.avatar; document.getElementById('nameEl').textContent = u.name; }
    else { bl.style.display = ''; bu.style.display = 'none'; nd.style.display = 'none'; }
}
function toggleMenu() { menuOn = !menuOn; document.getElementById('navLinks').classList.toggle('show', menuOn); document.getElementById('hamburger').classList.toggle('on', menuOn); }
function toggleUserMenu() { dropOn = !dropOn; document.getElementById('userDrop').classList.toggle('show', dropOn); }
function toggleTheme() { const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', t); localStorage.setItem('qc_theme', t); updIcon(); }
function updIcon() { const i = document.getElementById('themeIcon'); if (i) i.className = document.documentElement.getAttribute('data-theme') === 'dark' ? 'fas fa-moon' : 'fas fa-sun'; }
function toast(msg, type = 'info') {
    const c = document.getElementById('toasts'), ico = { ok: 'fa-check-circle', err: 'fa-times-circle', info: 'fa-info-circle' };
    const t = document.createElement('div'); t.className = `toast ${type}`; t.innerHTML = `<i class="fas ${ico[type]}"></i><span>${msg}</span>`;
    c.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3500);
}
function closeModal() { document.getElementById('modalOverlay').classList.remove('show'); }
function openModal(html) { document.getElementById('modalBox').innerHTML = html; document.getElementById('modalOverlay').classList.add('show'); }

// ===================== LANDING =====================
function pLanding() {
    const feats = [
        { ic:'fa-palette', c:'p', t:'Personalizzazione Completa', d:'Colori, stili, angoli e logo al centro del QR.' },
        { ic:'fa-chart-bar', c:'t', t:'Analytics Avanzate', d:'Traccia scansioni per paese, dispositivo e browser.' },
        { ic:'fa-sync-alt', c:'pk', t:'Modifica da Remoto', d:'Cambia il contenuto senza generare un nuovo QR.' },
        { ic:'fa-shield-alt', c:'y', t:'Sicuro & Privato', d:'Dati protetti. Nessuna tracciamento personale.' },
        { ic:'fa-download', c:'g', t:'Download Multiplo', d:'PNG, SVG, PDF ad alta risoluzione.' },
        { ic:'fa-bolt', c:'r', t:'Istantaneo', d:'QR pronto in meno di un secondo.' }
    ];
    const steps = [
        { n:'1', t:'Scegli il tipo', d:'URL, testo, WiFi, email, telefono e molto altro.' },
        { n:'2', t:'Personalizza', d:'Colori, stili, logo e dimensione.' },
        { n:'3', t:'Scarica & Condividi', d:'Scarica in PNG/SVG e condividi ovunque.' }
    ];
    const tests = [
        { tx:'"Finalmente un QR generator che è davvero bello. Le personalizzazioni sono fantastiche."', nm:'Marco R.', rl:'Imprenditore, Italia', av:'M' },
        { tx:'"Uso QuarCode per il mio ristorante. I clienti adorano il menu digitale."', nm:'Sara L.', rl:'Ristoratrice', av:'S' },
        { tx:'"Modificare il link da remoto è geniale. Ho aggiornato senza ristampare."', nm:'Alessandro P.', rl:'Marketing Manager', av:'A' }
    ];
    const faqs = [
        { q:'QuarCode è davvero gratuito?', a:'Sì! Fino a 5 QR personalizzati gratis. Pro sblocca tutto.' },
        { q:'Posso modificare il QR dopo?', a:'Sì, con Pro puoi cambiare contenuto senza generarne uno nuovo.' },
        { q:'Come funzionano le analytics?', a:'Ogni scansione registra paese, dispositivo, browser e data.' },
        { q:'Posso aggiungere il mio logo?', a:'Sì, con Pro puoi inserire un logo al centro del QR.' },
        { q:'I prezzi si adattano al mio paese?', a:'Sì, rileviamo il paese dall\'IP e mostriamo il prezzo in valuta locale.' },
        { q:'Posso cancellarmi?', a:'Sì, in qualsiasi momento dalle impostazioni.' }
    ];
    const mo = Pricing.monthly(), yr = Pricing.yearly(), sv = Pricing.savings(), co = Pricing.get();

    return `
    <section class="hero">
        <div class="hero-bg"><div class="hero-grid"></div></div>
        <div class="hero-wrap">
            <div>
                <div class="hero-badge"><i class="fas fa-sparkles"></i> Nuovo: Personalizzazione avanzata</div>
                <h1 class="hero-title">Crea QR Code<br><span class="g">bellissimi</span> e<br><span class="g">personalizzabili</span></h1>
                <p class="hero-sub">Genera codici QR professionali in secondi. Personalizza, traccia e gestisci con la nostra dashboard.</p>
                <div class="hero-btns">
                    <button class="btn btn-pri btn-lg" onclick="go('/generator')"><i class="fas fa-qrcode"></i> Crea il tuo QR</button>
                    <button class="btn btn-sec btn-lg" onclick="document.getElementById('feats').scrollIntoView({behavior:'smooth'})"><i class="fas fa-play"></i> Scopri di più</button>
                </div>
                <div class="hero-stats">
                    <div><h3>1M+</h3><p>QR Creati</p></div>
                    <div><h3>50K+</h3><p>Utenti Attivi</p></div>
                    <div><h3>99.9%</h3><p>Uptime</p></div>
                </div>
            </div>
            <div class="hero-vis">
                <div class="hero-qr-box">
                    <div class="float-card main" id="heroQR"></div>
                    <div class="float-card stats"><div class="icon"><i class="fas fa-chart-line"></i></div><div><h4>2,847</h4><p>Scansioni oggi</p></div></div>
                    <div class="float-card colors">
                        <div class="cdot" style="background:#6C5CE7"></div>
                        <div class="cdot" style="background:#00CEC9"></div>
                        <div class="cdot" style="background:#FD79A8"></div>
                        <div class="cdot" style="background:#FDCB6E"></div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="section" id="feats">
        <div class="wrap">
            <div class="sec-head"><div class="badge"><i class="fas fa-star"></i> Funzionalità</div><h2 class="sec-title">Tutto quello che ti serve</h2><p class="sec-sub">Strumenti professionali per creare e gestire i tuoi QR code.</p></div>
            <div class="feat-grid">${feats.map(f => `<div class="feat-card"><div class="feat-icon ${f.c}"><i class="fas ${f.ic}"></i></div><h3>${f.t}</h3><p>${f.d}</p></div>`).join('')}</div>
        </div>
    </section>

    <section class="section">
        <div class="wrap">
            <div class="sec-head"><div class="badge"><i class="fas fa-list-ol"></i> Come funziona</div><h2 class="sec-title">Semplice come 1-2-3</h2></div>
            <div class="steps">${steps.map(s => `<div class="step"><div class="step-n">${s.n}</div><h3>${s.t}</h3><p>${s.d}</p></div>`).join('')}</div>
        </div>
    </section>

    <section class="section" id="pricing">
        <div class="wrap">
            <div class="sec-head"><div class="badge"><i class="fas fa-tag"></i> Prezzi</div><h2 class="sec-title">Semplice e trasparente</h2><p class="sec-sub">Prezzi adattati al tuo paese. Nessun costo nascosto.</p></div>
            <div class="country-badge"><strong>${co.f} ${co.n}</strong> — Prezzi in ${co.cu}</div>
            <div class="price-grid">
                <div class="price-card">
                    <h3>Free</h3>
                    <div class="price-val"><span class="cur">${mo.sym}</span>0<span class="per">/mese</span></div>
                    <p class="price-desc">Perfetto per iniziare.</p>
                    <ul class="price-list">
                        <li><i class="fas fa-check"></i> Fino a 5 QR</li>
                        <li><i class="fas fa-check"></i> Personalizzazione colori</li>
                        <li><i class="fas fa-check"></i> Download PNG & SVG</li>
                        <li class="no"><i class="fas fa-times"></i> Analytics avanzate</li>
                        <li class="no"><i class="fas fa-times"></i> Modifica da remoto</li>
                        <li class="no"><i class="fas fa-times"></i> Logo personalizzato</li>
                    </ul>
                    <button class="btn btn-sec" onclick="go('/generator')" style="width:100%">Inizia Gratis</button>
                </div>
                <div class="price-card feat">
                    <div class="price-pop">Più Popolare</div>
                    <h3>Pro</h3>
                    <div class="price-val"><span class="cur">${mo.sym}</span>${mo.p.toFixed(2)}<span class="per">/mese</span></div>
                    <p class="price-desc">Per chi vuole il massimo.</p>
                    <ul class="price-list">
                        <li><i class="fas fa-check"></i> QR <strong>illimitati</strong></li>
                        <li><i class="fas fa-check"></i> Personalizzazione + Logo</li>
                        <li><i class="fas fa-check"></i> PNG, SVG & PDF</li>
                        <li><i class="fas fa-check"></i> Analytics per paese</li>
                        <li><i class="fas fa-check"></i> Modifica da remoto</li>
                        <li><i class="fas fa-check"></i> Dashboard completa</li>
                        <li><i class="fas fa-check"></i> Risparmio ${sv}% annuale</li>
                    </ul>
                    <button class="btn btn-pri" onclick="Pricing.startCheckout('monthly')" style="width:100%"><i class="fas fa-crown"></i> Passa a Pro</button>
                    <p style="text-align:center;margin-top:12px;font-size:.8rem;color:var(--t3)">Annuale: ${Pricing.fmt(yr.p, yr.sym)}/anno (${Pricing.fmt(yr.mo, yr.sym)}/mese)</p>
                </div>
            </div>
        </div>
    </section>

    <section class="section">
        <div class="wrap">
            <div class="sec-head"><div class="badge"><i class="fas fa-heart"></i> Recensioni</div><h2 class="sec-title">Amato da migliaia</h2></div>
            <div class="test-grid">${tests.map(t => `<div class="test-card"><div class="test-stars">★★★★★</div><p class="test-text">${t.tx}</p><div class="test-author"><div class="test-av">${t.av}</div><div class="test-info"><h4>${t.nm}</h4><p>${t.rl}</p></div></div></div>`).join('')}</div>
        </div>
    </section>

    <section class="section">
        <div class="wrap">
            <div class="sec-head"><div class="badge"><i class="fas fa-question-circle"></i> FAQ</div><h2 class="sec-title">Domande frequenti</h2></div>
            <div class="faq-wrap">${faqs.map(f => `<div class="faq-item"><button class="faq-q" onclick="this.parentElement.classList.toggle('open');let a=this.nextElementSibling;a.style.maxHeight=a.classList.contains('open')?0:a.scrollHeight+'px';a.classList.toggle('open')">${f.q}<i class="fas fa-chevron-down"></i></button><div class="faq-a"><div class="faq-a-in">${f.a}</div></div></div>`).join('')}</div>
        </div>
    </section>

    <section class="cta"><div class="cta-in"><h2>Pronto a creare?</h2><p>Unisciti a 50.000+ utenti che usano QuarCode ogni giorno.</p><button class="btn btn-pri btn-lg" onclick="go('/generator')"><i class="fas fa-qrcode"></i> Inizia Gratis</button></div></section>

    <footer class="footer"><div class="foot-grid">
        <div class="foot-brand"><div class="nav-logo" style="margin-bottom:8px"><div class="logo-qr"><span></span><span></span><span></span><span></span><span></span><span class="accent"></span><span></span><span></span><span></span><span></span><span class="accent"></span><span></span><span></span><span></span><span></span><span></span></div>Quar<span>Code</span></div><p>Il generatore di QR code più bello e completo.</p></div>
        <div class="foot-col"><h4>Prodotto</h4><a href="#/generator">Generatore QR</a><a href="#/pricing">Prezzi</a><a href="#/dashboard">Dashboard</a></div>
        <div class="foot-col"><h4>Risorse</h4><a href="#">Documentazione</a><a href="#">Blog</a><a href="#">Guide</a></div>
        <div class="foot-col"><h4>Azienda</h4><a href="#">Chi siamo</a><a href="#">Privacy</a><a href="#">Termini</a></div>
    </div><div class="foot-bot"><span>&copy; 2025 QuarCode. Tutti i diritti riservati.</span><div class="foot-social"><a href="#"><i class="fab fa-twitter"></i></a><a href="#"><i class="fab fa-github"></i></a><a href="#"><i class="fab fa-instagram"></i></a></div></div></footer>`;
}

function initLanding() {
    const el = document.getElementById('heroQR');
    if (el) new QRCode(el, { text: 'https://quarcode.it', width: 200, height: 200, colorDark: '#6C5CE7', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
}

// ===================== AUTH =====================
function pAuth() {
    return `<div class="auth-page"><div class="auth-card">
        <h2 id="aTitle">Bentornato</h2><p class="sub" id="aSub">Accedi al tuo account</p>
        <div class="auth-tabs"><button class="auth-tab active" onclick="swAuth('login',this)">Accedi</button><button class="auth-tab" onclick="swAuth('reg',this)">Registrati</button></div>
        <form onsubmit="doAuth(event)">
            <div class="fg" id="nameG" style="display:none"><label>Nome</label><input type="text" class="f-inp" id="aName" placeholder="Il tuo nome"></div>
            <div class="fg"><label>Email</label><input type="email" class="f-inp" id="aEmail" placeholder="nome@email.com" required></div>
            <div class="fg"><label>Password</label><input type="password" class="f-inp" id="aPass" placeholder="La tua password" required></div>
            <button type="submit" class="btn btn-pri btn-lg" style="width:100%" id="aBtn">Accedi</button>
        </form>
        <div class="auth-div">oppure</div>
        <div class="social-row">
            <button class="social-btn"><i class="fab fa-google"></i></button>
            <button class="social-btn"><i class="fab fa-github"></i></button>
            <button class="social-btn"><i class="fab fa-apple"></i></button>
        </div>
        <div class="auth-foot"><p>Demo: <strong>demo@quarcode.it</strong> / <strong>demo123</strong></p></div>
    </div></div>`;
}

function swAuth(mode, btn) {
    authMode = mode;
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('aTitle').textContent = mode === 'reg' ? 'Crea account' : 'Bentornato';
    document.getElementById('aSub').textContent = mode === 'reg' ? 'Registrati per accedere a tutto' : 'Accedi al tuo account';
    document.getElementById('nameG').style.display = mode === 'reg' ? 'block' : 'none';
    document.getElementById('aBtn').textContent = mode === 'reg' ? 'Registrati' : 'Accedi';
}

function doAuth(e) {
    e.preventDefault();
    const em = document.getElementById('aEmail').value.trim(), pw = document.getElementById('aPass').value, nm = document.getElementById('aName')?.value?.trim();
    const r = authMode === 'reg' ? DB.createUser(em, pw, nm) : DB.login(em, pw);
    if (r.err) return toast(r.err, 'err');
    toast(authMode === 'reg' ? 'Account creato!' : 'Accesso effettuato!', 'ok');
    updNav(); go('/dashboard');
}

function logout() { DB.logout(); updNav(); toast('Disconnesso', 'info'); go('/'); dropOn = false; document.getElementById('userDrop').classList.remove('show'); }

// ===================== GENERATOR =====================
function pGen() {
    const types = [
        { id:'url', ic:'fa-link', l:'URL' }, { id:'text', ic:'fa-font', l:'Testo' },
        { id:'wifi', ic:'fa-wifi', l:'WiFi' }, { id:'email', ic:'fa-envelope', l:'Email' },
        { id:'phone', ic:'fa-phone', l:'Telefono' }, { id:'sms', ic:'fa-comment', l:'SMS' },
        { id:'vcard', ic:'fa-address-card', l:'Contatto' }, { id:'social', ic:'fa-share-alt', l:'Social' }
    ];
    return `<div class="gen-page">
        <div class="gen-head"><h1>Generatore <span class="g">QR Code</span></h1><p>Crea il tuo QR personalizzato in pochi secondi</p></div>
        <div class="gen-layout">
            <div class="gen-panel">
                <h2><i class="fas fa-cog"></i> Configurazione</h2>
                <label style="font-size:.85rem;font-weight:600;color:var(--t2);display:block;margin-bottom:8px">Tipo</label>
                <div class="type-grid">${types.map(t => `<button class="type-btn ${t.id===selType?'active':''}" onclick="selType='${t.id}';this.parentElement.querySelectorAll('.type-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active');document.getElementById('cArea').innerHTML=inpHTML('${t.id}')"><i class="fas ${t.ic}"></i>${t.l}</button>`).join('')}</div>
                <div id="cArea">${inpHTML(selType)}</div>
                <div class="fg" style="margin-top:16px"><label>Titolo (opzionale)</label><input type="text" class="f-inp" id="qrTitle" placeholder="Es: Sito web aziendale"></div>
            </div>
            <div class="gen-panel">
                <h2><i class="fas fa-palette"></i> Stile</h2>
                <div class="color-row">
                    <div class="color-grp"><label>Colore QR</label><div class="color-wrap"><input type="color" id="qrFg" value="#6C5CE7" onchange="genQR()"><span id="fgH">#6C5CE7</span></div></div>
                    <div class="color-grp"><label>Sfondo</label><div class="color-wrap"><input type="color" id="qrBg" value="#ffffff" onchange="genQR()"><span id="bgH">#ffffff</span></div></div>
                </div>
                <div class="fg"><label>Dimensione: <span id="szV">256</span>px</label><input type="range" min="128" max="512" value="256" id="qrSz" style="width:100%;accent-color:var(--pri)" oninput="document.getElementById('szV').textContent=this.value"></div>
                <div class="fg"><label>Correzione Errori</label><div style="display:flex;gap:8px">${['L','M','Q','H'].map(l=>`<button class="type-btn ${l==='M'?'active':''}" onclick="selErr='${l}';this.parentElement.querySelectorAll('.type-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active');genQR()" style="flex:1;padding:8px;font-size:.8rem">${l}</button>`).join('')}</div></div>
                <div class="fg"><label style="font-size:.85rem;font-weight:600;color:var(--t2);display:block;margin-bottom:8px">Preset</label><div style="display:flex;gap:8px;flex-wrap:wrap">${[{n:'QuarCode',f:'#6C5CE7',b:'#ffffff'},{n:'Ocean',f:'#00CEC9',b:'#ffffff'},{n:'Rose',f:'#FD79A8',b:'#ffffff'},{n:'Night',f:'#dfe6e9',b:'#2d3436'}].map(p=>`<button class="btn btn-sm btn-sec" onclick="document.getElementById('qrFg').value='${p.f}';document.getElementById('qrBg').value='${p.b}';genQR()" style="font-size:.75rem"><span style="width:12px;height:12px;border-radius:50%;background:${p.f};display:inline-block;border:1px solid var(--brd)"></span> ${p.n}</button>`).join('')}</div></div>
            </div>
            <div class="preview-box">
                <div class="preview-head"><h2>Anteprima</h2><span style="font-size:.8rem;color:var(--t3)" id="qrSt">Inserisci i dati</span></div>
                <div class="preview-area"><div id="qrPreview"><p class="ph">Il tuo QR apparirà qui</p></div></div>
                <div class="dl-btns">
                    <button class="btn btn-pri" onclick="dlQR('png')"><i class="fas fa-download"></i> PNG</button>
                    <button class="btn btn-sec" onclick="dlQR('svg')"><i class="fas fa-download"></i> SVG</button>
                </div>
                <button class="btn btn-pri btn-lg" onclick="saveQR()" style="width:100%;margin-top:12px"><i class="fas fa-save"></i> Salva QR Code</button>
                ${!DB.isPro() ? `<div style="margin-top:12px;padding:12px;background:rgba(108,92,231,.1);border-radius:var(--r-md);text-align:center"><p style="font-size:.8rem;color:var(--t2)">${logged() ? `QR rimanenti: <strong>${5-DB.getQRs().length}/5</strong>` : 'Accedi per salvare e tracciare'}</p>${!logged()?`<button class="btn btn-sm btn-out" onclick="go('/auth')" style="margin-top:8px">Accedi Gratis</button>`:''}</div>` : ''}
            </div>
        </div>
    </div>`;
}

function initGen() { selType = 'url'; }

function inpHTML(type) {
    const m = {
        url: `<div class="fg"><label>URL</label><input type="url" class="f-inp" id="cUrl" placeholder="https://example.com" oninput="genQR()"></div>`,
        text: `<div class="fg"><label>Testo</label><textarea class="f-inp" id="cText" rows="3" placeholder="Testo..." oninput="genQR()" style="resize:vertical"></textarea></div>`,
        wifi: `<div class="fg"><label>SSID</label><input type="text" class="f-inp" id="cWifiS" placeholder="NomeWiFi" oninput="genQR()"></div><div class="fg"><label>Password</label><input type="text" class="f-inp" id="cWifiP" placeholder="Password" oninput="genQR()"></div><div class="fg"><label>Crittografia</label><select class="f-inp" id="cWifiE" onchange="genQR()"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Nessuna</option></select></div>`,
        email: `<div class="fg"><label>Email</label><input type="email" class="f-inp" id="cEmail" placeholder="nome@email.com" oninput="genQR()"></div><div class="fg"><label>Oggetto</label><input type="text" class="f-inp" id="cSubj" placeholder="Oggetto" oninput="genQR()"></div><div class="fg"><label>Messaggio</label><textarea class="f-inp" id="cMsg" rows="2" placeholder="Messaggio..." oninput="genQR()" style="resize:vertical"></textarea></div>`,
        phone: `<div class="fg"><label>Telefono</label><input type="tel" class="f-inp" id="cPhone" placeholder="+39 123 456 7890" oninput="genQR()"></div>`,
        sms: `<div class="fg"><label>Numero</label><input type="tel" class="f-inp" id="cSmsN" placeholder="+39 123 456 7890" oninput="genQR()"></div><div class="fg"><label>Messaggio</label><textarea class="f-inp" id="cSmsM" rows="2" placeholder="SMS..." oninput="genQR()" style="resize:vertical"></textarea></div>`,
        vcard: `<div class="fg"><label>Nome</label><input type="text" class="f-inp" id="cVcN" placeholder="Mario Rossi" oninput="genQR()"></div><div class="fg"><label>Azienda</label><input type="text" class="f-inp" id="cVcC" placeholder="Azienda Srl" oninput="genQR()"></div><div class="fg"><label>Telefono</label><input type="tel" class="f-inp" id="cVcP" placeholder="+39 123" oninput="genQR()"></div><div class="fg"><label>Email</label><input type="email" class="f-inp" id="cVcE" placeholder="email@azienda.com" oninput="genQR()"></div>`,
        social: `<div class="fg"><label>Platform</label><select class="f-inp" id="cSocP" onchange="genQR()"><option value="instagram">Instagram</option><option value="twitter">Twitter/X</option><option value="linkedin">LinkedIn</option><option value="facebook">Facebook</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option></select></div><div class="fg"><label>Username / URL</label><input type="text" class="f-inp" id="cSocU" placeholder="@username o URL" oninput="genQR()"></div>`
    };
    return m[type] || m.url;
}

function getContent() {
    const g = id => document.getElementById(id)?.value || '';
    switch (selType) {
        case 'url': return g('cUrl');
        case 'text': return g('cText');
        case 'wifi': { const s=g('cWifiS'),p=g('cWifiP'),e=g('cWifiE'); return s?`WIFI:T:${e};S:${s};P:${p};;`:''; }
        case 'email': { const t=g('cEmail'),s=g('cSubj'),m=g('cMsg'); return t?`mailto:${t}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(m)}`:''; }
        case 'phone': return g('cPhone')?`tel:${g('cPhone')}`:'';
        case 'sms': { const n=g('cSmsN'),m=g('cSmsM'); return n?`sms:${n}?body=${encodeURIComponent(m)}`:''; }
        case 'vcard': { const n=g('cVcN'),c=g('cVcC'),p=g('cVcP'),e=g('cVcE'); return n?`BEGIN:VCARD\nVERSION:3.0\nN:${n}\nORG:${c}\nTEL:${p}\nEMAIL:${e}\nEND:VCARD`:''; }
        case 'social': { const p=g('cSocP'),u=g('cSocU'); const urls={instagram:'https://instagram.com/',twitter:'https://x.com/',linkedin:'https://linkedin.com/in/',facebook:'https://facebook.com/',tiktok:'https://tiktok.com/@',youtube:'https://youtube.com/@'}; return u?(urls[p]||'')+u.replace(/^@/,''):''; }
    }
    return '';
}

function genQR() {
    const c = getContent(); if (!c) return;
    const fg = document.getElementById('qrFg').value, bg = document.getElementById('qrBg').value, sz = +document.getElementById('qrSz').value;
    document.getElementById('fgH').textContent = fg;
    document.getElementById('bgH').textContent = bg;
    const pr = document.getElementById('qrPreview'); pr.innerHTML = '';
    try { new QRCode(pr, { text: c, width: sz, height: sz, colorDark: fg, colorLight: bg, correctLevel: QRCode.CorrectLevel[selErr] }); document.getElementById('qrSt').textContent = 'Pronto!'; document.getElementById('qrSt').style.color = 'var(--ok)'; }
    catch { pr.innerHTML = '<p class="ph">Errore</p>'; }
}

function dlQR(fmt) {
    const pr = document.getElementById('qrPreview'), cv = pr.querySelector('canvas'), im = pr.querySelector('img');
    if (!cv && !im) return toast('Genera un QR prima!', 'err');
    const a = document.createElement('a');
    a.download = 'quarcode-' + Date.now() + '.' + fmt;
    a.href = cv ? cv.toDataURL('image/png') : im.src;
    a.click();
    toast(`${fmt.toUpperCase()} scaricato!`, 'ok');
}

function saveQR() {
    if (!logged()) { toast('Accedi per salvare!', 'info'); return go('/auth'); }
    const c = getContent(); if (!c) return toast('Inserisci i dati!', 'err');
    const qr = DB.createQR({ title: document.getElementById('qrTitle')?.value || 'QR Code', type: selType, content: c, fg: document.getElementById('qrFg').value, bg: document.getElementById('qrBg').value, size: +document.getElementById('qrSz').value, err: selErr });
    if (qr?.err) return toast(qr.err, 'err');
    toast('QR salvato nella dashboard!', 'ok');
    // Demo scan
    DB.addLog(qr.id, { country:'Italia', cc:'IT', dev:'mobile', browser:'Chrome', os:'Android', action:'scan' });
}

// ===================== DASHBOARD =====================
function pDash() {
    const u = DB.me(), qrs = DB.getQRs(), ts = qrs.reduce((s, q) => s + q.scans, 0);
    return `<div class="dash-page">
        <div class="dash-head"><div><h1>Ciao, ${u.name}!</h1><p style="color:var(--t3)">Panoramica dei tuoi QR codes</p></div><div class="acts"><button class="btn btn-pri" onclick="go('/generator')"><i class="fas fa-plus"></i> Nuovo QR</button></div></div>
        <div class="stat-grid">
            <div class="stat-card"><div class="stat-ico" style="background:rgba(108,92,231,.15);color:var(--pri-l)"><i class="fas fa-qrcode"></i></div><div class="stat-info"><h3>${qrs.length}</h3><p>QR Totali</p></div></div>
            <div class="stat-card"><div class="stat-ico" style="background:rgba(0,206,201,.15);color:var(--sec)"><i class="fas fa-eye"></i></div><div class="stat-info"><h3>${ts.toLocaleString()}</h3><p>Scansioni</p></div></div>
            <div class="stat-card"><div class="stat-ico" style="background:rgba(0,184,148,.15);color:var(--ok)"><i class="fas fa-check-circle"></i></div><div class="stat-info"><h3>${qrs.filter(q=>q.active).length}</h3><p>Attivi</p></div></div>
            <div class="stat-card"><div class="stat-ico" style="background:rgba(253,121,168,.15);color:var(--acc)"><i class="fas fa-crown"></i></div><div class="stat-info"><h3>${DB.isPro()?'Pro':'Free'}</h3><p>Piano</p></div></div>
        </div>
        <div class="toolbar">
            <div class="search"><i class="fas fa-search"></i><input placeholder="Cerca QR..." oninput="filterQR(this.value)"></div>
            <button class="filter-btn" onclick="sortQR('date')"><i class="fas fa-calendar"></i> Data</button>
            <button class="filter-btn" onclick="sortQR('scans')"><i class="fas fa-sort-amount-down"></i> Scansioni</button>
        </div>
        <div class="qr-grid" id="qrGrid">${qrs.length ? qrs.map(qrCard).join('') : '<div class="empty" style="grid-column:1/-1"><i class="fas fa-qrcode"></i><h3>Nessun QR Code</h3><p>Crea il tuo primo QR!</p><button class="btn btn-pri" onclick="go(\'/generator\')"><i class="fas fa-plus"></i> Crea QR</button></div>'}</div>
    </div>`;
}

function qrCard(q) {
    const d = new Date(q.created).toLocaleDateString('it-IT', { day:'numeric', month:'short', year:'numeric' });
    return `<div class="qr-card"><div class="qr-prev"><div style="width:120px;height:120px" id="qt_${q.id}"></div></div>
        <div class="qr-info"><h3>${q.title} <span class="qr-badge">${TL[q.type]||q.type}</span></h3><p style="font-size:.8rem;color:var(--t3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${q.content}</p></div>
        <div class="qr-meta"><span>${d}</span><span class="scans"><i class="fas fa-eye"></i> ${q.scans}</span></div>
        <div class="qr-acts">
            <button class="btn btn-pri btn-sm" onclick="event.stopPropagation();go('/qr/${q.id}')"><i class="fas fa-chart-bar"></i> Dettagli</button>
            <button class="btn btn-sec btn-sm" onclick="event.stopPropagation();editQR('${q.id}')"><i class="fas fa-edit"></i></button>
            <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();delQR('${q.id}')" style="color:var(--err)"><i class="fas fa-trash"></i></button>
        </div></div>`;
}

function initDash() {
    DB.getQRs().forEach(q => {
        const el = document.getElementById('qt_' + q.id);
        if (el) new QRCode(el, { text: q.content, width: 120, height: 120, colorDark: q.style.fg, colorLight: q.style.bg, correctLevel: QRCode.CorrectLevel[q.style.err || 'M'] });
    });
}

function filterQR(q) {
    const f = DB.getQRs().filter(x => x.title.toLowerCase().includes(q.toLowerCase()) || x.content.toLowerCase().includes(q.toLowerCase()));
    document.getElementById('qrGrid').innerHTML = f.length ? f.map(qrCard).join('') : '<div class="empty" style="grid-column:1/-1"><i class="fas fa-search"></i><h3>Nessun risultato</h3></div>';
    initDash();
}

function sortQR(by) {
    let q = DB.getQRs();
    if (by === 'scans') q.sort((a, b) => b.scans - a.scans);
    else q.sort((a, b) => new Date(b.created) - new Date(a.created));
    document.getElementById('qrGrid').innerHTML = q.map(qrCard).join('');
    initDash();
}

function editQR(id) {
    const q = DB.getQR(id); if (!q) return;
    openModal(`<div class="modal-head"><h2>Modifica QR</h2><button class="modal-close" onclick="closeModal()"><i class="fas fa-times"></i></button></div>
        <div class="fg"><label>Titolo</label><input type="text" class="f-inp" id="eTitle" value="${q.title}"></div>
        <div class="fg"><label>Contenuto</label><textarea class="f-inp" id="eContent" rows="3" style="resize:vertical">${q.content}</textarea></div>
        <div class="color-row">
            <div class="color-grp"><label>Colore QR</label><div class="color-wrap"><input type="color" id="eFg" value="${q.style.fg}"><span>${q.style.fg}</span></div></div>
            <div class="color-grp"><label>Sfondo</label><div class="color-wrap"><input type="color" id="eBg" value="${q.style.bg}"><span>${q.style.bg}</span></div></div>
        </div>
        <button class="btn btn-pri" style="width:100%;margin-top:8px" onclick="saveEdit('${id}')"><i class="fas fa-save"></i> Salva</button>`);
}

function saveEdit(id) {
    DB.updateQR(id, { title: document.getElementById('eTitle').value, content: document.getElementById('eContent').value, style: { ...DB.getQR(id).style, fg: document.getElementById('eFg').value, bg: document.getElementById('eBg').value } });
    closeModal(); toast('QR aggiornato!', 'ok'); go('/dashboard');
}

function delQR(id) {
    openModal(`<div class="modal-head"><h2>Elimina QR?</h2><button class="modal-close" onclick="closeModal()"><i class="fas fa-times"></i></button></div>
        <p style="color:var(--t2);margin-bottom:24px">Azione irreversibile. Tutti i dati di scansione verranno persi.</p>
        <div style="display:flex;gap:12px"><button class="btn btn-sec" style="flex:1" onclick="closeModal()">Annulla</button><button class="btn btn-err" style="flex:1" onclick="DB.deleteQR('${id}');closeModal();toast('Eliminato','info');go('/dashboard')"><i class="fas fa-trash"></i> Elimina</button></div>`);
}

// ===================== DETAIL =====================
function pDetail(id) {
    const q = DB.getQR(id); if (!q) return '<div style="padding:60px;text-align:center"><h2>QR non trovato</h2></div>';
    const d = new Date(q.created).toLocaleDateString('it-IT', { day:'numeric', month:'long', year:'numeric' });
    return `<div class="det-page">
        <div class="det-head"><button class="back-btn" onclick="go('/dashboard')"><i class="fas fa-arrow-left"></i></button><div class="det-title"><h1>${q.title}</h1><p>${TL[q.type]} &bull; ${d}</p></div><div class="det-acts"><button class="btn btn-sec btn-sm" onclick="editQR('${q.id}')"><i class="fas fa-edit"></i></button></div></div>
        <div class="ana-grid">
            <div class="ana-card"><h3><i class="fas fa-eye"></i> Scansioni Totali</h3><div style="font-size:2.5rem;font-weight:800">${q.scans}</div></div>
            <div class="ana-card"><h3><i class="fas fa-link"></i> Contenuto</h3><p style="font-family:monospace;font-size:.85rem;color:var(--t2);word-break:break-all;padding:12px;background:var(--inp);border-radius:var(--r-sm);margin-top:8px">${q.content}</p><div style="margin-top:12px"><button class="btn btn-sm btn-sec" onclick="navigator.clipboard.writeText('${q.content.replace(/'/g,"\\'")}');toast('Copiato!','ok')"><i class="fas fa-copy"></i> Copia</button></div></div>
            <div class="ana-card"><h3><i class="fas fa-chart-line"></i> Ultimi 7 giorni</h3><div class="chart-box"><canvas id="chLine"></canvas></div></div>
            <div class="ana-card"><h3><i class="fas fa-mobile-alt"></i> Dispositivi</h3><div class="chart-box"><canvas id="chDev"></canvas></div></div>
            <div class="ana-card"><h3><i class="fas fa-globe-americas"></i> Paesi</h3><div id="cList"><p style="color:var(--t3);text-align:center;padding:20px">Nessun dato</p></div></div>
            <div class="ana-card"><h3><i class="fas fa-globe"></i> Browser</h3><div class="chart-box"><canvas id="chBr"></canvas></div></div>
            <div class="ana-card full"><h3><i class="fas fa-list"></i> Ultime Scansioni</h3><div style="overflow-x:auto"><table class="logs-tbl"><thead><tr><th>Data</th><th>Paese</th><th>Dispositivo</th><th>Browser</th><th>Azione</th></tr></thead><tbody id="logsBody"><tr><td colspan="5" style="text-align:center;color:var(--t3);padding:20px">Nessun log</td></tr></tbody></table></div></div>
        </div>
    </div>`;
}

function initDetail(id) {
    const a = DB.analytics(id); if (!a) return;

    // Line chart
    new Chart(document.getElementById('chLine'), {
        type:'line', data:{ labels:a.last7.map(d=>d.label), datasets:[{ label:'Scansioni', data:a.last7.map(d=>d.count), borderColor:'#6C5CE7', backgroundColor:'rgba(108,92,231,.1)', fill:true, tension:.4, pointBackgroundColor:'#6C5CE7', pointBorderColor:'#fff', pointBorderWidth:2, pointRadius:5 }] },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ y:{beginAtZero:true,grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'#888'}}, x:{grid:{display:false},ticks:{color:'#888'}} } }
    });

    // Devices doughnut
    new Chart(document.getElementById('chDev'), {
        type:'doughnut', data:{ labels:Object.keys(a.devs).map(d=>d[0].toUpperCase()+d.slice(1)), datasets:[{ data:Object.values(a.devs), backgroundColor:['#6C5CE7','#00CEC9','#FD79A8'], borderWidth:0, hoverOffset:8 }] },
        options:{ responsive:true, maintainAspectRatio:false, cutout:'65%', plugins:{legend:{position:'bottom',labels:{color:'#888',padding:16,usePointStyle:true}}} }
    });

    // Browsers bar
    const bc = ['#6C5CE7','#00CEC9','#FD79A8','#FDCB6E','#00b894'];
    new Chart(document.getElementById('chBr'), {
        type:'bar', data:{ labels:Object.keys(a.br), datasets:[{ data:Object.values(a.br), backgroundColor:bc.slice(0,Object.keys(a.br).length), borderRadius:8, barThickness:36 }] },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ y:{beginAtZero:true,grid:{color:'rgba(255,255,255,.05)'},ticks:{color:'#888'}}, x:{grid:{display:false},ticks:{color:'#888'}} } }
    });

    // Countries
    const cl = document.getElementById('cList');
    if (a.countries.length) {
        cl.innerHTML = '<ul class="c-list">' + a.countries.map(c => `<li><div style="width:100%"><div class="c-info" style="display:flex;justify-content:space-between"><div style="display:flex;align-items:center;gap:10px"><span class="c-flag">${F[c.code]||'🌍'}</span><span class="c-name">${c.name}</span></div><span class="c-pct">${c.pct}%</span></div><div class="c-bar"><div class="c-bar-fill" style="width:${c.pct}%"></div></div></div></li>`).join('') + '</ul>';
    }

    // Logs table
    const lb = document.getElementById('logsBody');
    if (a.logs.length) {
        lb.innerHTML = a.logs.map(l => {
            const dt = new Date(l.ts);
            return `<tr><td>${dt.toLocaleDateString('it-IT',{day:'2-digit',month:'short'})} ${dt.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}</td><td>${F[l.cc]||'🌍'} ${l.country}</td><td><span class="dev-badge ${l.dev}"><i class="fas ${DI[l.dev]||'fa-question'}"></i> ${l.dev}</span></td><td>${l.browser}</td><td style="text-transform:capitalize">${l.action}</td></tr>`;
        }).join('');
    }
}

// ===================== SETTINGS =====================
function pSettings() {
    const u = DB.me();
    return `<div class="set-page">
        <h1>Impostazioni</h1>
        <div class="set-sec"><h3>Profilo</h3>
            <div class="set-row"><div class="lbl"><p>Nome</p></div><input type="text" class="f-inp" value="${u.name}" style="width:200px" id="sName"></div>
            <div class="set-row"><div class="lbl"><p>Email</p></div><input type="email" class="f-inp" value="${u.email}" style="width:200px" disabled></div>
            <div style="padding-top:12px"><button class="btn btn-pri btn-sm" onclick="DB.updateUser(DB.me().id,{name:document.getElementById('sName').value,avatar:document.getElementById('sName').value[0].toUpperCase()});updNav();toast('Salvato!','ok')">Salva</button></div>
        </div>
        <div class="set-sec"><h3>Piano</h3>
            <div class="set-row"><div class="lbl"><p>Attuale</p></div><span style="font-weight:700;color:${DB.isPro()?'var(--ok)':'var(--t3)'}">${DB.isPro()?'Pro ✓':'Free'}</span></div>
            ${!DB.isPro()?`<div style="padding-top:12px"><button class="btn btn-pri btn-sm" onclick="go('/pricing')"><i class="fas fa-crown"></i> Passa a Pro</button></div>`:`<div class="set-row"><div class="lbl"><p>Scade il</p></div><span>${new Date(u.expiry).toLocaleDateString('it-IT')}</span></div><div style="padding-top:12px"><button class="btn btn-sec btn-sm" onclick="Pricing.cancelSub()"><i class="fas fa-times"></i> Cancella Abbonamento</button></div>`}
        </div>
        <div class="set-sec"><h3>Aspetto</h3>
            <div class="set-row"><div class="lbl"><p>Modalità Scura</p></div><div class="toggle ${document.documentElement.getAttribute('data-theme')==='dark'?'on':''}" onclick="toggleTheme();this.classList.toggle('on')"></div></div>
        </div>
        <div class="set-sec" style="border-color:rgba(225,112,85,.3)"><h3 style="color:var(--err)">Zona Pericolo</h3>
            <div class="set-row"><div class="lbl"><p>Elimina Account</p><p style="font-size:.75rem;color:var(--err)">Irreversibile</p></div><button class="btn btn-sm btn-err" onclick="toast('In arrivo','info')">Elimina</button></div>
        </div>
    </div>`;
}

function p404() {
    return `<div style="min-height:calc(100vh - 140px);display:flex;align-items:center;justify-content:center;text-align:center;padding:60px 24px"><div><h1 style="font-size:6rem;font-weight:900">404</h1><h2 style="margin:16px 0 8px">Pagina non trovata</h2><p style="color:var(--t2);margin-bottom:24px">La pagina non esiste.</p><button class="btn btn-pri" onclick="go('/')"><i class="fas fa-home"></i> Home</button></div></div>`;
}
