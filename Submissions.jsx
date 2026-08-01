import { useEffect, useState } from 'react'
import { listCompetitions, listSubmissions } from '../lib/api'
import { Card, Tag, Empty } from '../components/UI.jsx'
import { SUB_STATUS, fmtDate, exportCSV } from '../lib/utils'

export default function Submissions(){
  const [comps, setComps] = useState([]); const [cid, setCid] = useState('')
  const [rows, setRows] = useState([]); const [q, setQ] = useState(''); const [tab, setTab] = useState('')
  useEffect(() => { listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') }) }, [])
  useEffect(() => { cid && listSubmissions(cid).then(({ data }) => setRows(data || [])) }, [cid])

  const view = rows.filter(r => (!tab || r.status === tab) &&
    (!q || (r.title + r.applicant_name + r.code + r.dept).includes(q)))

  return (
    <Card title="المشاركات" pad={false} actions={<>
      <input placeholder="بحث…" value={q} onChange={e => setQ(e.target.value)} />
      <select value={cid} onChange={e => setCid(e.target.value)}>
        {comps.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      <button className="btn sm" onClick={() => exportCSV('المشاركات', [
        ['الرمز','العنوان','المتقدم','القسم','المسار','الحالة','تاريخ التقديم'],
        ...view.map(r => [r.code, r.title, r.applicant_name, r.dept, r.track, SUB_STATUS[r.status], r.created_at?.slice(0,10)])
      ])}>📤 تصدير CSV</button></>}>
      <div className="tabs">
        <button className={!tab ? 'on' : ''} onClick={() => setTab('')}>الكل ({rows.length})</button>
        {Object.keys(SUB_STATUS).map(k => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {SUB_STATUS[k]} ({rows.filter(r => r.status === k).length})</button>))}
      </div>
      {view.length ? (
        <table><thead><tr><th>الرمز</th><th>العنوان</th><th>المتقدم</th><th>القسم</th><th>المسار</th><th>الحالة</th><th>التاريخ</th></tr></thead>
          <tbody>{view.map(r => (
            <tr key={r.id}><td>{r.code}</td><td><b>{r.title}</b></td><td>{r.applicant_name}</td>
              <td>{r.dept}</td><td>{r.track}</td><td><Tag kind="brand">{SUB_STATUS[r.status]}</Tag></td>
              <td>{fmtDate(r.created_at)}</td></tr>))}</tbody></table>
      ) : <Empty>لا توجد مشاركات مطابقة</Empty>}
    </Card>)
}
