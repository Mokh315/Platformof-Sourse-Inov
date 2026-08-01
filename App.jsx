import { NavLink, Route, Routes, Navigate } from 'react-router-dom'
import { useAuth, Login } from './components/Auth.jsx'
import Dashboard    from './pages/Dashboard.jsx'
import Competitions from './pages/Competitions.jsx'
import Register     from './pages/Register.jsx'
import Submissions  from './pages/Submissions.jsx'
import Screening    from './pages/Screening.jsx'
import Judging      from './pages/Judging.jsx'
import Results      from './pages/Results.jsx'
import Partners     from './pages/Partners.jsx'
import Agreements   from './pages/Agreements.jsx'
import Plan         from './pages/Plan.jsx'
import Committees   from './pages/Committees.jsx'
import Reports      from './pages/Reports.jsx'
import Audit        from './pages/Audit.jsx'
import Guide        from './pages/Guide.jsx'

const MENU = [
  { g:'عام', items:[{ to:'/', t:'لوحة المؤشرات', i:'📊', roles:['*'] }] },
  { g:'المسابقات', items:[
    { to:'/competitions', t:'المسابقات والإعلانات', i:'📣', roles:['supervisor','manager','head'] },
    { to:'/register',     t:'تسجيل مشاركة',        i:'📝', roles:['applicant','manager'] },
    { to:'/submissions',  t:'المشاركات',           i:'📥', roles:['supervisor','manager','head'] },
    { to:'/screening',    t:'الفرز والترشيح',      i:'🔎', roles:['supervisor','manager','head'] },
    { to:'/judging',      t:'التحكيم',             i:'⚖️', roles:['supervisor','manager','head','judge'] },
    { to:'/results',      t:'النتائج والاعتماد',   i:'🏆', roles:['*'] }]},
  { g:'الشراكات', items:[
    { to:'/partners',   t:'الشركاء والرعاة',      i:'🤝', roles:['supervisor','manager','partnerships','head'] },
    { to:'/agreements', t:'الاتفاقيات والرعايات', i:'📜', roles:['supervisor','manager','partnerships'] },
    { to:'/plan',       t:'خطة الشراكات ومؤشراتها', i:'🗺️', roles:['supervisor','manager','partnerships'] }]},
  { g:'الإدارة', items:[
    { to:'/committees', t:'اللجان والأعضاء',   i:'🏛️', roles:['*'] },
    { to:'/reports',    t:'التقارير والتصدير', i:'📤', roles:['supervisor','manager','head','partnerships'] },
    { to:'/audit',      t:'سجل العمليات',      i:'🧾', roles:['supervisor','manager','head'] },
    { to:'/guide',      t:'دليل طريقة التشغيل', i:'📘', roles:['*'] }]}
]

export default function App(){
  const { session, profile, roles, loading, signOut } = useAuth()
  if(loading) return <div className="center">جارٍ التحميل…</div>
  if(!session) return <Login />
  const allow = r => r.includes('*') || r.some(x => roles.includes(x))

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brandbox">
          <div className="logo-mark">QU</div>
          <div><b>وحدة الأعمال الابتكارية</b><div className="muted sm">كلية العلوم — جامعة القصيم</div></div>
        </div>
        <nav>
          {MENU.map(g => {
            const items = g.items.filter(i => allow(i.roles))
            if(!items.length) return null
            return (
              <div key={g.g}>
                <div className="nav-group">{g.g}</div>
                {items.map(i => (
                  <NavLink key={i.to} to={i.to} end={i.to === '/'}
                    className={({ isActive }) => isActive ? 'active' : ''}>
                    <span className="ico">{i.i}</span>{i.t}
                  </NavLink>))}
              </div>)
          })}
        </nav>
        <div className="sidefoot">
          <b>{profile?.full_name}</b>
          <div className="muted sm">{roles.join(' • ')}</div>
          <button className="btn sm block" onClick={signOut}>تسجيل الخروج</button>
        </div>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/"             element={<Dashboard />} />
          <Route path="/competitions" element={<Competitions />} />
          <Route path="/register"     element={<Register />} />
          <Route path="/submissions"  element={<Submissions />} />
          <Route path="/screening"    element={<Screening />} />
          <Route path="/judging"      element={<Judging />} />
          <Route path="/results"      element={<Results />} />
          <Route path="/partners"     element={<Partners />} />
          <Route path="/agreements"   element={<Agreements />} />
          <Route path="/plan"         element={<Plan />} />
          <Route path="/committees"   element={<Committees />} />
          <Route path="/reports"      element={<Reports />} />
          <Route path="/audit"        element={<Audit />} />
          <Route path="/guide"        element={<Guide />} />
          <Route path="*"             element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  )
}
