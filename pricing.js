/* QuarCode - pricing.js  (country pricing + Stripe payments) */

const Pricing = {
    BASE_MO: 4,    // EUR/mese
    BASE_YR: 39,   // EUR/anno

    // Multiplicatori e valute per paese
    R: {
        'IT':{ n:'Italia',      cu:'EUR', s:'€',  m:1.0,   f:'🇮🇹' },
        'DE':{ n:'Germania',    cu:'EUR', s:'€',  m:1.0,   f:'🇩🇪' },
        'FR':{ n:'Francia',     cu:'EUR', s:'€',  m:1.0,   f:'🇫🇷' },
        'ES':{ n:'Spagna',      cu:'EUR', s:'€',  m:1.0,   f:'🇪🇸' },
        'PT':{ n:'Portogallo',  cu:'EUR', s:'€',  m:1.0,   f:'🇵🇹' },
        'NL':{ n:'Paesi Bassi', cu:'EUR', s:'€',  m:1.05,  f:'🇳🇱' },
        'BE':{ n:'Belgio',      cu:'EUR', s:'€',  m:1.0,   f:'🇧🇪' },
        'AT':{ n:'Austria',     cu:'EUR', s:'€',  m:1.0,   f:'🇦🇹' },
        'IE':{ n:'Irlanda',     cu:'EUR', s:'€',  m:1.05,  f:'🇮🇪' },
        'GR':{ n:'Grecia',      cu:'EUR', s:'€',  m:0.95,  f:'🇬🇷' },
        'US':{ n:'USA',         cu:'USD', s:'$',  m:1.05,  f:'🇺🇸' },
        'GB':{ n:'UK',          cu:'GBP', s:'£',  m:0.85,  f:'🇬🇧' },
        'CA':{ n:'Canada',      cu:'CAD', s:'C$', m:1.45,  f:'🇨🇦' },
        'AU':{ n:'Australia',   cu:'AUD', s:'A$', m:1.65,  f:'🇦🇺' },
        'CH':{ n:'Svizzera',    cu:'CHF', s:'CHF',m:1.0,   f:'🇨🇭' },
        'SE':{ n:'Svezia',      cu:'SEK', s:'kr', m:11.5,  f:'🇸🇪' },
        'NO':{ n:'Norvegia',    cu:'NOK', s:'kr', m:11.0,  f:'🇳🇴' },
        'DK':{ n:'Danimarca',   cu:'DKK', s:'kr', m:7.4,   f:'🇩🇰' },
        'BR':{ n:'Brasile',     cu:'BRL', s:'R$', m:5.2,   f:'🇧🇷' },
        'MX':{ n:'Messico',     cu:'MXN', s:'MX$',m:18.5,  f:'🇲🇽' },
        'AR':{ n:'Argentina',   cu:'ARS', s:'AR$',m:950,   f:'🇦🇷' },
        'JP':{ n:'Giappone',    cu:'JPY', s:'¥',  m:155,   f:'🇯🇵' },
        'KR':{ n:'Corea Sud',   cu:'KRW', s:'₩',  m:1450,  f:'🇰🇷' },
        'CN':{ n:'Cina',        cu:'CNY', s:'¥',  m:7.8,   f:'🇨🇳' },
        'IN':{ n:'India',       cu:'INR', s:'₹',  m:90,    f:'🇮🇳' },
        'SG':{ n:'Singapore',   cu:'SGD', s:'S$', m:1.45,  f:'🇸🇬' },
        'RU':{ n:'Russia',      cu:'RUB', s:'₽',  m:95,    f:'🇷🇺' },
        'TR':{ n:'Turchia',     cu:'TRY', s:'₺',  m:32,    f:'🇹🇷' },
        'ZA':{ n:'Sudafrica',   cu:'ZAR', s:'R',  m:19,    f:'🇿🇦' },
        'PL':{ n:'Polonia',     cu:'PLN', s:'zł', m:4.3,   f:'🇵🇱' },
        'CZ':{ n:'Cechi',       cu:'CZK', s:'Kč', m:24,    f:'🇨🇿' },
        'HU':{ n:'Ungheria',    cu:'HUF', s:'Ft', m:390,   f:'🇭🇺' },
        'RO':{ n:'Romania',     cu:'RON', s:'lei',m:4.95,  f:'🇷🇴' },
        'UA':{ n:'Ucraina',     cu:'UAH', s:'₴',  m:41,    f:'🇺🇦' },
        'IL':{ n:'Israele',     cu:'ILS', s:'₪',  m:3.8,   f:'🇮🇱' },
        'SA':{ n:'Arabia Saud', cu:'SAR', s:'SR', m:3.95,  f:'🇸🇦' },
        'AE':{ n:'Emirati',     cu:'AED', s:'د.إ',m:3.9,   f:'🇦🇪' },
        'NG':{ n:'Nigeria',     cu:'NGN', s:'₦',  m:1600,  f:'🇳🇬' },
        'EG':{ n:'Egitto',      cu:'EGP', s:'E£', m:48,    f:'🇪🇬' },
        'NZ':{ n:'NZ',          cu:'NZD', s:'NZ$',m:1.75,  f:'🇳🇿' },
        'FI':{ n:'Finlandia',   cu:'EUR', s:'€',  m:1.0,   f:'🇫🇮' },
    },

    country: null,

    async detect() {
        const c = DB.g('country');
        if (c && c.ts > Date.now() - 7 * 86400000) { this.country = c.code; return c.code; }
        try {
            const r = await fetch('https://ipapi.co/json/');
            if (r.ok) { const d = await r.json(); this.country = d.country_code || 'IT'; DB.s('country', { code: this.country, ts: Date.now() }); return this.country; }
        } catch {}
        this.country = 'IT'; return 'IT';
    },

    get(code) { return this.R[code || this.country || 'IT'] || this.R['IT']; },

    monthly(code) {
        const c = this.get(code);
        const p = Math.round(this.BASE_MO * c.m * 100) / 100;
        return { p, cur: c.cu, sym: c.s, c };
    },

    yearly(code) {
        const c = this.get(code);
        const p = Math.round(this.BASE_YR * c.m * 100) / 100;
        const mo = Math.round((p / 12) * 100) / 100;
        return { p, mo, cur: c.cu, sym: c.s, c };
    },

    fmt(p, s) { return p >= 1000 ? `${s}${Math.round(p).toLocaleString()}` : `${s}${p.toFixed(2)}`; },

    savings() { return Math.round((1 - this.BASE_YR / (this.BASE_MO * 12)) * 100); },

    /* ============================================
       STRIPE INTEGRATION
       ============================================
       Per attivare i pagamenti reali:

       1. Crea un account Stripe (stripe.com)
       2. Crea un Product "QuarCode Pro" con price ricorrente
       3. Inserisci le chiavi qui sotto
       4. Deploy un piccolo backend (Vercel/Cloudflare Worker)
          che crea Checkout Sessions

       Le chiavi qui sotto sono di TEST (sandbox).
       Sostituiscile con le tue chiavi live prima del lancio.
    ============================================ */

    STRIPE_PK: 'pk_test_TYooMQauvdEDq54NiTphI7jx', // Demo key - sostituire

    // Price IDs dal tuo dashboard Stripe
    PRICE_IDS: {
        monthly: 'price_XXXX',  // Sostituire con il tuo Price ID mensile
        yearly: 'price_YYYY'   // Sostituire con il tuo Price ID annuale
    },

    // URL del tuo backend per creare Checkout Session
    // Opzioni: Vercel Function, Cloudflare Worker, AWS Lambda, ecc.
    CHECKOUT_URL: 'https://tuo-backend.vercel.app/api/checkout', // Sostituire

    async startCheckout(plan) {
        if (!DB.logged()) { go('/auth'); return; }

        const priceId = plan === 'yearly' ? this.PRICE_IDS.yearly : this.PRICE_IDS.monthly;

        // --- MODALITÀ REALE (decommentare quando il backend e' pronto) ---
        // try {
        //     const res = await fetch(this.CHECKOUT_URL, {
        //         method: 'POST',
        //         headers: { 'Content-Type': 'application/json' },
        //         body: JSON.stringify({
        //             priceId,
        //             userId: DB.me().id,
        //             email: DB.me().email,
        //             successUrl: window.location.origin + '#/dashboard?upgraded=1',
        //             cancelUrl: window.location.origin + '#/pricing'
        //         })
        //     });
        //     const data = await res.json();
        //     if (data.url) window.location.href = data.url;
        // } catch (e) {
        //     toast('Errore nel pagamento. Riprova.', 'err');
        // }

        // --- MODALITÀ DEMO (rimuovere quando Stripe e' attivo) ---
        toast('Pagamento in elaborazione...', 'info');
        setTimeout(() => {
            const user = DB.me();
            DB.updateUser(user.id, {
                plan: 'pro',
                expiry: new Date(Date.now() + 30 * 86400000).toISOString()
            });
            toast('Pro attivato! Benvenuto!', 'ok');
            go('/dashboard');
        }, 1500);
    },

    cancelSub() {
        // In produzione: reindirizza al portale客户 Stripe
        // window.location.href = `https://billing.stripe.com/p/login/${STRIPE_PORTAL_SESSION}`;
        DB.updateUser(DB.me().id, { plan: 'free', expiry: null });
        toast('Abbonamento cancellato', 'info');
        go('/settings');
    }
};

// Auto-detect country on load
Pricing.detect();
