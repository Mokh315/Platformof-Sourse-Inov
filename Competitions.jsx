import { useEffect, useState } from 'react'
import { listCompetitions, saveCompetition, setCompetitionStatus } from '../lib/api'
import { Card, Tag, Modal, Empty } from '../components/UI.jsx'
import { COMP_STATUS, fmtDate } from '../lib/utils'

const EMPTY = { code:'', title:'', subtitle:'', description:'', audience:'both', status:'draft',
  tracks:[], conditions:[], prizes:[], reg_start:'', reg_end:'', screen_start:'', screen_end:'',
  judge_start:'', judge_end:'', event_date:'', results_date:'', venue:'', contact:'',
  judges_per_submission:2, pass_mark:30, published:false }

export default function Competitions(){
  const [rows, setRows] = useState([]); const [edit, setEdit] = useState(null)
  const load = () => listCompetitions().then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])

  const save = async () => {
    const row = { ...edit,
      tracks: typeof edit.tracks === 'string' ? edit.tracks.split('\n').filter(Boolean) : edit.tracks,
      conditions: typeof edit.conditions === 'string' ? edit.conditions.split('\n').filter(Boolean) : edit.conditions }
    Object.keys(row).forEach(k => row[k] === '' && (row[k] = null))
    const { error } = await saveCompetition(row)
    if(error) return alert(error.message)
    setEdit(null); load()
  }

  return (<>
    <h1>المسابقات والإعلانات
      <button className="btn primary" onClick={() => setEdit(EMPTY)}>➕ مسابقة جديدة</button></h1>
    <div className="grid g2">
      {rows.map(c => (
        <Card key={c.id} title={c.title} actions={<Tag kind="brand">{COMP_STATUS[c.status]}</Tag>}>
          <p className="muted">{c.subtitle}</p>
          <dl className="kv">
            <dt>الرمز</dt><dd>{c.code}</dd>
            <dt>التسجيل</dt><dd>{fmtDate(c.reg_start)} ← {fmtDate(c.reg_end)}</dd>
            <dt>يوم الملتقى</dt><dd>{fmtDate(c.event_date)}</dd>
            <dt>النشر</dt><dd>{c.published ? <Tag kind="good">منشورة</Tag> : <Tag>غير منشورة</Tag>}</dd>
          </dl>
          <div className="row">
            <button className="btn sm" onClick={() => setEdit({ ...c, tracks:(c.tracks || []).join('\n'), conditions:(c.conditions || []).join('\n') })}>✏️ تعديل</button>
            <button className="btn sm" onClick={async () => { await saveCompetition({ id:c.id, published:!c.published }); load() }}>
              {c.published ? 'إلغاء النشر' : '📣 نشر'}</button>
            <select value={c.status} onChange={async e => { await setCompetitionStatus(c.id, e.target.value); load() }}>
              {Object.keys(COMP_STATUS).map(k => <option key={k} value={k}>{COMP_STATUS[k]}</option>)}</select>
          </div>
        </Card>))}
      {!rows.length && <Empty icon="📣">لا توجد مسابقات — ابدأ بإنشاء واحدة</Empty>}
    </div>

    {edit && <Modal wide title={edit.id ? 'تعديل مسابقة' : 'مسابقة جديدة'} onClose={() => setEdit(null)}
      footer={<><button className="btn primary" onClick={save}>💾 حفظ</button>
        <button className="btn" onClick={() => setEdit(null)}>إلغاء</button></>}>
      <div className="grid g2">
        <F l="عنوان المسابقة" v={edit.title} on={v => setEdit({ ...edit, title:v })} />
        <F l="الرمز" v={edit.code} on={v => setEdit({ ...edit, code:v })} />
        <F l="بداية التسجيل" t="date" v={edit.reg_start} on={v => setEdit({ ...edit, reg_start:v })} />
        <F l="نهاية التسجيل" t="date" v={edit.reg_end} on={v => setEdit({ ...edit, reg_end:v })} />
        <F l="بداية التحكيم" t="date" v={edit.judge_start} on={v => setEdit({ ...edit, judge_start:v })} />
        <F l="نهاية التحكيم" t="date" v={edit.judge_end} on={v => setEdit({ ...edit, judge_end:v })} />
        <F l="يوم الملتقى" t="date" v={edit.event_date} on={v => setEdit({ ...edit, event_date:v })} />
        <F l="إعلان النتائج" t="date" v={edit.results_date} on={v => setEdit({ ...edit, results_date:v })} />
        <F l="عدد المحكمين لكل مشاركة" t="number" v={edit.judges_per_submission} on={v => setEdit({ ...edit, judges_per_submission:+v })} />
        <F l="الحد الأدنى للتأهل" t="number" v={edit.pass_mark} on={v => setEdit({ ...edit, pass_mark:+v })} />
      </div>
      <F l="المكان" v={edit.venue} on={v => setEdit({ ...edit, venue:v })} />
      <F l="وصف الإعلان" area v={edit.description} on={v => setEdit({ ...edit, description:v })} />
      <F l="المسارات (سطر لكل مسار)" area v={edit.tracks} on={v => setEdit({ ...edit, tracks:v })} />
      <F l="الشروط (سطر لكل شرط)" area v={edit.conditions} on={v => setEdit({ ...edit, conditions:v })} />
    </Modal>}
  </>)
}

const F = ({ l, v, on, t = 'text', area }) => (
  <div className="field"><label>{l}</label>
    {area ? <textarea value={v || ''} onChange={e => on(e.target.value)} />
          : <input type={t} value={v || ''} onChange={e => on(e.target.value)} />}</div>
)
