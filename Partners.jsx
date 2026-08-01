import { useEffect, useState } from 'react'
import { listPartners, savePartner, logCommunication, listProfiles } from '../lib/api'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/Auth.jsx'
import { Card, Stat, Tag, Modal, Bars } from '../components/UI.jsx'
import { PARTNER_CAT, PARTNER_STATE, exportCSV } from '../lib/utils'

const EMPTY = { name:'', category:'gov', region:'القصيم', address:'', website:'', email:'',
  partnership_type:'', status:'prospect', note:'' }

export default function Partners(){
  const { profile } = useAuth()
  const [rows, setRows] = useState([]); const [q, setQ] = useState(''); const [tab, setTab] = useState('')
  const [edit, setEdit] = useState(null); const [comm, setComm] = useState(null)
  const [c, setC] = useState({ channel:'خطاب رسمي', summary:'', next_action:'', status:'contacted' })
  const load = () => listPartners().then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])

  const view = rows.filter(r => (!tab || r.status === tab) && (!q || (r.name + r.region + (r.partnership_type || '')).includes(q)))
  const saveComm = async () => {
    await logCommunication({ partner_id:comm.id, channel:c.channel, summary:c.summary,
      next_action:c.next_action, created_by:profile.id })
    await savePartner({ id:comm.id, status:c.status })
    setComm(null); setC({ channel:'خطاب رسمي', summary:'', next_action:'', status:'contacted' }); load()
  }

  return (<>
    <h1>الشركاء والرعاة</h1>
    <div className="grid g4">
      <Stat label="إجمالي الجهات" value={rows.length} />
      <Stat label="شراكات فعّالة/موقّعة" value={rows.filter(r => ['signed','active'].includes(r.status)).length} color="var(--s3)" sub="الهدف السنوي: 10" />
      <Stat label="قيد التفاوض" value={rows.filter(r => r.status === 'negotiating').length} color="var(--s4)" />
      <Stat label="جهات مستهدفة" value={rows.filter(r => r.status === 'prospect').length} color="var(--s7)" />
    </div>
    <div className="grid g2">
      <Card title="حسب حالة الشراكة">
        <Bars data={Object.keys(PARTNER_STATE).map((k, i) => ({ k:PARTNER_STATE[k],
          v:rows.filter(r => r.status === k).length, c:`var(--s${i + 1})` }))} /></Card>
      <Card title="حسب التصنيف">
        <Bars data={Object.keys(PARTNER_CAT).map((k, i) => ({ k:PARTNER_CAT[k],
          v:rows.filter(r => r.category === k).length, c:`var(--s${i + 1})` }))} /></Card>
    </div>
    <Card title="قاعدة الجهات" pad={false} actions={<>
      <input placeholder="بحث…" value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn primary sm" onClick={() => setEdit(EMPTY)}>➕ إضافة جهة</button>
      <button className="btn sm" onClick={() => exportCSV('الشركاء', [
        ['الجهة','التصنيف','المنطقة','الموقع','البريد','نوع الشراكة','الحالة'],
        ...view.map(r => [r.name, PARTNER_CAT[r.category], r.region, r.website, r.email, r.partnership_type, PARTNER_STATE[r.status]])
      ])}>📤 تصدير</button></>}>
      <div className="tabs">
        <button className={!tab ? 'on' : ''} onClick={() => setTab('')}>الكل</button>
        {Object.keys(PARTNER_STATE).map(k => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{PARTNER_STATE[k]}</button>))}
      </div>
      <table><thead><tr><th>الجهة</th><th>التصنيف</th><th>المنطقة</th><th>نوع الشراكة</th><th>الحالة</th><th></th></tr></thead>
        <tbody>{view.map(r => (
          <tr key={r.id}><td><b>{r.name}</b><div className="muted sm">{r.address}</div></td>
            <td>{PARTNER_CAT[r.category]}</td><td>{r.region}</td><td className="muted">{r.partnership_type}</td>
            <td><Tag kind="brand">{PARTNER_STATE[r.status]}</Tag></td>
            <td><button className="btn sm" onClick={() => setEdit(r)}>تعديل</button>
                <button className="btn sm" onClick={() => { setComm(r); setC(x => ({ ...x, status:r.status })) }}>✉️ تواصل</button></td></tr>))}
        </tbody></table>
    </Card>

    {edit && <Modal wide title={edit.id ? 'تعديل جهة' : 'إضافة جهة'} onClose={() => setEdit(null)}
      footer={<button className="btn primary" onClick={async () => { await savePartner(edit); setEdit(null); load() }}>💾 حفظ</button>}>
      <div className="grid g2">
        {[['name','اسم الجهة'],['region','المنطقة'],['address','العنوان'],['website','الموقع'],
          ['email','البريد'],['partnership_type','نوع الشراكة']].map(([k, l]) => (
          <div className="field" key={k}><label>{l}</label>
            <input value={edit[k] || ''} onChange={e => setEdit({ ...edit, [k]:e.target.value })} /></div>))}
        <div className="field"><label>التصنيف</label>
          <select value={edit.category} onChange={e => setEdit({ ...edit, category:e.target.value })}>
            {Object.keys(PARTNER_CAT).map(k => <option key={k} value={k}>{PARTNER_CAT[k]}</option>)}</select></div>
        <div className="field"><label>الحالة</label>
          <select value={edit.status} onChange={e => setEdit({ ...edit, status:e.target.value })}>
            {Object.keys(PARTNER_STATE).map(k => <option key={k} value={k}>{PARTNER_STATE[k]}</option>)}</select></div>
      </div>
      <div className="field"><label>ملاحظات</label>
        <textarea value={edit.note || ''} onChange={e => setEdit({ ...edit, note:e.target.value })} /></div>
    </Modal>}

    {comm && <Modal title={'تسجيل تواصل — ' + comm.name} onClose={() => setComm(null)}
      footer={<button className="btn primary" onClick={saveComm}>💾 حفظ</button>}>
      <div className="field"><label>القناة</label>
        <select value={c.channel} onChange={e => setC({ ...c, channel:e.target.value })}>
          {['خطاب رسمي','بريد إلكتروني','اتصال هاتفي','اجتماع','زيارة ميدانية','توقيع اتفاقية'].map(x => <option key={x}>{x}</option>)}</select></div>
      <div className="field"><label>ملخص التواصل</label>
        <textarea value={c.summary} onChange={e => setC({ ...c, summary:e.target.value })} /></div>
      <div className="field"><label>الإجراء التالي</label>
        <input value={c.next_action} onChange={e => setC({ ...c, next_action:e.target.value })} /></div>
      <div className="field"><label>تحديث حالة الشراكة</label>
        <select value={c.status} onChange={e => setC({ ...c, status:e.target.value })}>
          {Object.keys(PARTNER_STATE).map(k => <option key={k} value={k}>{PARTNER_STATE[k]}</option>)}</select></div>
    </Modal>}
  </>)
}
