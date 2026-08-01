import { useEffect, useState } from 'react'
import { listAgreements, saveAgreement, listPartners, listCompetitions } from '../lib/api'
import { Card, Stat, Tag, Modal, Bars } from '../components/UI.jsx'
import { money, pct, fmtDate, exportCSV } from '../lib/utils'

const EMPTY = { title:'', partner_id:'', kind:'تمويلية', amount:0, status:'negotiating', start_date:'', end_date:'', note:'' }

export default function Agreements(){
  const [rows, setRows] = useState([]); const [parts, setParts] = useState([]); const [comps, setComps] = useState([])
  const [edit, setEdit] = useState(null)
  const load = () => listAgreements().then(({ data }) => setRows(data || []))
  useEffect(() => { load(); listPartners().then(({ data }) => setParts(data || []))
    listCompetitions().then(({ data }) => setComps(data || [])) }, [])

  const active = rows.filter(r => r.status === 'active')
  const funding = active.reduce((s, r) => s + Number(r.amount || 0), 0)

  return (<>
    <h1>الاتفاقيات والرعايات</h1>
    <div className="grid g4">
      <Stat label="اتفاقيات فعّالة" value={active.length} sub="الهدف السنوي: 7" color="var(--s3)" />
      <Stat label="حجم التمويل" value={money(funding)} sub="الهدف: 300,000 ريال" />
      <Stat label="قيد التفاوض" value={rows.filter(r => r.status === 'negotiating').length} color="var(--s4)" />
      <Stat label="تحقق التمويل" value={pct(funding, 300000) + '%'} color="var(--s7)" />
    </div>
    <Card title="مساهمة الشركاء في التمويل">
      <Bars data={active.filter(r => r.amount > 0).map((r, i) => ({ k:r.partners?.name || '—', v:Number(r.amount), c:`var(--s${(i % 8) + 1})` }))} />
    </Card>
    <Card title="سجل الاتفاقيات" pad={false} actions={<>
      <button className="btn primary sm" onClick={() => setEdit(EMPTY)}>➕ اتفاقية</button>
      <button className="btn sm" onClick={() => exportCSV('الاتفاقيات', [
        ['الاتفاقية','الجهة','النموذج','القيمة','الحالة','البداية','النهاية'],
        ...rows.map(r => [r.title, r.partners?.name, r.kind, r.amount, r.status, r.start_date, r.end_date])])}>📤 تصدير</button></>}>
      <table><thead><tr><th>الاتفاقية</th><th>الجهة</th><th>النموذج</th><th>القيمة</th><th>المدة</th><th>الحالة</th><th></th></tr></thead>
        <tbody>{rows.map(r => (
          <tr key={r.id}><td><b>{r.title}</b><div className="muted sm">{r.note}</div></td>
            <td>{r.partners?.name}</td><td>{r.kind}</td><td>{r.amount ? money(r.amount) + ' ريال' : '—'}</td>
            <td>{fmtDate(r.start_date)} ← {fmtDate(r.end_date)}</td>
            <td><Tag kind={r.status === 'active' ? 'good' : 'warn'}>{r.status === 'active' ? 'فعّالة' : r.status === 'negotiating' ? 'قيد التفاوض' : 'منتهية'}</Tag></td>
            <td><button className="btn sm" onClick={() => setEdit(r)}>تعديل</button></td></tr>))}</tbody></table>
    </Card>

    {edit && <Modal wide title={edit.id ? 'تعديل اتفاقية' : 'اتفاقية جديدة'} onClose={() => setEdit(null)}
      footer={<button className="btn primary" onClick={async () => {
        const row = { ...edit }; delete row.partners
        Object.keys(row).forEach(k => row[k] === '' && (row[k] = null))
        await saveAgreement(row); setEdit(null); load() }}>💾 حفظ</button>}>
      <div className="field"><label>عنوان الاتفاقية</label>
        <input value={edit.title} onChange={e => setEdit({ ...edit, title:e.target.value })} /></div>
      <div className="grid g2">
        <div className="field"><label>الجهة</label>
          <select value={edit.partner_id || ''} onChange={e => setEdit({ ...edit, partner_id:e.target.value })}>
            <option value="">— اختر —</option>{parts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="field"><label>النموذج</label>
          <select value={edit.kind} onChange={e => setEdit({ ...edit, kind:e.target.value })}>
            {['تمويلية','معرفية','تشغيلية'].map(k => <option key={k}>{k}</option>)}</select></div>
        <div className="field"><label>القيمة (ريال)</label>
          <input type="number" value={edit.amount || 0} onChange={e => setEdit({ ...edit, amount:+e.target.value })} /></div>
        <div className="field"><label>الحالة</label>
          <select value={edit.status} onChange={e => setEdit({ ...edit, status:e.target.value })}>
            <option value="negotiating">قيد التفاوض</option><option value="active">فعّالة</option><option value="ended">منتهية</option></select></div>
        <div className="field"><label>البداية</label>
          <input type="date" value={edit.start_date || ''} onChange={e => setEdit({ ...edit, start_date:e.target.value })} /></div>
        <div className="field"><label>النهاية</label>
          <input type="date" value={edit.end_date || ''} onChange={e => setEdit({ ...edit, end_date:e.target.value })} /></div>
      </div>
      <div className="field"><label>مرتبطة بمسابقة</label>
        <select value={edit.competition_id || ''} onChange={e => setEdit({ ...edit, competition_id:e.target.value })}>
          <option value="">— غير مرتبطة —</option>{comps.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
    </Modal>}
  </>)
}
