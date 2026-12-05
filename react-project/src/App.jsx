import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Sun, Moon, Search, PlusCircle, Briefcase, User, Home } from 'lucide-react';
import { translate, toAsciiDigits } from './i18n';
import { logoLight, logoDark } from './logos';
import './styles.css';

const mk = (id, title, category, price, location, time, applicants, poster, rating, urgent, date, slot, budgetType, memberSince, jobsPosted, description) =>
  ({ id, title, category, price, location, time, applicants, poster, rating, urgent, date, slot, budgetType, memberSince, jobsPosted, description });

const JOBS = [
  mk(1, 'Car wash needed – Sedan, Saturday morning', 'Car Wash', 800, 'Dhaka, Gulshan', '2 hours ago', 5, 'Nasrin A.', 4.9, true, 'Saturday', 'Morning', 'Fixed price', 2024, 18, 'Need a full exterior and interior wash for a Toyota sedan. Vacuum, dashboard polish and tyre shine included. Water available on site.'),
  mk(2, 'Deep clean 2-bedroom apartment', 'Cleaning', 2500, 'Chittagong, Khulshi', '5 hours ago', 8, 'Imran H.', 4.8, false, 'Sunday', 'Afternoon', 'Fixed price', 2024, 11, 'Complete floor scrubbing, kitchen degreasing, and bathroom sanitization for a 2-bedroom apartment.'),
  mk(3, 'Help moving furniture to 3rd floor', 'Moving', 1800, 'Dhaka, Dhanmondi', 'Yesterday', 3, 'Farhana K.', 4.7, false, 'Monday', 'Morning', 'Fixed price', 2025, 6, 'Need two helpers to carry a bed, wardrobe, and dining table up to the 3rd floor safely.'),
  mk(4, 'Fix ceiling fan wiring', 'Repair', 600, 'Sylhet, Zindabazar', 'Yesterday', 6, 'Tanvir R.', 5.0, true, 'Saturday', 'Evening', 'Fixed price', 2023, 24, 'Ceiling fan regulator and switch wiring check and replacement required.'),
  mk(5, 'Math tutor for Class 9, 3 days/week', 'Tutoring', 5000, 'Dhaka, Uttara', '2 days ago', 12, 'Sadia M.', 4.9, false, 'Weekly', 'Evening', 'Monthly', 2024, 9, 'Looking for an experienced tutor for Class 9 General & Higher Math, 3 days a week.'),
  mk(6, 'Electrician for new AC point', 'Electrician', 1200, 'Chittagong, GEC', '3 days ago', 4, 'Rafiq U.', 4.6, false, 'Tuesday', 'Afternoon', 'Fixed price', 2024, 14, 'Install a dedicated 20A AC power socket and circuit breaker connection.'),
];

const WORKERS = [
  { name: 'Rahim Uddin', role: 'Car Detailing Expert', rate: 700, rating: 4.9, reviews: 128 },
  { name: 'Karim Hossain', role: 'Electrician', rate: 500, rating: 4.8, reviews: 96 },
  { name: 'Sumaiya Akter', role: 'Home Cleaning', rate: 900, rating: 5.0, reviews: 74 },
  { name: 'Jahid Hasan', role: 'Moving Helper', rate: 1000, rating: 4.7, reviews: 51 },
];

const CATEGORIES = ['Car Wash', 'Cleaning', 'Moving', 'Repair', 'Tutoring', 'Electrician'];
const STEPS = ['Basics', 'Details', 'Budget', 'Schedule and location', 'Review'];
const FLOW = ['assigned', 'held', 'done', 'released'];
const FEE_RATE = 0.05;
const NO_FILTER = { q: '', loc: '', cat: 'All', wage: 10000, urgent: false, near: false };
const BLANK_POST = { title: '', category: 'Car Wash', description: '', budgetType: 'Fixed price', amount: '800', date: '', time: 'Morning', address: '', urgent: false, photos: 0 };

const initials = (n = '') => n.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
const toNumber = (v) => { const s = toAsciiDigits(v).replace(/[,\s]/g, ''); return /^\d+$/.test(s) ? Number(s) : 0; };
const validPhone = (v) => /^(\+?880|0)1[3-9]\d{8}$/.test(toAsciiDigits(v).replace(/[\s-]/g, ''));
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { const s = localStorage.getItem(key); return s === null ? initial : JSON.parse(s); } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1) || 'home');
  const [theme, setTheme] = useStored('dk2_theme', 'light');
  const [lang, setLang] = useStored('dk2_lang', 'en');
  const [user, setUser] = useStored('dk2_user', null);
  const [posted, setPosted] = useStored('dk2_posted', []);
  const [orders, setOrders] = useStored('dk2_orders', {});
  const [applied, setApplied] = useStored('dk2_applied', {});
  const [saved, setSaved] = useStored('dk2_saved', []);
  const [rejected, setRejected] = useStored('dk2_rejected', {});
  const [chats, setChats] = useStored('dk2_chats', {});
  const [chatWith, setChatWith] = useState('');
  const [filters, setFilters] = useState(NO_FILTER);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const x = (s) => translate(s, lang);
  const money = (n) => `৳ ${x(Number(n).toLocaleString('en-US'))}`;
  const notify = (m) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(''), 2400); };
  const go = (h) => { window.location.hash = h; };

  useEffect(() => {
    const on = () => { setHash(window.location.hash.slice(1) || 'home'); setChatWith(''); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
    document.title = translate('Dorkar – Local jobs, done by trusted locals', lang);
  }, [theme, lang]);

  const [page, param] = hash.split('/');
  const route = ['home', 'browse', 'job', 'post', 'applicants', 'worker', 'pay', 'login', 'signup', 'account'].includes(page) ? page : 'home';

  const allJobs = [...posted, ...JOBS];
  const myJobs = [...posted, JOBS[0]];
  const isMine = (j) => myJobs.some((m) => m.id === j.id);

  const accept = (job, worker, amount) => {
    setOrders((o) => ({ ...o, [job.id]: { worker, amount, stage: 'assigned' } }));
    notify('Applicant accepted');
    go(`pay/${job.id}`);
  };
  const hire = (w, amount, pack) => {
    const id = Date.now();
    const job = mk(id, `${w.role} · ${pack}`, w.role, amount, 'Dhaka, Gulshan', 'Just now', 0, user ? user.name : 'You', 5, false, 'Flexible', 'Flexible', 'Fixed price', 2026, 1, 'Direct hire');
    setPosted((p) => [job, ...p]);
    accept(job, w.name, amount);
  };
  const login = (name, role) => { setUser({ name, role }); notify('Welcome to Dorkar'); go('account'); };

  const shared = { x, money, notify, go };

  const card = (job) => (
    <div className="card h" key={job.id} onClick={() => go(`job/${job.id}`)}>
      <div className="row sp"><span className="tag">{x(job.category)}</span>{job.urgent && <span className="tag u">{x('Urgent')}</span>}</div>
      <h3 style={{ fontSize: 19, margin: '12px 0 4px' }}>{x(job.title)}</h3>
      <div className="m">{x(job.location)} · {x(job.time)}</div>
      <div className="row sp" style={{ marginTop: 14 }}><span className="price">{money(job.price)}</span><span className="m">{x(`${job.applicants} applicants`)}</span></div>
      <div className="m" style={{ marginTop: 8 }}>{x(job.poster)} · ★ {x(job.rating.toFixed(1))} · <span className="ver">{x('Verified')}</span></div>
    </div>
  );

  const workerCard = (w, i) => (
    <div className="card h" key={w.name} onClick={() => go(`worker/${i}`)}>
      <div className="row"><div className="av">{initials(w.name)}</div><div><b>{x(w.name)}</b><div className="m">{x(w.role)}</div></div></div>
      <div className="row sp" style={{ marginTop: 14 }}><span className="m">★ {x(w.rating.toFixed(1))} ({x(w.reviews)})</span><span className="price" style={{ fontSize: 16 }}>{lang === 'bn' ? 'শুরু' : 'from'} {money(w.rate)}</span></div>
      <div className="ver" style={{ marginTop: 6 }}>{x('Verified worker')}</div>
    </div>
  );

  const renderHome = () => (
    <>
      <div className="hero"><div className="wrap">
        <h1>{x('Get any job done, by trusted local experts')}</h1>
        <p>{x('Post a task, receive offers from verified locals, and pay securely.')}</p>
        <form className="search" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.target); setFilters({ ...NO_FILTER, q: f.get('q'), loc: f.get('loc') }); go('browse'); }}>
          <input name="q" placeholder={x('What job?')} />
          <input name="loc" placeholder={x('Where?')} />
          <button className="btn" type="submit">{x('Search')}</button>
        </form>
        <div className="chips">{CATEGORIES.map((c) => <button key={c} className="chip" onClick={() => { setFilters({ ...NO_FILTER, cat: c }); go('browse'); }}>{x(c)}</button>)}</div>
      </div></div>
      <section><div className="wrap stats">{[['12,000+', 'Jobs completed'], ['4.8', 'Average rating'], ['3,500+', 'Verified workers'], ['100%', 'Escrow protected']].map(([n, l]) => <div key={l}><b>{x(n)}</b><span className="m">{x(l)}</span></div>)}</div></section>
      <section id="how"><div className="wrap"><h2>{x('How it works')}</h2><p className="sub">{x('Three simple steps.')}</p>
        <div className="grid">{[['Post a job', 'Describe the task and set your budget.'], ['Receive offers', 'Verified locals apply with their rates.'], ['Hire and pay securely', 'Funds stay in escrow until the job is done.']].map(([a, b], i) => <div className="card" key={a}><div className="num">{x(i + 1)}</div><h3 style={{ fontSize: 20 }}>{x(a)}</h3><p className="m">{x(b)}</p></div>)}</div>
      </div></section>
      <section><div className="wrap"><h2>{x('Featured verified workers')}</h2><p className="sub">{x('Highly rated and ID checked.')}</p><div className="grid">{WORKERS.map(workerCard)}</div></div></section>
      <section><div className="wrap"><h2>{x('Loved by neighbours')}</h2><div className="grid" style={{ marginTop: 16 }}>{[['Nasrin A.', 'My car looked brand new. Booked, paid and reviewed in minutes.'], ['Imran H.', 'Escrow gave me real peace of mind. Will hire again.'], ['Farhana K.', 'Found a reliable electrician within an hour.']].map(([n, q]) => <div className="card" key={n}><div style={{ color: '#B8902F' }}>★★★★★</div><p>“{x(q)}”</p><b>{x(n)}</b></div>)}</div></div></section>
      <section><div className="wrap card" style={{ textAlign: 'center', background: 'var(--hero)', color: 'var(--herot)' }}>
        <h2>{x('Ready to get things done?')}</h2><p style={{ color: '#B8C4BC' }}>{x('Join thousands of trusted locals.')}</p>
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn" style={{ background: '#DFBE6F', borderColor: '#DFBE6F', color: '#1A2E22' }} onClick={() => go('post')}>{x('Post a Job')}</button>
          <button className="btn o" style={{ color: '#FAF6EC', borderColor: '#E2C275' }} onClick={() => go(user ? 'browse' : 'signup/work')}>{x('Become a Worker')}</button>
        </div>
      </div></section>
    </>
  );

  const renderBrowse = () => {
    const f = filters;
    const set = (k, v) => setFilters((p) => ({ ...p, [k]: v }));
    const has = (text, term) => { const t = term.trim().toLowerCase(); return !t || [text, translate(text, 'bn')].some((s) => s.toLowerCase().includes(t)); };
    const list = allJobs.filter((j) => j.description !== 'Direct hire' && (f.cat === 'All' || j.category === f.cat) && has(j.location, f.loc) && j.price <= f.wage && (!f.urgent || j.urgent) && (!f.near || j.location.includes('Dhaka')) && has(`${j.title} · ${j.category} · ${j.location}`, f.q));
    return (
      <section><div className="wrap"><h2>{x('Browse jobs')}</h2><div className="two" style={{ marginTop: 16 }}>
        <aside className="card" style={{ alignSelf: 'start' }}>
          <b>{x('Filters')}</b>
          <label>{x('Category')}</label>
          <select className="in" value={f.cat} onChange={(e) => set('cat', e.target.value)}>{['All', ...CATEGORIES].map((c) => <option key={c} value={c}>{x(c)}</option>)}</select>
          <label>{x('Location')}</label>
          <input className="in" placeholder={x('City or area')} value={f.loc} onChange={(e) => set('loc', e.target.value)} />
          <label>{lang === 'bn' ? 'সর্বোচ্চ মজুরি' : 'Max wage'}: {money(f.wage)}</label>
          <input type="range" min="500" max="10000" step="100" value={f.wage} onChange={(e) => set('wage', Number(e.target.value))} style={{ width: '100%', accentColor: '#DFBE6F' }} />
          <label><input type="checkbox" checked={f.urgent} onChange={(e) => set('urgent', e.target.checked)} /> {x('Urgent only')}</label>
          <button className="btn o" style={{ width: '100%', marginTop: 12 }} onClick={() => setFilters(NO_FILTER)}>{x('Reset filters')}</button>
        </aside>
        <div>
          <div className="row sp" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
            <input className="in" style={{ maxWidth: 320 }} placeholder={x('Search jobs')} value={f.q} onChange={(e) => set('q', e.target.value)} />
            <div className="row">
              <button className={`btn s ${f.near ? '' : 'o'}`} onClick={() => { set('near', !f.near); if (!f.near) notify('Showing jobs near you'); }}>{x('Near me')}</button>
              <button className="btn o s" onClick={() => notify('Map view coming soon')}>{x('Map')}</button>
            </div>
          </div>
          <div className="grid">{list.map(card)}{!list.length && <div className="card"><p className="m">{x('No matching jobs found.')}</p></div>}</div>
        </div>
      </div></div></section>
    );
  };

  const renderPay = () => {
    const pending = myJobs.filter((j) => orders[j.id]);
    const job = pending.find((j) => String(j.id) === param) || pending.find((j) => orders[j.id].stage !== 'released') || pending[0];
    if (!job) return <section><div className="wrap" style={{ maxWidth: 560 }}><div className="card"><h2>{x('Secure checkout')}</h2><p className="m">{x('No payment pending. Accept an applicant first.')}</p><button className="btn" onClick={() => go('applicants')}>{x('My Jobs')}</button></div></div></section>;
    return <Checkout key={job.id} {...shared} job={job} jobs={pending} order={orders[job.id]} update={(patch) => setOrders((o) => ({ ...o, [job.id]: { ...o[job.id], ...patch } }))} />;
  };

  const renderApplicants = () => {
    const job = myJobs.find((j) => String(j.id) === param) || myJobs[0];
    const order = orders[job.id];
    const status = !order ? 0 : order.stage === 'assigned' ? 1 : order.stage === 'released' ? 3 : 2;
    const names = ['Open', 'Assigned', 'In Progress', 'Completed'];
    const list = [[WORKERS[0], 0.94, 'Car wash, Detailing'], [WORKERS[1], 1, 'Car wash, Polishing'], [WORKERS[3], 1.12, 'Car wash, Interior']]
      .map(([w, k, skills]) => ({ w, rate: Math.round((job.price * k) / 10) * 10, skills: job.id === 1 ? skills : w.role }));
    const out = rejected[job.id] || [];
    const shown = list.filter((a) => !out.includes(a.w.name));
    return (
      <section><div className="wrap">
        {myJobs.length > 1 && <><label>{x('Select a job')}</label><select className="in" style={{ marginBottom: 14 }} value={job.id} onChange={(e) => go(`applicants/${e.target.value}`)}>{myJobs.map((j) => <option key={j.id} value={j.id}>{x(j.title)}</option>)}</select></>}
        <div className="card">
          <div className="row sp" style={{ flexWrap: 'wrap' }}><div><h3>{x(job.title)}</h3><div className="m">{money(job.price)} · {x(job.date)} · {x(job.location)}</div></div><span className="tag ok">{x(names[status])}</span></div>
          <div className="stepper">{names.map((n, i) => <span key={n} className={i === status ? 'on' : ''}>{x(n)}</span>)}</div>
        </div>
        {order ? (
          <div className="card" style={{ marginTop: 16 }}>
            <b>{x('Hired worker')}: {x(order.worker)}</b><p className="price">{money(order.amount)}</p>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <button className="btn s" onClick={() => go(`pay/${job.id}`)}>{x('Go to payment')}</button>
              <button className="btn o s" onClick={() => setChatWith(order.worker)}>{x('Chat')}</button>
              {order.stage === 'assigned' && <button className="btn g s" onClick={() => setOrders(({ [job.id]: _, ...rest }) => rest)}>{x('Cancel assignment')}</button>}
            </div>
          </div>
        ) : (
          <>
            <h2 style={{ marginTop: 28 }}>{x(`Applicants (${shown.length})`)}</h2>
            <div className="grid" style={{ marginTop: 12 }}>
              {shown.map(({ w, rate, skills }) => (
                <div className="card" key={w.name}>
                  <div className="row"><div className="av">{initials(w.name)}</div><div><b>{x(w.name)}</b> <span className="ver">{x('Verified')}</span><div className="m">★ {x(w.rating.toFixed(1))} · {x(skills)}</div></div></div>
                  <p className="m">{x('I can come on time and bring my own equipment.')}</p>
                  <div className="price">{money(rate)}</div>
                  <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
                    <button className="btn o s" onClick={() => setChatWith(w.name)}>{x('Chat')}</button>
                    <button className="btn s" onClick={() => accept(job, w.name, rate)}>{x('Accept')}</button>
                    <button className="btn g s" onClick={() => { setRejected((r) => ({ ...r, [job.id]: [...out, w.name] })); notify('Applicant rejected'); }}>{x('Reject')}</button>
                  </div>
                </div>
              ))}
              {!shown.length && <div className="card"><p className="m">{x('No applicants left.')}</p></div>}
            </div>
            {out.length > 0 && <button className="btn o s" style={{ marginTop: 14 }} onClick={() => setRejected((r) => ({ ...r, [job.id]: [] }))}>{x('Restore rejected')}</button>}
          </>
        )}
      </div></section>
    );
  };

  const renderWorker = () => {
    const w = WORKERS[Number(param)] || WORKERS[0];
    const top = w === WORKERS[0];
    const packs = top ? [['Basic', 700, 'Exterior wash and dry'], ['Standard', 1200, 'Exterior, interior vacuum, dashboard'], ['Premium', 2500, 'Full detailing with wax and polish']] : [['Basic', w.rate, w.role]];
    return (
      <>
        <div style={{ height: 180, background: 'radial-gradient(500px 160px at 70% 0,rgba(223,190,111,.2),transparent),var(--hero)' }} />
        <section style={{ paddingTop: 0 }}><div className="wrap">
          <div className="row" style={{ marginTop: -44, flexWrap: 'wrap' }}>
            <div className="av" style={{ width: 96, height: 96, fontSize: 30, border: '4px solid var(--bg)' }}>{initials(w.name)}</div>
            <div style={{ paddingTop: 44 }}><h1 style={{ fontSize: 30 }}>{x(w.name)} <span className="ver">{x('Verified')}</span></h1><div className="m">{x(w.role)} · ★ {x(w.rating.toFixed(1))} ({x(w.reviews)})</div></div>
            <div className="row" style={{ marginLeft: 'auto', paddingTop: 44 }}><button className="btn" onClick={() => hire(w, packs[0][1], packs[0][0])}>{x('Hire Now')}</button><button className="btn o" onClick={() => setChatWith(w.name)}>{x('Message')}</button></div>
          </div>
          {top && <div className="stats card" style={{ margin: '24px 0' }}>{[['312', 'Jobs completed'], ['1 hr', 'Response time'], ['98%', 'On-time rate'], ['64%', 'Repeat clients']].map(([n, l]) => <div key={l}><b>{x(n)}</b><span className="m">{x(l)}</span></div>)}</div>}
          <h2 style={{ marginTop: 24 }}>{x('Packages')}</h2>
          <div className="grid" style={{ margin: '12px 0 28px' }}>{packs.map(([p, price, d]) => <div className="card" key={p}><h3 style={{ fontSize: 20 }}>{x(p)}</h3><div className="price">{money(price)}</div><p className="m">{x(d)}</p><button className="btn s" onClick={() => hire(w, price, p)}>{x('Hire')}</button></div>)}</div>
          {top && <><h2>{x('Skills')}</h2><div className="row" style={{ flexWrap: 'wrap', margin: '10px 0 28px' }}>{['Car wash', 'Detailing', 'Polishing', 'Interior cleaning'].map((s) => <span className="tag" key={s}>{x(s)}</span>)}</div></>}
          <h2>{x('Verification')}</h2><p className="m"><span className="ver">{x('Phone verified')}</span> · <span className="ver">{x('NID verified')}</span> · <span className="ver">{x('Background checked')}</span></p>
        </div></section>
      </>
    );
  };

  const renderAccount = () => {
    const demo = user.name === 'Nasrin Akter';
    const spent = Object.values(orders).filter((o) => o.stage === 'released').reduce((s, o) => s + o.amount, demo ? 14200 : 0);
    return (
      <section><div className="wrap" style={{ maxWidth: 640 }}><div className="card">
        <div className="row"><div className="av" style={{ width: 72, height: 72, fontSize: 24 }}>{initials(user.name)}</div><div><h2>{x(user.name)}</h2><div className="ver">{x('Phone verified')}</div><div className="m">{x('Account type')}: {x(user.role === 'work' ? 'Worker' : 'Hirer')}</div></div></div>
        <div className="stats" style={{ margin: '22px 0' }}><div><b>{x((demo ? 18 : 0) + posted.length)}</b><span className="m">{x('Jobs posted')}</span></div><div><b>{demo ? x('4.9') : '–'}</b><span className="m">{x('Rating')}</span></div><div><b>{money(spent)}</b><span className="m">{x('Total spent')}</span></div></div>
        <div className="row" style={{ flexWrap: 'wrap' }}><button className="btn s" onClick={() => go('applicants')}>{x('My Jobs')}</button><button className="btn o s" onClick={() => go('pay')}>{x('Payments')}</button><button className="btn o s" onClick={() => go('post')}>{x('Post a Job')}</button><button className="btn g s" onClick={() => { setUser(null); notify('Logged out'); go('home'); }}>{x('Log out')}</button></div>
      </div></div></section>
    );
  };

  const view = () => {
    if (route === 'browse') return renderBrowse();
    if (route === 'job') {
      const job = allJobs.find((j) => String(j.id) === param) || JOBS[0];
      return <JobDetail key={job.id} {...shared} job={job} mine={isMine(job)} done={applied[job.id]} saved={saved.includes(job.id)}
        apply={(a) => { setApplied((p) => ({ ...p, [job.id]: a })); notify('Application sent'); }}
        toggleSave={() => { const has = saved.includes(job.id); setSaved(has ? saved.filter((i) => i !== job.id) : [...saved, job.id]); notify(has ? 'Removed from saved' : 'Job saved'); }} />;
    }
    if (route === 'post') return <PostJob {...shared} publish={(d) => {
      const id = Date.now();
      setPosted((p) => [mk(id, d.title.trim(), d.category, toNumber(d.amount), d.address.trim(), 'Just now', 3, user ? user.name : 'You', 5, d.urgent, d.date, d.time, d.budgetType, 2026, p.length + 1, d.description.trim()), ...p]);
      notify('Your job is live'); go(`applicants/${id}`);
    }} />;
    if (route === 'applicants') return renderApplicants();
    if (route === 'worker') return renderWorker();
    if (route === 'pay') return renderPay();
    if (route === 'signup') return <Auth key="s" {...shared} signup role={param} done={login} />;
    if (route === 'login') return <Auth key="l" {...shared} done={login} />;
    if (route === 'account') return user ? renderAccount() : <Auth key="a" {...shared} done={login} />;
    return renderHome();
  };

  const nav = [['browse', 'Browse Jobs'], ['post', 'Post a Job'], ['applicants', 'My Jobs'], ['pay', 'Payments']];
  const tabs = [['home', 'Home', Home], ['browse', 'Browse', Search], ['post', 'Post', PlusCircle], ['applicants', 'Jobs', Briefcase], ['account', 'Account', User]];

  return (
    <div className="dorkar-app">
      <header><div className="wrap bar">
        <button className="logo" aria-label="Dorkar home" onClick={() => go('home')}><img src={theme === 'dark' ? logoDark : logoLight} width="489" height="138" alt="Dorkar – Trusted local experts" /></button>
        <nav className="nav">
          {nav.map(([r, l]) => <button key={r} className={`lk d ${route === r ? 'on' : ''}`} onClick={() => go(r)}>{x(l)}</button>)}
          {user ? <button className="av" aria-label={user.name} style={{ width: 36, height: 36, fontSize: 13, border: '1px solid #E2C275', cursor: 'pointer' }} onClick={() => go('account')}>{initials(user.name)}</button>
            : <><button className="btn o s" onClick={() => go('login')}>{x('Log in')}</button><button className="btn s d" onClick={() => go('signup')}>{x('Sign up')}</button></>}
          <span className="row tgs">
            <button className="btn tg s" aria-label="Switch theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
            <button className="btn tg s" aria-label="Switch language" onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}>{lang === 'bn' ? 'EN' : 'বাংলা'}</button>
          </span>
        </nav>
      </div></header>
      <main>{view()}</main>
      <footer><div className="wrap"><button className="logo" aria-label="Dorkar home" onClick={() => go('home')}><img src={logoDark} width="489" height="138" alt="Dorkar – Trusted local experts" /></button><p>{x('Whatever you need, done by trusted locals.')}</p>
        {['About', 'How it works', 'Safety', 'Help Center', 'Terms', 'Privacy'].map((l) => <button key={l} className="link" onClick={() => { if (l !== 'How it works') return notify('Coming soon'); go('home'); setTimeout(() => document.getElementById('how')?.scrollIntoView({ block: 'center' }), 80); }}>{x(l)}</button>)}
      </div></footer>
      <nav className="tabs">{tabs.map(([r, l, Icon]) => <button key={r} className={route === r ? 'on' : ''} onClick={() => go(r)}><Icon size={18} /><span>{x(l)}</span></button>)}</nav>
      {chatWith && <div className="over" onClick={() => setChatWith('')}><div className="card" onClick={(e) => e.stopPropagation()}>
        <div className="row sp"><b>{x(chatWith)}</b><button className="btn g s" onClick={() => setChatWith('')}>{x('Close')}</button></div>
        <div className="msgs">{(chats[chatWith] || []).map((m, i) => <p key={i}>{m}</p>)}</div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); const m = e.target.m.value.trim(); if (!m) return; setChats((c) => ({ ...c, [chatWith]: [...(c[chatWith] || []), m] })); e.target.reset(); }}>
          <input className="in" name="m" autoFocus autoComplete="off" placeholder={x('Type a message')} /><button className="btn s" type="submit">{x('Send')}</button>
        </form>
      </div></div>}
      {toast && <div className="toast" role="status">{x(toast)}</div>}
    </div>
  );
}

function JobDetail({ x, money, notify, go, job, mine, done, saved, apply, toggleSave }) {
  const [message, setMessage] = useState('');
  const [rate, setRate] = useState(String(job.price));
  const [error, setError] = useState('');
  const submit = () => {
    if (!message.trim()) return setError('Write a short message');
    if (!toNumber(rate)) return setError('Enter a valid amount');
    setError(''); apply({ message: message.trim(), rate: toNumber(rate) });
  };
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); notify('Link copied'); } catch { notify('Could not copy the link'); }
  };
  return (
    <section><div className="wrap">
      <div className="m"><button className="link" onClick={() => go('browse')}>{x('Browse Jobs')}</button> / {x(job.category)}</div>
      <div className="three">
        <div>
          <h1 style={{ fontSize: 36, margin: '8px 0' }}>{x(job.title)}</h1>
          <div className="row" style={{ flexWrap: 'wrap' }}><span className="tag">{x(job.category)}</span>{job.urgent && <span className="tag u">{x('Urgent')}</span>}<span className="m">{x(job.location)} · {x(job.time)}</span></div>
          <div className="card" style={{ height: 240, margin: '20px 0', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#1A2E22,#324D3C)', color: '#E2C275' }}>{x('Photo gallery')}</div>
          <h3>{x('Description')}</h3><p className="m">{x(job.description)}</p>
          <div className="grid" style={{ margin: '16px 0' }}>{[['Date', job.date], ['Time', job.slot], ['Budget', job.budgetType]].map(([k, v]) => <div className="card" key={k}><span className="m">{x(k)}</span><br /><b>{x(v)}</b></div>)}</div>
          <div className="card row"><div className="av">{initials(job.poster)}</div><div><b>{x(job.poster)}</b> <span className="ver">{x('Verified')}</span><div className="m">★ {x(job.rating.toFixed(1))} · {x(`Member since ${job.memberSince}`)} · {x(`${job.jobsPosted} jobs posted`)}</div></div></div>
        </div>
        <aside className="card sticky">
          <div className="price" style={{ fontSize: 32 }}>{money(job.price)}</div><div className="m">{x(job.budgetType)}</div>
          {mine ? <><p className="m">{x('This is your own job')}</p><button className="btn" style={{ width: '100%' }} onClick={() => go(`applicants/${job.id}`)}>{x('View applicants')}</button></> : <>
            <label>{x('Message')}</label><textarea className="in" rows="3" placeholder={x('Introduce yourself')} value={done ? done.message : message} disabled={!!done} onChange={(e) => setMessage(e.target.value)} />
            <label>{x('Proposed rate (৳)')}</label><input className="in" inputMode="numeric" value={done ? done.rate : rate} disabled={!!done} onChange={(e) => setRate(e.target.value)} />
            {error && <div className="err">{x(error)}</div>}
            <button className="btn" style={{ width: '100%', marginTop: 14 }} disabled={!!done} onClick={submit}>{x(done ? 'Applied' : 'Apply Now')}</button>
          </>}
          <div className="row" style={{ marginTop: 8 }}><button className="btn g s" onClick={toggleSave}>{x(saved ? 'Saved' : 'Save')}</button><button className="btn g s" onClick={share}>{x('Share')}</button></div>
          <div className="badge-esc" style={{ marginTop: 12 }}><ShieldCheck size={18} /><span>{x('Pay securely through Dorkar escrow')}</span></div>
        </aside>
      </div>
    </div></section>
  );
}

function PostJob({ x, money, publish }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(BLANK_POST);
  const [error, setError] = useState('');
  const set = (k, v) => { setD((p) => ({ ...p, [k]: v })); setError(''); };
  const check = () => [
    !d.title.trim() && 'Enter a job title',
    !d.description.trim() && 'Enter a description',
    !toNumber(d.amount) && 'Enter a valid amount',
    (!d.date || d.date < today()) ? 'Choose today or a later date' : !d.address.trim() && 'Enter an address',
  ][step];
  const next = (e) => {
    e.preventDefault();
    const bad = check();
    if (bad) return setError(bad);
    if (step === 4) return publish(d);
    setStep(step + 1);
  };
  const select = (k, list) => <select className="in" value={d[k]} onChange={(e) => set(k, e.target.value)}>{list.map((o) => <option key={o} value={o}>{x(o)}</option>)}</select>;
  const input = (k, props) => <input className="in" value={d[k]} onChange={(e) => set(k, e.target.value)} {...props} />;
  return (
    <section><form className="wrap" style={{ maxWidth: 680 }} onSubmit={next}>
      <h2>{x('Post a job')}</h2>
      <p className="sub">{x('Step')} {x(step + 1)} / {x(5)} · {x(STEPS[step])}</p>
      <div className="steps">{STEPS.map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}</div>
      <div className="card">
        {step === 0 && <><label>{x('Job title')}</label>{input('title', { placeholder: x('e.g. Car wash needed for sedan') })}<label>{x('Category')}</label>{select('category', CATEGORIES)}</>}
        {step === 1 && <><label>{x('Description')}</label><textarea className="in" rows="4" placeholder={x('Describe the work')} value={d.description} onChange={(e) => set('description', e.target.value)} />
          <label>{x('Photos')}</label><input className="in" type="file" accept="image/*" multiple onChange={(e) => { const n = e.target.files.length; if (n > 5) { e.target.value = ''; set('photos', 0); setError('You can add up to 5 images'); } else set('photos', n); }} />
          {d.photos > 0 && <div className="m">{x(d.photos)} {x('Photos') === 'Photos' ? 'photo(s) selected' : x('Photos selected')}</div>}</>}
        {step === 2 && <><label>{x('Budget type')}</label>{select('budgetType', ['Fixed price', 'Negotiable'])}<label>{x('Amount (৳)')}</label>{input('amount', { inputMode: 'numeric' })}
          <div className="row" style={{ marginTop: 10 }}>{[500, 1000, 2000].map((a) => <button type="button" className="tag" key={a} onClick={() => set('amount', String(a))}>{money(a)}</button>)}</div></>}
        {step === 3 && <><label>{x('Date')}</label>{input('date', { type: 'date', min: today() })}<label>{x('Time')}</label>{select('time', ['Morning', 'Afternoon', 'Evening', 'Flexible'])}<label>{x('Address')}</label>{input('address', { placeholder: x('Area, city') })}
          <label><input type="checkbox" checked={d.urgent} onChange={(e) => set('urgent', e.target.checked)} /> {x('Mark as urgent')}</label></>}
        {step === 4 && <><h3>{x('Ready to publish')}</h3><p className="m">{d.title}<br />{x(d.budgetType)} {money(toNumber(d.amount))} · {d.address}<br />{x(d.date)} · {x(d.time)}</p><div className="badge-esc"><ShieldCheck size={18} /><span>{x('Your job goes live instantly and verified workers can apply.')}</span></div></>}
        {error && <div className="err" role="alert">{x(error)}</div>}
      </div>
      <div className="row sp" style={{ marginTop: 16 }}>
        <button type="button" className="btn o" disabled={step === 0} onClick={() => { setStep(step - 1); setError(''); }}>{x('Back')}</button>
        <button type="submit" className="btn">{x(step === 4 ? 'Post Job' : 'Continue')}</button>
      </div>
    </form></section>
  );
}

function Checkout({ x, money, notify, go, job, jobs, order, update }) {
  const [method, setMethod] = useState(order.method || 'bKash');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const fee = Math.round(order.amount * FEE_RATE);
  const at = FLOW.indexOf(order.stage);
  const pay = () => {
    if (method !== 'Debit / Credit card' && !validPhone(phone)) return setError('Enter a valid mobile number (01XXXXXXXXX)');
    setError(''); update({ stage: 'held', method }); notify('Payment held in escrow');
  };
  return (
    <section><div className="wrap"><h2>{x('Secure checkout')}</h2>
      {jobs.length > 1 && <select className="in" value={job.id} onChange={(e) => go(`pay/${e.target.value}`)}>{jobs.map((j) => <option key={j.id} value={j.id}>{x(j.title)}</option>)}</select>}
      <div className="three" style={{ marginTop: 16 }}>
        <div>
          {['bKash', 'Nagad', 'Debit / Credit card'].map((m) => <button key={m} className={`pm ${method === m ? 'on' : ''}`} disabled={at > 0} onClick={() => { setMethod(m); setError(''); }}><b>{x(m)}</b></button>)}
          {method === 'Debit / Credit card' ? <p className="m">{x('You will enter card details on the payment gateway page.')}</p> : at === 0 && <><label>{x('Mobile number')}</label><input className="in" inputMode="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} /></>}
          {error && <div className="err" role="alert">{x(error)}</div>}
          <div className="stepper" style={{ marginTop: 20 }}>{['Paid', 'Held', 'Work done', 'Released'].map((s, i) => <span key={s} className={(at === 1 && i <= 1) || (at === 2 && i === 2) || (at === 3 && i === 3) ? 'on' : ''}>{x(s)}</span>)}</div>
          {at === 3 && <div className="card"><b>{x(order.rating ? 'Your rating' : 'Leave a review')}</b><div className="row">{[1, 2, 3, 4, 5].map((n) => <button key={n} className="link" style={{ fontSize: 28 }} aria-label={`${n} star`} onClick={() => { update({ rating: n }); notify('Thanks for your review'); }}>{n <= (order.rating || 0) ? '★' : '☆'}</button>)}</div></div>}
        </div>
        <aside className="card sticky">
          <b>{x('Order summary')}</b><p className="m">{x(job.title)}<br />{x('Worker')}: {x(order.worker)}</p>
          <div className="row sp"><span>{x('Agreed amount')}</span><span>{money(order.amount)}</span></div>
          <div className="row sp"><span>{x('Service fee')}</span><span>{money(fee)}</span></div>
          <hr style={{ border: 0, borderTop: '1px solid var(--line)' }} />
          <div className="row sp"><b>{x('Total')}</b><span className="price">{money(order.amount + fee)}</span></div>
          <div className="badge-esc" style={{ margin: '14px 0' }}><ShieldCheck size={18} /><span>{x('Escrow protected. Your money is held safely until the job is completed.')}</span></div>
          <button className="btn" style={{ width: '100%' }} disabled={at !== 0} onClick={pay}>{x('Pay securely')}</button>
          <button className="btn o" style={{ width: '100%', marginTop: 8 }} disabled={at !== 1} onClick={() => { update({ stage: 'done' }); notify('Work marked as done'); }}>{x('Mark work done')}</button>
          <button className="btn o" style={{ width: '100%', marginTop: 8 }} disabled={at !== 2} onClick={() => { update({ stage: 'released' }); notify('Payment released. Please leave a review'); }}>{x('Release payment')}</button>
          <p className="m">{x('Demo: no real money is charged.')}</p>
        </aside>
      </div>
    </div></section>
  );
}

function Auth({ x, go, signup, role: initialRole, done }) {
  const [role, setRole] = useState(initialRole === 'work' ? 'work' : 'hire');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (signup && !name.trim()) return setError('Enter your full name');
    if (!validPhone(phone)) return setError('Enter a valid mobile number (01XXXXXXXXX)');
    done(signup ? name.trim() : 'Nasrin Akter', signup ? role : 'hire');
  };
  return (
    <section><div className="wrap" style={{ maxWidth: 440 }}><form className="card" onSubmit={submit}>
      <h2>{x(signup ? 'Create your account' : 'Welcome back')}</h2>
      <p className="sub">{x(signup ? 'Choose how you want to use Dorkar.' : 'Log in with your phone number.')}</p>
      {signup && <>{[['hire', 'I want to hire', 'Post jobs and hire trusted locals'], ['work', 'I want to work', 'Find jobs and earn on your schedule']].map(([k, a, b]) => <button type="button" key={k} className={`pm ${role === k ? 'on' : ''}`} onClick={() => setRole(k)}><div><b>{x(a)}</b><div className="m">{x(b)}</div></div></button>)}
        <label>{x('Full name')}</label><input className="in" value={name} onChange={(e) => setName(e.target.value)} /></>}
      <label>{x('Phone number')}</label><input className="in" inputMode="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
      {error && <div className="err" role="alert">{x(error)}</div>}
      <button type="submit" className="btn" style={{ width: '100%', marginTop: 14 }}>{x(signup ? 'Create account' : 'Send OTP')}</button>
      {!signup && <><div className="m" style={{ textAlign: 'center', margin: '12px 0' }}>{x('or')}</div><button type="button" className="btn o" style={{ width: '100%' }} onClick={() => done('Nasrin Akter', 'hire')}>{x('Continue with Google')}</button></>}
      <p className="m" style={{ textAlign: 'center' }}>{x(signup ? 'Already a member?' : 'New to Dorkar?')} <button type="button" className="link" onClick={() => go(signup ? 'login' : 'signup')}>{x(signup ? 'Log in' : 'Create an account')}</button></p>
    </form></div></section>
  );
}
