import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }){
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [roles, setRoles]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data:sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if(!session){ setProfile(null); setRoles([]); setLoading(false); return }
    ;(async () => {
      const { data:p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      const { data:r } = await supabase.from('user_roles').select('role').eq('user_id', session.user.id)
      setProfile(p); setRoles((r || []).map(x => x.role)); setLoading(false)
    })()
  }, [session])

  const value = {
    session, profile, roles, loading,
    can: role => roles.includes(role),
    signIn:  (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp:  (email, password, full_name) => supabase.auth.signUp({ email, password, options:{ data:{ full_name } } }),
    signOut: () => supabase.auth.signOut()
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function Login(){
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ email:'', password:'', name:'' })
  const [err, setErr] = useState('')
  const go = async e => {
    e.preventDefault(); setErr('')
    const { error } = mode === 'in'
      ? await signIn(f.email, f.password)
      : await signUp(f.email, f.password, f.name)
    if(error) setErr(error.message)
  }
  return (
    <div className="login-wrap">
      <form className="card login" onSubmit={go}>
        <div className="logo-mark">QU</div>
        <h2>منصة ريادة الأعمال والابتكار</h2>
        <p className="muted">وحدة الأعمال الابتكارية — كلية العلوم، جامعة القصيم</p>
        {mode === 'up' && (
          <div className="field"><label>الاسم الكامل</label>
            <input value={f.name} onChange={e => setF({ ...f, name:e.target.value })} required /></div>)}
        <div className="field"><label>البريد الجامعي</label>
          <input type="email" value={f.email} onChange={e => setF({ ...f, email:e.target.value })} required /></div>
        <div className="field"><label>كلمة المرور</label>
          <input type="password" value={f.password} onChange={e => setF({ ...f, password:e.target.value })} required /></div>
        {err && <div className="alert">{err}</div>}
        <button className="btn primary block">{mode === 'in' ? 'دخول' : 'إنشاء حساب'}</button>
        <button type="button" className="btn ghost block" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
          {mode === 'in' ? 'ليس لديك حساب؟ إنشاء حساب جديد' : 'لديك حساب؟ تسجيل الدخول'}
        </button>
      </form>
    </div>
  )
}
