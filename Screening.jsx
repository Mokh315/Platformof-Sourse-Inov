import { useEffect, useState } from 'react'
import { listCompetitions, listSubmissions, screenSubmission } from '../lib/api'
import { useAuth } from '../components/Auth.jsx'
import { Card, Stat, Tag, Modal, Empty } from '../components/UI.jsx'
import { SUB_STATUS } from '../lib/utils'

export default function Screening(){
  const { profile } = useAuth()
  const [comps, setComps] = useState([]); const [cid, setCid] = useState('')
  const [rows, setRows] = useState([]); const [dlg, setDlg] = useState(null); const [note, setNote] = useState('')
  const load = () => cid && listSubmissions(cid).then(({ data }) => setRows(data || []))
  useEffect(() => { listCompetitions().then(({ data }) => { setComps(data || []); setCid(data?.[0]?.id || '') }) }, [])
  useEffect(() => { load() }, [cid])

  const decide = async (row, decision) => {
    const { error } = await screenSubmission(row.id, decision, note || (decision === 'in' ? 'مطابق للشروط' : ''), profile.id)
    if(error) return alert(error.message)
    setDlg(null); setNote(''); load()
  }
  const pending = rows.filter(r => r.status === 'submitted')

  return (<>
    <h1>الفرز والترشيح</h1>
    <div className="grid g3">
      <Stat label="بانتظار الفرز" value={pending.length} color="var(--s4)" />
      <Stat label="مقبولة للتحكيم" value={rows.filter(r => ['screened_in','judged'].includes(r.status)).length} color="var(--s3)" />
      <Stat label="مستبعدة" value={rows.filter(r => r.status === 'screened_out').length} color="var(--s8)" />
    </div>
    <Card title="المشاركات بانتظار الفرز" pad={false} actions={
      <select value={cid} onChange={e => setCid(e.target.value)}>
        {comps.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>}>
      {pending.length ? (
        <table><thead><tr><th>الرمز</th><th>العنوان</th><th>المتقدم</th><th>القسم</th><th></th></tr></thead>
          <tbody>{pending.map(r => (
            <tr key={r.id}><td>{r.code}</td><td><b>{r.title}</b></td><td>{r.applicant_name}</td><td>{r.dept}</td>
              <td><button className="btn sm ok" onClick={() => decide(r, 'in')}>قبول</button>
                  <button className="btn sm danger" onClick={() => setDlg(r)}>استبعاد</button></td></tr>))}</tbody></table>
      ) : <Empty icon="🎉">لا توجد مشاركات بانتظار الفرز</Empty>}
    </Card>
    <Card title="نتائج الفرز" pad={false}>
      <table><thead><tr><th>الرمز</th><th>العنوان</th><th>الحالة</th><th>المبررات</th></tr></thead>
        <tbody>{rows.filter(r => r.status !== 'submitted').map(r => (
          <tr key={r.id}><td>{r.code}</td><td>{r.title}</td>
            <td><Tag kind={r.status === 'screened_out' ? 'bad' : 'good'}>{SUB_STATUS[r.status]}</Tag></td>
            <td className="muted">{r.screening_note}</td></tr>))}</tbody></table>
    </Card>
    {dlg && <Modal title={'استبعاد: ' + dlg.title} onClose={() => setDlg(null)}
      footer={<button className="btn danger" onClick={() => decide(dlg, 'out')}>تأكيد الاستبعاد</button>}>
      <div className="field"><label>مبررات الاستبعاد</label>
        <textarea value={note} onChange={e => setNote(e.target.value)} /></div>
    </Modal>}
  </>)
}
