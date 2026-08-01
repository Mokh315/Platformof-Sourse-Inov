import { useEffect, useState } from 'react'
import { listCommittees, listProfiles, listCriteria } from '../lib/api'
import { Card, Tag } from '../components/UI.jsx'
import { exportCSV } from '../lib/utils'

export default function Committees(){
  const [coms, setComs] = useState([]); const [people, setPeople] = useState([]); const [crit, setCrit] = useState([])
  useEffect(() => { listCommittees().then(({ data }) => setComs(data || []))
    listProfiles().then(({ data }) => setPeople(data || []))
    listCriteria().then(({ data }) => setCrit(data || [])) }, [])
  return (<>
    <h1>اللجان والأعضاء</h1>
    <div className="grid g2">{coms.map(c => (
      <Card key={c.id} title={c.name} actions={<Tag kind="brand">{people.filter(p => p.committee_id === c.id).length} أعضاء</Tag>}>
        <b>رئيس اللجنة:</b> {c.head?.full_name || '—'}
        <ul>{people.filter(p => p.committee_id === c.id).map(p => (
          <li key={p.id}>{p.full_name} — <span className="muted">{p.dept} • {p.job_title}</span></li>))}</ul>
        <details><summary>مهام رئيس اللجنة</summary><ul>{(c.head_tasks || []).map((t, i) => <li key={i}>{t}</li>)}</ul></details>
        <details><summary>مهام الأعضاء</summary><ul>{(c.member_tasks || []).map((t, i) => <li key={i}>{t}</li>)}</ul></details>
      </Card>))}</div>
    <Card title="أعضاء الوحدة" pad={false} actions={
      <button className="btn sm" onClick={() => exportCSV('الأعضاء', [['الاسم','القسم','المهمة','البريد'],
        ...people.map(p => [p.full_name, p.dept, p.job_title, p.email])])}>📤 تصدير</button>}>
      <table><thead><tr><th>الاسم</th><th>القسم</th><th>المهمة</th><th>الصلاحيات</th></tr></thead>
        <tbody>{people.map(p => (<tr key={p.id}><td><b>{p.full_name}</b></td><td>{p.dept}</td>
          <td>{p.job_title}</td><td>{(p.user_roles || []).map(r => <Tag key={r.role}>{r.role}</Tag>)}</td></tr>))}</tbody></table>
    </Card>
    <Card title={`معايير التحكيم (${crit.length} معايير — ${crit.reduce((s, c) => s + c.max_score, 0)} درجة)`} pad={false}>
      <table><thead><tr><th>المجال</th><th>المعيار</th><th>الدرجة</th></tr></thead>
        <tbody>{crit.map(k => <tr key={k.id}><td><b>{k.domain}</b></td><td className="muted">{k.body}</td><td>{k.max_score}</td></tr>)}</tbody></table>
    </Card>
  </>)
}
