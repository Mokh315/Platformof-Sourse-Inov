import { useEffect, useState } from 'react'
import { listCompetitions, results, publishResults } from '../lib/api'
import { useAuth } from '../components/Auth.jsx'
import { Card, Tag, Empty } from '../components/UI.jsx'
import { exportCSV, fmtDate } from '../lib/utils'

export default function Results(){
  const { can } = useAuth()
  const [comps, setComps] = useState([]); const [cid, setCid] = useState(''); const [rows, setRows] = useState([])
  const load = () => cid && results(cid).then(({ data }) => setRows(data || []))
  useEffect(() => { listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') }) }, [])
  useEffect(() => { load() }, [cid])
  const c = comps.find(x => x.id === cid)

  if(!c) return <Empty>لا توجد مسابقات</Empty>
  if(!c.results_published && !can('manager') && !can('head') && !can('judge'))
    return <Card><Empty icon="⏳">لم تُعلن النتائج بعد — الموعد المعلن {fmtDate(c.results_date)}</Empty></Card>

  return (
    <Card title={'نتائج: ' + c.title} pad={false} actions={<>
      <select value={cid} onChange={e => setCid(e.target.value)}>
        {comps.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
      {can('manager') && <button className="btn primary" onClick={async () => {
        if(!c.results_published && !confirm('اعتماد النتائج وإعلانها للمتقدمين؟')) return
        await publishResults(c.id, !c.results_published)
        listCompetitions().then(({ data }) => setComps(data || []))
      }}>{c.results_published ? 'إلغاء الإعلان' : '📣 اعتماد وإعلان النتائج'}</button>}
      <button className="btn sm" onClick={() => exportCSV('النتائج_' + c.code, [
        ['الترتيب','الرمز','العنوان','المتقدم','القسم','المتوسط','عدد المحكمين'],
        ...rows.map((r, i) => [i + 1, r.code, r.title, r.applicant_name, r.dept, r.avg_score, r.judges_count])
      ])}>📤 تصدير</button>
      <button className="btn sm" onClick={() => window.print()}>🖨️ محضر</button></>}>
      {rows.length ? (
        <table><thead><tr><th>#</th><th>الرمز</th><th>عنوان الابتكار</th><th>المتقدم</th><th>القسم</th>
          <th>عدد المحكمين</th><th>المتوسط</th><th>التأهل</th></tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.submission_id}><td><span className={'rank g' + (i < 3 ? i + 1 : '')}>{i + 1}</span></td>
              <td>{r.code}</td><td><b>{r.title}</b></td><td>{r.applicant_name}</td><td>{r.dept}</td>
              <td>{r.judges_count}</td><td><b>{r.avg_score ?? '—'}</b></td>
              <td>{Number(r.avg_score) >= Number(c.pass_mark)
                ? <Tag kind="good">متأهلة</Tag> : <Tag>غير متأهلة</Tag>}</td></tr>))}</tbody></table>
      ) : <Empty icon="📊">لم تُسجل تقييمات بعد</Empty>}
    </Card>)
}
