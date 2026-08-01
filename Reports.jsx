import { useEffect, useState } from 'react'
import { listCompetitions, listSubmissions, results, listPartners, listAgreements, listProfiles } from '../lib/api'
import { Card } from '../components/UI.jsx'
import { exportCSV, SUB_STATUS, PARTNER_STATE, PARTNER_CAT, money } from '../lib/utils'

export default function Reports(){
  const [comps, setComps] = useState([]); const [cid, setCid] = useState('')
  useEffect(() => { listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') }) }, [])

  const R = [
    { t:'تقرير المشاركات', i:'📥', run: async () => { const { data } = await listSubmissions(cid)
      exportCSV('المشاركات', [['الرمز','العنوان','المتقدم','القسم','المسار','الحالة'],
        ...(data || []).map(r => [r.code, r.title, r.applicant_name, r.dept, r.track, SUB_STATUS[r.status]])]) } },
    { t:'تقرير النتائج', i:'🏆', run: async () => { const { data } = await results(cid)
      exportCSV('النتائج', [['الترتيب','الرمز','العنوان','المتقدم','المتوسط','عدد المحكمين'],
        ...(data || []).map((r, i) => [i + 1, r.code, r.title, r.applicant_name, r.avg_score, r.judges_count])]) } },
    { t:'قائمة الشركاء', i:'🤝', run: async () => { const { data } = await listPartners()
      exportCSV('الشركاء', [['الجهة','التصنيف','المنطقة','نوع الشراكة','الحالة','البريد'],
        ...(data || []).map(r => [r.name, PARTNER_CAT[r.category], r.region, r.partnership_type, PARTNER_STATE[r.status], r.email])]) } },
    { t:'سجل الاتفاقيات', i:'📜', run: async () => { const { data } = await listAgreements()
      exportCSV('الاتفاقيات', [['الاتفاقية','الجهة','النموذج','القيمة','الحالة'],
        ...(data || []).map(r => [r.title, r.partners?.name, r.kind, money(r.amount), r.status])]) } },
    { t:'أعضاء الوحدة واللجان', i:'🏛️', run: async () => { const { data } = await listProfiles()
      exportCSV('الأعضاء', [['الاسم','القسم','المهمة','البريد'], ...(data || []).map(r => [r.full_name, r.dept, r.job_title, r.email])]) } },
    { t:'التقرير التنفيذي (طباعة/PDF)', i:'📄', run: () => window.print() }
  ]
  return (<>
    <h1>التقارير والتصدير</h1>
    <Card title="المسابقة المستهدفة">
      <select value={cid} onChange={e => setCid(e.target.value)}>
        {comps.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Card>
    <div className="grid g3">{R.map(r => (
      <Card key={r.t}><div style={{ fontSize:'1.6rem' }}>{r.i}</div><h4>{r.t}</h4>
        <button className="btn primary block" onClick={r.run}>تصدير</button></Card>))}</div>
  </>)
}
