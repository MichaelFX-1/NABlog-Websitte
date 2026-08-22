const cfg = (window.NABLOG_CONFIG || {});
const SUPABASE_URL = cfg.SUPABASE_URL || "";
const SUPABASE_PUBLISHABLE_KEY = cfg.SUPABASE_PUBLISHABLE_KEY || "";
const now = () => new Date().toISOString();
const id = () => (crypto?.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
const demoArticles = [
    { id: "a1", slug: "evolving-landscape-of-arbitration-in-nigeria", title: "The Evolving Landscape of Arbitration in Nigeria", excerpt: "A practical review of recent developments shaping commercial arbitration, enforcement and dispute resolution in Nigeria.", category: "Arbitration Law", author: "NABlog Editorial Team", image: "/assets/hero-bg.jpg", views_count: 842, featured: true, published: true, created_at: "2026-07-18T10:00:00Z", updated_at: "2026-07-18T10:00:00Z", content: "Nigeria's arbitration landscape continues to evolve through legislation, judicial decisions and institutional practice. This preview article demonstrates the NABlog publishing experience inside SPCK Live Preview." },
    { id: "a2", slug: "international-arbitration-african-perspective", title: "International Arbitration: An African Perspective", excerpt: "Key considerations for counsel and businesses navigating cross-border arbitration involving African parties.", category: "International Arbitration", author: "Jeremiah K. Anabuike", image: "/assets/executive-board.jpg", views_count: 621, featured: true, published: true, created_at: "2026-07-09T10:00:00Z", updated_at: "2026-07-09T10:00:00Z", content: "Cross-border arbitration requires careful attention to seat, governing law, procedure and enforcement. NABlog brings these issues into a practical research format." },
    { id: "a3", slug: "adr-and-commercial-disputes", title: "ADR Strategies for Modern Commercial Disputes", excerpt: "How mediation, negotiation and arbitration can be combined to resolve complex commercial disputes efficiently.", category: "ADR", author: "Juliana C. Eze", image: "/assets/nablog-logo.jpg", views_count: 487, featured: false, published: true, created_at: "2026-06-28T10:00:00Z", updated_at: "2026-06-28T10:00:00Z", content: "Alternative dispute resolution offers flexible pathways for businesses seeking efficient and confidential outcomes." },
    { id: "a4", slug: "construction-arbitration-in-nigeria", title: "Construction Arbitration in Nigeria: Practical Issues", excerpt: "A guide to recurring procedural and contractual issues in construction-related arbitration.", category: "Construction Arbitration", author: "Gloria C. Irogbuisi", image: null, views_count: 319, featured: false, published: true, created_at: "2026-06-14T10:00:00Z", updated_at: "2026-06-14T10:00:00Z", content: "Construction disputes often involve technical evidence, delay claims and contractual interpretation." },
    { id: "a5", slug: "oil-and-gas-dispute-resolution", title: "Oil & Gas Dispute Resolution", excerpt: "Understanding arbitration and other dispute-resolution mechanisms in Nigeria's energy sector.", category: "Oil & Gas Arbitration", author: "Eden Udoh", image: null, views_count: 274, featured: false, published: true, created_at: "2026-05-30T10:00:00Z", updated_at: "2026-05-30T10:00:00Z", content: "Energy-sector disputes require a strong understanding of contracts, regulatory frameworks and arbitral procedure." }
];
const demoCategories = [
    { id: "c1", name: "Arbitration Law", slug: "arbitration-law", description: "Core Nigerian arbitration law, procedure and jurisprudence.", created_at: now(), updated_at: now() },
    { id: "c2", name: "International Arbitration", slug: "international-arbitration", description: "Cross-border arbitration, seats, enforcement and comparative practice.", created_at: now(), updated_at: now() },
    { id: "c3", name: "ADR", slug: "adr", description: "Mediation, negotiation and alternative dispute resolution practice.", created_at: now(), updated_at: now() },
    { id: "c4", name: "Construction Arbitration", slug: "construction-arbitration", description: "Construction claims, delay, contracts and technical disputes.", created_at: now(), updated_at: now() },
    { id: "c5", name: "Oil & Gas Arbitration", slug: "oil-gas-arbitration", description: "Dispute resolution issues in Nigeria's energy sector.", created_at: now(), updated_at: now() },
    { id: "c6", name: "Technology", slug: "technology", description: "Technology, digital commerce and emerging dispute-resolution questions.", created_at: now(), updated_at: now() }
];
const demoProfiles = [
    { user_id: "u1", username: "jeremiah", display_name: "Jeremiah K. Anabuike", bio: "Editor-in-Chief / Legal Coordinator", avatar_url: "/assets/team/jeremiah.jpg" },
    { user_id: "u2", username: "juliana", display_name: "Juliana C. Eze", bio: "Editor-in-Chief / Legal Coordinator 2", avatar_url: "/assets/team/juliana.jpg" },
    { user_id: "u3", username: "gloria", display_name: "Gloria C. Irogbuisi", bio: "Managing Editor", avatar_url: "/assets/team/gloria.jpg" },
    { user_id: "u4", username: "eden", display_name: "Eden Udoh", bio: "Managing Editor 2", avatar_url: "/assets/team/eden.jpg" },
    { user_id: "u5", username: "salami", display_name: "Salami O. Olamide", bio: "Section Editor", avatar_url: "/assets/team/salami.jpg" },
    { user_id: "u6", username: "roland", display_name: "Roland Godsent", bio: "Section Editor 2", avatar_url: "/assets/team/roland.jpg" }
];
const demoRoles = demoProfiles.map((p, i) => ({ user_id: p.user_id, role: i === 0 ? "admin" : "arbitrator" }));
const demoPosts = [{ id: "p1", author_id: "u1", content: "Welcome to NABlog — a structured home for Nigerian and African arbitration intelligence.", type: "post", media_url: null, media_urls: null, gif_url: null, created_at: "2026-08-10T10:00:00Z", updated_at: "2026-08-10T10:00:00Z" }, { id: "p2", author_id: "u2", content: "New research on international arbitration is now available on NABlog.", type: "article", media_url: null, media_urls: null, gif_url: null, created_at: "2026-08-08T10:00:00Z", updated_at: "2026-08-08T10:00:00Z" }];
function localStore() {
    const tables = { articles: [...demoArticles], categories: [...demoCategories], profiles: [...demoProfiles], user_roles: [...demoRoles], posts: [...demoPosts], comments: [], post_comments: [], post_likes: [], post_reposts: [], bookmarks: [], cases: [], case_files: [], category_materials: [], notifications: [], reactions: [], messages: [], trust_scores: [], contact_submissions: [], newsletter_subscriptions: [], audit_logs: [] };
    const data = { tables };
    function table(name) { if (!data.tables[name])
        data.tables[name] = []; return data.tables[name]; }
    class Query {
        constructor(name) { this.name = name; this.rows = table(name); this.filters = []; this.orders = []; this.limitN = null; this.action = "select"; this.payload = null; this.columns = "*"; }
        select(columns = "*") { this.columns = columns; return this; }
        eq(k, v) { this.filters.push(r => r?.[k] === v); return this; }
        neq(k, v) { this.filters.push(r => r?.[k] !== v); return this; }
        in(k, vals) { this.filters.push(r => vals.includes(r?.[k])); return this; }
        or(expr) { const parts = String(expr).split(",").map(s => s.trim()).filter(Boolean); this.filters.push(r => parts.some(part => { const m = part.match(/^([\w]+)\.ilike\.%(.+)%$/); return m && String(r?.[m[1]] ?? "").toLowerCase().includes(m[2].toLowerCase()); })); return this; }
        order(k, { ascending = true } = {}) { this.orders.push({ k, ascending }); return this; }
        limit(n) { this.limitN = n; return this; }
        insert(payload) { this.action = "insert"; this.payload = Array.isArray(payload) ? payload : [payload]; return this; }
        update(payload) { this.action = "update"; this.payload = payload; return this; }
        delete() { this.action = "delete"; return this; }
        _result(singleMode) {
            let rows = [...this.rows];
            if (this.action === "insert") {
                const created = this.payload.map(x => ({ ...x, id: x.id || id(), created_at: x.created_at || now(), updated_at: x.updated_at || now() }));
                this.rows.push(...created);
                rows = created;
            }
            for (const f of this.filters)
                rows = rows.filter(f);
            if (this.action === "update") {
                for (const r of rows)
                    Object.assign(r, this.payload, { updated_at: now() });
            }
            if (this.action === "delete") {
                for (const r of rows) {
                    const i = this.rows.indexOf(r);
                    if (i >= 0)
                        this.rows.splice(i, 1);
                }
                rows = [];
            }
            for (const o of this.orders)
                rows.sort((a, b) => { const av = a?.[o.k], bv = b?.[o.k]; return o.ascending ? (av > bv ? 1 : av < bv ? -1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0); });
            if (this.limitN != null)
                rows = rows.slice(0, this.limitN);
            const data = rows;
            return { data, error: null };
        }
        then(resolve, reject) { try {
            return Promise.resolve(this._result()).then(resolve, reject);
        }
        catch (e) {
            return Promise.reject(e).then(resolve, reject);
        } }
        single() { return Promise.resolve(this._result()).then(({ data, error }) => ({ data: data[0] || null, error: data[0] ? error : { message: "No rows found", code: "PGRST116" } })); }
        maybeSingle() { return Promise.resolve(this._result()).then(({ data, error }) => ({ data: data[0] || null, error })); }
    }
    const auth = {
        async getSession() { return { data: { session: null }, error: null }; },
        async getUser() { return { data: { user: null }, error: null }; },
        onAuthStateChange(cb) { setTimeout(() => cb("INITIAL_SESSION", null), 0); return { data: { subscription: { unsubscribe() { } } } }; },
        async signOut() { return { error: null }; },
        async signInWithOtp() { return { data: {}, error: null }; },
        async verifyOtp() { return { data: { session: null, user: null }, error: null }; },
        async setSession() { return { data: { session: null, user: null }, error: null }; }
    };
    const storage = { from(bucket) { return { getPublicUrl(path) { return { data: { publicUrl: path || "" } }; }, async upload(path, file) { return { data: { path }, error: null }; }, async createSignedUrl(path) { return { data: { signedUrl: path }, error: null }; }, async remove() { return { data: null, error: null }; } }; } };
    const functions = { invoke: async () => ({ data: null, error: null }) };
    const channels = new Set();
    return { from: n => new Query(n), auth, storage, functions, rpc: async () => ({ data: [], error: null }), channel(name) { const c = { on() { return c; }, subscribe(cb) { if (cb)
                cb("SUBSCRIBED"); return c; }, unsubscribe() { channels.delete(c); return Promise.resolve("ok"); } }; channels.add(c); return c; }, removeChannel: async (c) => { channels.delete(c); return "ok"; } };
}

function createRestClient(baseUrl, publishableKey) {
    const storageKey = "nablog.supabase.session";
    let listeners = [];
    const readSession = () => { try { return JSON.parse(localStorage.getItem(storageKey) || "null"); } catch (_) { return null; } };
    const writeSession = (session) => { try { if (session) localStorage.setItem(storageKey, JSON.stringify(session)); else localStorage.removeItem(storageKey); } catch (_) {} };
    const emit = (event, session) => listeners.slice().forEach(fn => { try { fn(event, session); } catch (_) {} });
    const request = async (path, options = {}, token = null) => {
        const headers = { apikey: publishableKey, "Content-Type": "application/json", ...(options.headers || {}) };
        headers.Authorization = `Bearer ${token || readSession()?.access_token || publishableKey}`;
        const res = await fetch(baseUrl + path, { ...options, headers });
        const text = await res.text();
        let data = null; try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
        if (!res.ok) {
            const msg = data?.msg || data?.message || data?.error_description || data?.error || `Request failed (${res.status})`;
            const err = new Error(msg); err.status = res.status; err.code = data?.code; throw err;
        }
        return data;
    };
    const auth = {
        async getSession() { const session = readSession(); return { data: { session }, error: null }; },
        async getUser() {
            const session = readSession(); if (!session?.access_token) return { data: { user: null }, error: null };
            try { return { data: { user: await request("/auth/v1/user", { method: "GET" }, session.access_token) }, error: null }; }
            catch (error) { if (error.status === 401) { writeSession(null); emit("SIGNED_OUT", null); return { data: { user: null }, error: null }; } return { data: { user: null }, error }; }
        },
        onAuthStateChange(cb) { listeners.push(cb); setTimeout(async () => { const s = readSession(); cb("INITIAL_SESSION", s); }, 0); return { data: { subscription: { unsubscribe() { listeners = listeners.filter(x => x !== cb); } } } }; },
        async signOut() { const session = readSession(); try { if (session?.access_token) await request("/auth/v1/logout", { method: "POST" }, session.access_token); } catch (_) {} writeSession(null); emit("SIGNED_OUT", null); return { error: null }; },
        async signInWithOtp({ email, options = {} }) {
            try {
                await request("/auth/v1/otp", { method: "POST", body: JSON.stringify({ email, create_user: options.shouldCreateUser !== false, data: options.data || {}, gotrue_meta_security: {} }) });
                return { data: { user: null, session: null }, error: null };
            } catch (error) { return { data: { user: null, session: null }, error }; }
        },
        async verifyOtp({ email, token, type = "email" }) {
            try {
                const data = await request("/auth/v1/verify", { method: "POST", body: JSON.stringify({ email, token, type }) });
                if (data?.access_token) writeSession(data);
                emit("SIGNED_IN", data || null);
                return { data: { session: data || null, user: data?.user || null }, error: null };
            } catch (error) { return { data: { session: null, user: null }, error }; }
        },
        async refreshSession() {
            const s = readSession(); if (!s?.refresh_token) return { data: { session: null }, error: null };
            try { const data = await request("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: s.refresh_token }) }); writeSession(data); emit("TOKEN_REFRESHED", data); return { data: { session: data }, error: null }; }
            catch (error) { writeSession(null); return { data: { session: null }, error }; }
        },
        async setSession({ access_token, refresh_token }) { const data = { access_token, refresh_token }; writeSession(data); emit("SIGNED_IN", data); return { data: { session: data }, error: null }; }
    };
    function restQuery(name) {
        let method = "GET", payload = null, params = [], headers = {};
        const q = {
            select(columns = "*") { if (method === "GET") params.push("select=" + encodeURIComponent(columns)); return q; },
            eq(k,v) { params.push(`${encodeURIComponent(k)}=eq.${encodeURIComponent(v)}`); return q; },
            neq(k,v) { params.push(`${encodeURIComponent(k)}=neq.${encodeURIComponent(v)}`); return q; },
            in(k,vals) { params.push(`${encodeURIComponent(k)}=in.(${vals.map(v => encodeURIComponent(String(v))).join(",")})`); return q; },
            or(expr) { params.push("or=" + encodeURIComponent(expr)); return q; },
            order(k,{ascending=true}={}) { params.push(`order=${encodeURIComponent(k)}.${ascending?"asc":"desc"}`); return q; },
            limit(n) { params.push("limit=" + n); return q; },
            insert(body) { method="POST"; payload=Array.isArray(body)?body:[body]; headers.Prefer="return=representation"; return q; },
            update(body) { method="PATCH"; payload=body; headers.Prefer="return=representation"; return q; },
            delete() { method="DELETE"; headers.Prefer="return=representation"; return q; },
            single() { return q._run().then(r => ({ data: Array.isArray(r.data)?(r.data[0]||null):r.data, error: r.error || null })); },
            maybeSingle() { return q._run().then(r => ({ data: Array.isArray(r.data)?(r.data[0]||null):r.data, error: r.error || null })); },
            then(resolve,reject) { return q._run().then(resolve,reject); },
            _run() { return request(`/rest/v1/${encodeURIComponent(name)}${params.length?"?"+params.join("&"):""}`, { method, headers, body: payload == null ? undefined : JSON.stringify(payload) }).then(data => ({data,error:null})).catch(error => ({data:null,error})); }
        };
        return q;
    }
    const storage = { from(bucket) { return {
        getPublicUrl(path) { return { data: { publicUrl: `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${String(path).split("/").map(encodeURIComponent).join("/")}` } }; },
        async upload(path, file, options = {}) { try { const token=readSession()?.access_token; const res=await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${String(path).split("/").map(encodeURIComponent).join("/")}`, {method:"POST",headers:{apikey:publishableKey,Authorization:`Bearer ${token||publishableKey}`,"Content-Type":file?.type||options.contentType||"application/octet-stream",...(options.upsert?{"x-upsert":"true"}:{})},body:file}); if(!res.ok) throw new Error(await res.text()); return {data:{path},error:null}; } catch(error){return {data:null,error};}},
        async createSignedUrl(path, expiresIn=3600) { try { const data=await request(`/storage/v1/object/sign/${encodeURIComponent(bucket)}/${String(path).split("/").map(encodeURIComponent).join("/")}`,{method:"POST",body:JSON.stringify({expiresIn})}); return {data:{signedUrl:data?.signedURL?`${baseUrl}/storage/v1${data.signedURL}`:data?.signedURL||path},error:null}; } catch(error){return {data:null,error};}},
        async remove(paths) { try { await request(`/storage/v1/object/${encodeURIComponent(bucket)}`,{method:"DELETE",body:JSON.stringify({prefixes:paths})}); return {data:null,error:null}; } catch(error){return {data:null,error};} }
    }; } };
    return { from: restQuery, auth, storage, functions: { invoke: async () => ({data:null,error:new Error("Edge Functions are not configured in SPCK preview")}) }, rpc: async (fn,args={}) => { try { const data=await request(`/rest/v1/rpc/${encodeURIComponent(fn)}`,{method:"POST",body:JSON.stringify(args)}); return {data,error:null}; } catch(error){return {data:null,error};} }, channel() { return { on(){return this;}, subscribe(cb){cb&&cb("SUBSCRIBED");return this;}, unsubscribe(){return Promise.resolve("ok");} }; }, removeChannel: async()=>"ok" };
}
export const supabase = (SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) ? createRestClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : localStore();
