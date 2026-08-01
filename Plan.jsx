import { useEffect, useState } from 'react'
import { listKpis, listPhases, listPartners, listAgreements } from '../lib/api'
import { supabase } from '../lib/supabase'
import { Card, Stat, Tag, Meter } from '../components/UI.jsx'
import { money, pct } from '../lib/utils'

export default function Plan(){
  const [kpis, setKpis] = useState([]); const [phases, setPhases] = useState([])
  const [agg, setAgg] = useState({ partners:0, agreements:0, funding:0 })
  const load = () => { listKpis().then(({ data }) => setKpis(data || [])); listPhases().then(({ data }) => setPhases(data || [])) }
  useEffect(() => { load()
    Promise.all([listPartners(), listAgreements()]).then(([p, a]) => setAgg({
      partners:(p.data || []).filter(x => ['signed','active'].includes(x.status)).length,
      agreements:(a.data || []).filter(x => x.status === 'active').length,
      funding:(a.data || []).filter(x => x.status === 'active').reduce((s, x) => s + Number(x.amount || 0), 0) }))
  }, [])
  const val = k => k.source === 'partners_active' ? agg.partners : k.source === 'agreements_active' ? agg.agreements
    : k.source === 'funding' ? agg.funding : Number(k.manual_value || 0)
  const cycle = async ph => {
    const next = ph.status === 'todo' ? 'active' : ph.status === 'active' ? 'done' : 'todo'
    await supabase.from('plan_phases').update({ status:next }).eq('id', ph.id); load()
  }
  return (<>
    <h1>خطة الشراكات والدعم المؤسسي</h1>
    <Card title="الهدف العام">
      <p>تعزيز منظومة ريادة الأعمال والابتكار عبر بناء شراكات استراتيجية مستدامة مع الجهات الحكومية والخاصة،
        بما يدعم تمويل المشاريع الريادية، ونقل المعرفة والخبرة، وتسويق الابتكارات، وربط الطلبة بسوق العمل.</p>
    </Card>
    <div className="grid g5">{kpis.map(k => (
      <Stat key={k.id} label={k.name} value={money(val(k))}
        sub={`المستهدف ${money(k.target)} ${k.unit} — ${pct(val(k), k.target)}%`} />))}</div>
    <Card title="مؤشرات الأداء">
      {kpis.map(k => (<div className="kpi-row" key={k.id}>
        <div><b>{k.name}</b><span>{money(val(k))} / {money(k.target)} {k.unit}</span></div>
        <Meter value={val(k)} target={k.target} /></div>))}
    </Card>
    <Card title="مراحل التنفيذ">
      <div className="timeline">{phases.map(ph => (
        <div className={'tl-item ' + ph.status} key={ph.id}>
          <b>{ph.name}</b> <Tag>{ph.period}</Tag>
          <Tag kind={ph.status === 'done' ? 'good' : ph.status === 'active' ? 'warn' : 'gray'}>
            {ph.status === 'done' ? 'مكتملة' : ph.status === 'active' ? 'جارية' : 'لم تبدأ'}</Tag>
          <button className="btn sm ghost" onClick={() => cycle(ph)}>↻</button>
          <ul>{(ph.items || []).map((i, n) => <li key={n}>{i}</li>)}</ul>
        </div>))}</div>
    </Card>
  </>)
}
