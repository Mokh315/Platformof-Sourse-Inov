import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { listCompetitions, listSubmissions, results, myAssignments, listKpis, listPartners, listAgreements } from '../lib/api'
import { useAuth } from '../components/Auth.jsx'
import { Card, Stat, Bars, Tag, Meter, Empty } from '../components/UI.jsx'
import { COMP_STATUS, SUB_STATUS, money, pct, fmtDate } from '../lib/utils'

export default function Dashboard(){
  const { profile, roles, can } = useAuth()
  const [comps, setComps] = useState([]); const [cid, setCid] = useState('')
  const [subs, setSubs] = useState([]); const [rank, setRank] = useState([])
  const [kpis, setKpis] = useState([]); const [mine, setMine] = useState([])
  const [agg, setAgg] = useState({ partners:0, agreements:0, funding:0 })

  useEffect(() => { listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') }) }, [])
  useEffect(() => { if(!cid) return
    listSubmissions(cid).then(({ data }) => setSubs(data || []))
    results(cid).then(({ data }) => setRank(data || []))
  }, [cid])
  useEffect(() => {
    listKpis().then(({ data }) => setKpis(data || []))
    if(profile) myAssignments(profile.id).then(({ data }) => setMine(data || []))
    Promise.all([listPartners(), listAgreements()]).then(([p, a]) => setAgg({
      partners: (p.data || []).filter(x => ['signed','active'].includes(x.status)).length,
      agreements: (a.data || []).filter(x => x.status === 'active').length,
      funding: (a.data || []).filter(x => x.status === 'active').reduce((s, x) => s + Number(x.amount || 0), 0)
    }))
  }, [profile])

  const c = comps.find(x => x.id === cid)
  const kpiVal = k => k.source === 'partners_active' ? agg.partners
    : k.source === 'agreements_active' ? agg.agreements
    : k.source === 'funding' ? agg.funding : Number(k.manual_value || 0)

  if(can('judge') && !can('manager') && !can('head'))
    return (<>
      <h1>لوحة المحكّم</h1>
      <div className="grid g3">
        <Stat label="مشاركات مسندة إليك" value={mine.length} />
        <Stat label="متبقية" value={mine.length} color="var(--s2)" sub="افتح شاشة التحكيم للبدء" />
      </div>
    </>)

  return (<>
    <h1>لوحة المؤشرات</h1>
    <div className="grid g4">
      <Stat label="المسابقات النشطة" value={comps.filter(x => !['draft','closed'].includes(x.status)).length} sub={`${comps.length} إجمالاً`} />
      <Stat label="المشاركات المستلمة" value={subs.length} color="var(--s3)"
        sub={`${subs.filter(s => s.status !== 'screened_out').length} مؤهلة للتحكيم`} />
      <Stat label="تم تحكيمها" value={subs.filter(s => s.status === 'judged').length} color="var(--s4)" />
      <Stat label="حجم التمويل والرعاية" value={money(agg.funding) + ' ريال'} color="var(--s7)"
        sub={`${agg.agreements} اتفاقية فعّالة`} />
    </div>

    <div className="grid g2">
      <Card title="المسابقة الحالية" actions={
        <select value={cid} onChange={e => setCid(e.target.value)}>
          {comps.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select>}>
        {c ? (<dl className="kv">
          <dt>المرحلة</dt><dd><Tag kind="brand">{COMP_STATUS[c.status]}</Tag></dd>
          <dt>التسجيل</dt><dd>{fmtDate(c.reg_start)} ← {fmtDate(c.reg_end)}</dd>
          <dt>يوم الملتقى</dt><dd>{fmtDate(c.event_date)} — {c.venue}</dd>
          <dt>النتائج</dt><dd>{c.results_published ? <Tag kind="good">معلنة</Tag> : <Tag kind="warn">لم تُعلن</Tag>}</dd>
        </dl>) : <Empty>لا توجد مسابقات</Empty>}
      </Card>

      <Card title="حالة المشاركات">
        <Bars data={Object.keys(SUB_STATUS).map((k, i) => ({
          k: SUB_STATUS[k], v: subs.filter(s => s.status === k).length, c:`var(--s${i + 1})` }))} />
      </Card>
    </div>

    <div className="grid g2">
      <Card title="الترتيب الأولي" pad={false}>
        <table><thead><tr><th>#</th><th>المشاركة</th><th>المتقدم</th><th>المتوسط</th></tr></thead>
          <tbody>{rank.slice(0, 6).map((r, i) => (
            <tr key={r.submission_id}><td>{i + 1}</td><td><b>{r.title}</b></td>
              <td>{r.applicant_name}</td><td>{r.avg_score ?? '—'}</td></tr>))}</tbody></table>
      </Card>
      <Card title="مؤشرات الشراكات">
        {kpis.map(k => (
          <div key={k.id} className="kpi-row">
            <div><b>{k.name}</b><span>{money(kpiVal(k))} / {money(k.target)} {k.unit}</span></div>
            <Meter value={kpiVal(k)} target={k.target} />
          </div>))}
      </Card>
    </div>
  </>)
}
