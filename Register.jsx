import { useEffect, useState } from 'react'
import { listCompetitions, createSubmission } from '../lib/api'
import { useAuth } from '../components/Auth.jsx'
import { Card, Empty } from '../components/UI.jsx'

const DEPTS = ['قسم الرياضيات','قسم الفيزياء','قسم الكيمياء','قسم الأحياء','قسم الإحصاء','أخرى']

export default function Register(){
  const { profile } = useAuth()
  const [comps, setComps] = useState([]); const [done, setDone] = useState(null)
  const [f, setF] = useState({ competition_id:'', title:'', applicant_name:'', applicant_type:'student',
    dept:DEPTS[0], email:'', phone:'', track:'', team:'', ip_status:'لا يوجد', abstract:'', file_url:'' })

  useEffect(() => { listCompetitions().then(({ data }) => {
    const open = (data || []).filter(c => c.published && ['announced','open'].includes(c.status))
    setComps(open)
    if(open[0]) setF(x => ({ ...x, competition_id:open[0].id, track:open[0].tracks?.[0] || '' }))
  }) }, [])
  useEffect(() => { if(profile) setF(x => ({ ...x, applicant_name:profile.full_name, email:profile.email, dept:profile.dept || DEPTS[0] })) }, [profile])

  const c = comps.find(x => x.id === f.competition_id)
  const submit = async e => {
    e.preventDefault()
    const { data, error } = await createSubmission({ ...f, applicant_id: profile.id })
    if(error) return alert(error.message)
    setDone(data)
  }
  if(!comps.length) return <Card><Empty icon="🔒">لا توجد مسابقات مفتوحة للتسجيل حالياً</Empty></Card>
  if(done) return <Card title="تم استلام مشاركتك"><div className="center">
    <div style={{ fontSize:'2.4rem' }}>🎉</div>
    <p>رمز المشاركة الخاص بك</p><h2>{done.code}</h2>
    <p className="muted">ستنتقل مشاركتك إلى مرحلة الفرز ثم التحكيم عند استيفائها الشروط.</p></div></Card>

  return (
    <Card title="نموذج تسجيل مشاركة">
      <form onSubmit={submit}>
        <div className="field"><label>المسابقة</label>
          <select value={f.competition_id} onChange={e => setF({ ...f, competition_id:e.target.value })}>
            {comps.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select></div>
        <div className="grid g2">
          <div className="field"><label>الاسم الثلاثي *</label>
            <input required value={f.applicant_name} onChange={e => setF({ ...f, applicant_name:e.target.value })} /></div>
          <div className="field"><label>الصفة</label>
            <select value={f.applicant_type} onChange={e => setF({ ...f, applicant_type:e.target.value })}>
              <option value="student">طالب / طالبة</option><option value="faculty">عضو هيئة تدريس</option></select></div>
          <div className="field"><label>القسم</label>
            <select value={f.dept} onChange={e => setF({ ...f, dept:e.target.value })}>
              {DEPTS.map(d => <option key={d}>{d}</option>)}</select></div>
          <div className="field"><label>المسار</label>
            <select value={f.track} onChange={e => setF({ ...f, track:e.target.value })}>
              {(c?.tracks || []).map(t => <option key={t}>{t}</option>)}</select></div>
          <div className="field"><label>البريد *</label>
            <input required type="email" value={f.email} onChange={e => setF({ ...f, email:e.target.value })} /></div>
          <div className="field"><label>الجوال *</label>
            <input required value={f.phone} onChange={e => setF({ ...f, phone:e.target.value })} /></div>
        </div>
        <div className="field"><label>عنوان الابتكار *</label>
          <input required value={f.title} onChange={e => setF({ ...f, title:e.target.value })} /></div>
        <div className="field"><label>أعضاء الفريق</label>
          <input value={f.team} onChange={e => setF({ ...f, team:e.target.value })} /></div>
        <div className="field"><label>حالة الملكية الفكرية</label>
          <select value={f.ip_status} onChange={e => setF({ ...f, ip_status:e.target.value })}>
            {['لا يوجد','مسجل بالجامعة','طلب براءة اختراع مقدم','براءة اختراع ممنوحة'].map(x => <option key={x}>{x}</option>)}</select></div>
        <div className="field"><label>ملخص الابتكار *</label>
          <textarea required rows="6" value={f.abstract} onChange={e => setF({ ...f, abstract:e.target.value })} /></div>
        <div className="field"><label>رابط الملف/العرض</label>
          <input type="url" value={f.file_url} onChange={e => setF({ ...f, file_url:e.target.value })} /></div>
        <button className="btn primary">📨 إرسال المشاركة</button>
      </form>
    </Card>)
}
