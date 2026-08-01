import { useEffect, useState } from 'react'
import { listAudit } from '../lib/api'
import { Card, Empty } from '../components/UI.jsx'
import { exportCSV } from '../lib/utils'

export default function Audit(){
  const [rows, setRows] = useState([]); const [q, setQ] = useState('')
  useEffect(() => { listAudit().then(({ data }) => setRows(data || [])) }, [])
  const view = rows.filter(r => !q || ((r.actor_name || '') + r.action + (r.entity || '') + (r.details || '')).includes(q))
  return (
    <Card title="سجل العمليات" pad={false} actions={<>
      <input placeholder="بحث…" value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn sm" onClick={() => exportCSV('سجل_العمليات', [['التوقيت','المستخدم','الصلاحية','الإجراء','الكيان','التفاصيل'],
        ...view.map(r => [r.created_at, r.actor_name, r.actor_role, r.action, r.entity, r.details])])}>📤 تصدير</button></>}>
      {view.length ? <table><thead><tr><th>التوقيت</th><th>المستخدم</th><th>الإجراء</th><th>التفاصيل</th></tr></thead>
        <tbody>{view.map(r => (<tr key={r.id}>
          <td className="muted sm">{new Date(r.created_at).toLocaleString('ar-SA-u-ca-gregory-nu-latn')}</td>
          <td>{r.actor_name}<div className="muted sm">{r.actor_role}</div></td>
          <td><b>{r.action}</b><div className="muted sm">{r.entity}</div></td>
          <td className="muted">{r.details}</td></tr>))}</tbody></table>
        : <Empty icon="🧾">لا توجد عمليات مسجلة</Empty>}
    </Card>)
}
