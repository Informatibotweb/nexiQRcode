/* QuarCode - db.js  (localStorage database) */

const DB = {
    K: 'qc_',

    init() {
        if (this.g('init')) return;
        this.s('init', 1);
        this.s('users', []);
        this.s('qrs', []);
        this.s('logs', []);
        this.s('cur', null);
        this._seed();
    },

    g(k) { try { return JSON.parse(localStorage.getItem(this.K + k)); } catch { return null; } },
    s(k, v) { localStorage.setItem(this.K + k, JSON.stringify(v)); },

    /* ---- USERS ---- */
    getUsers() { return this.g('users') || []; },

    createUser(email, pass, name) {
        const u = this.getUsers();
        if (u.find(x => x.email === email)) return { err: 'Email già registrata' };
        const user = {
            id: 'u_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            email, name: name || email.split('@')[0],
            pass: this._h(pass), plan: 'free', expiry: null,
            created: new Date().toISOString(), avatar: (name || email)[0].toUpperCase()
        };
        u.push(user); this.s('users', u);
        return { user: this._safe(user) };
    },

    login(email, pass) {
        const user = this.getUsers().find(x => x.email === email && x.pass === this._h(pass));
        if (!user) return { err: 'Email o password errata' };
        this.s('cur', user.id);
        return { user: this._safe(user) };
    },

    me() {
        const id = this.g('cur'); if (!id) return null;
        const u = this.getUsers().find(x => x.id === id);
        return u ? this._safe(u) : null;
    },

    logged() { return !!this.me(); },

    isPro() {
        const u = this.me(); if (!u) return false;
        if (u.plan === 'pro') {
            if (u.expiry && new Date(u.expiry) < new Date()) {
                this.updateUser(u.id, { plan: 'free', expiry: null });
                return false;
            }
            return true;
        }
        return false;
    },

    updateUser(id, upd) {
        const u = this.getUsers(); const i = u.findIndex(x => x.id === id);
        if (i < 0) return false;
        u[i] = { ...u[i], ...upd }; this.s('users', u);
        return true;
    },

    logout() { this.s('cur', null); },

    /* ---- QR CODES ---- */
    getQRs() { const u = this.me(); if (!u) return []; return (this.g('qrs') || []).filter(q => q.uid === u.id); },
    getQR(id) { return (this.g('qrs') || []).find(q => q.id === id); },

    createQR(d) {
        const u = this.me(); if (!u) return null;
        if (!this.isPro() && this.getQRs().length >= 5)
            return { err: 'Limite 5 QR raggiunto. Passa a Pro!' };

        const qr = {
            id: 'q_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            uid: u.id, title: d.title || 'QR Code', type: d.type || 'url',
            content: d.content || '', style: {
                fg: d.fg || '#000000', bg: d.bg || '#ffffff',
                size: d.size || 256, err: d.err || 'M'
            },
            scans: 0, created: new Date().toISOString(),
            updated: new Date().toISOString(), active: true
        };
        const q = this.g('qrs') || []; q.push(qr); this.s('qrs', q);
        return qr;
    },

    updateQR(id, upd) {
        const q = this.g('qrs') || []; const i = q.findIndex(x => x.id === id);
        if (i < 0) return false;
        q[i] = { ...q[i], ...upd, updated: new Date().toISOString() };
        this.s('qrs', q); return true;
    },

    deleteQR(id) {
        this.s('qrs', (this.g('qrs') || []).filter(q => q.id !== id));
        this.s('logs', (this.g('logs') || []).filter(l => l.qid !== id));
    },

    /* ---- SCAN LOGS ---- */
    getLogs(qid) { return (this.g('logs') || []).filter(l => l.qid === qid).sort((a, b) => new Date(b.ts) - new Date(a.ts)); },

    addLog(qid, d) {
        const log = {
            id: 'l_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            qid, country: d.country || 'Italia', cc: d.cc || 'IT',
            dev: d.dev || 'desktop', browser: d.browser || 'Chrome',
            os: d.os || 'Windows', action: d.action || 'scan',
            ts: new Date().toISOString()
        };
        const l = this.g('logs') || []; l.push(log); this.s('logs', l);
        const qr = this.getQR(qid);
        if (qr) this.updateQR(qid, { scans: qr.scans + 1 });
        return log;
    },

    analytics(qid) {
        const logs = this.getLogs(qid);
        if (!logs.length) return null;

        // Countries
        const cc = {};
        logs.forEach(l => { if (!cc[l.cc]) cc[l.cc] = { name: l.country, code: l.cc, n: 0 }; cc[l.cc].n++; });
        const tot = logs.length;
        const countries = Object.values(cc)
            .map(c => ({ ...c, pct: ((c.n / tot) * 100).toFixed(1) }))
            .sort((a, b) => b.n - a.n).filter(c => c.pct > 0);

        // Devices
        const devs = { desktop: 0, mobile: 0, tablet: 0 };
        logs.forEach(l => { devs[l.dev] = (devs[l.dev] || 0) + 1; });

        // Browsers
        const br = {}; logs.forEach(l => { br[l.browser] = (br[l.browser] || 0) + 1; });

        // Last 7 days
        const last7 = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            const ds = d.toISOString().split('T')[0];
            last7.push({
                date: ds,
                label: d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' }),
                count: logs.filter(l => l.ts.startsWith(ds)).length
            });
        }

        // Actions
        const act = {}; logs.forEach(l => { act[l.action] = (act[l.action] || 0) + 1; });

        return { total: tot, countries, devs, br, last7, act, logs: logs.slice(0, 50) };
    },

    /* ---- HELPERS ---- */
    _h(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0; } return 'x' + Math.abs(h).toString(36); },
    _safe(u) { const { pass, ...s } = u; return s; },

    _seed() {
        const demo = {
            id: 'u_demo', email: 'demo@quarcode.it', name: 'Demo User',
            pass: this._h('demo123'), plan: 'pro',
            expiry: new Date(Date.now() + 365 * 86400000).toISOString(),
            created: new Date(Date.now() - 30 * 86400000).toISOString(), avatar: 'D'
        };

        const C = [
            { n: 'Italia', c: 'IT' }, { n: 'Germania', c: 'DE' }, { n: 'Francia', c: 'FR' },
            { n: 'Spagna', c: 'ES' }, { n: 'USA', c: 'US' }, { n: 'Regno Unito', c: 'GB' }, { n: 'Brasile', c: 'BR' }
        ];
        const devs = ['desktop', 'mobile', 'mobile', 'desktop', 'mobile', 'tablet'];
        const brs = ['Chrome', 'Safari', 'Firefox', 'Edge'];
        const oss = ['Windows', 'iOS', 'Android', 'macOS'];

        const qrs = [
            { id: 'q_d1', uid: 'u_demo', title: 'Sito Web', type: 'url', content: 'https://example.com', style: { fg: '#6C5CE7', bg: '#fff', size: 256, err: 'M' }, scans: 342, created: new Date(Date.now() - 20 * 86400000).toISOString(), updated: new Date().toISOString(), active: true },
            { id: 'q_d2', uid: 'u_demo', title: 'Menu Ristorante', type: 'url', content: 'https://example.com/menu', style: { fg: '#00CEC9', bg: '#fff', size: 256, err: 'M' }, scans: 187, created: new Date(Date.now() - 15 * 86400000).toISOString(), updated: new Date().toISOString(), active: true },
            { id: 'q_d3', uid: 'u_demo', title: 'WiFi Ufficio', type: 'wifi', content: 'WIFI:T:WPA;S:Ufficio5G;P:Pass123;;', style: { fg: '#FD79A8', bg: '#fff', size: 256, err: 'L' }, scans: 89, created: new Date(Date.now() - 10 * 86400000).toISOString(), updated: new Date().toISOString(), active: true }
        ];

        const logs = [];
        qrs.forEach(qr => {
            for (let i = 0; i < Math.min(qr.scans, 40); i++) {
                const c = C[Math.floor(Math.random() * C.length)];
                const d = new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000);
                d.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
                logs.push({
                    id: `l_${qr.id}_${i}`, qid: qr.id, country: c.n, cc: c.c,
                    dev: devs[Math.floor(Math.random() * devs.length)],
                    browser: brs[Math.floor(Math.random() * brs.length)],
                    os: oss[Math.floor(Math.random() * oss.length)],
                    action: ['download', 'visit', 'save'][Math.floor(Math.random() * 3)],
                    ts: d.toISOString()
                });
            }
        });

        this.s('users', [demo]);
        this.s('qrs', qrs);
        this.s('logs', logs);
    }
};

DB.init();
