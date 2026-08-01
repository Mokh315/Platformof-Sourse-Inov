-- ============================================================================
--  منصة إدارة أعمال لجنة ريادة الأعمال والابتكار — مخطط قاعدة البيانات
--  كلية العلوم — جامعة القصيم
--  PostgreSQL / Supabase
--  التنفيذ: SQL Editor في لوحة تحكم Supabase (نفّذ هذا الملف أولاً ثم seed.sql)
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------- الأنواع
create type app_role      as enum ('supervisor','manager','head','judge','applicant','partnerships');
-- supervisor = المشرف العام على الوحدة (عميد الكلية): اطّلاع شامل + اعتماد النتائج، بلا إدخال أو تعديل
create type comp_status   as enum ('draft','announced','open','screening','judging','results','closed');
create type sub_status    as enum ('submitted','screened_in','screened_out','judged','winner');
create type partner_cat   as enum ('gov','private','nonprofit','edu');
create type partner_state as enum ('prospect','contacted','negotiating','signed','active');
create type agr_status    as enum ('negotiating','active','ended');

-- ----------------------------------------------------------------- الأعضاء والصلاحيات
-- profiles مرتبط بـ auth.users (الدخول عبر البريد الجامعي / SSO)
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text not null,
  email        text unique not null,
  dept         text,
  job_title    text,                       -- المهمة في القرار الإداري
  committee_id uuid,                       -- اللجنة الفرعية
  phone        text,
  is_active    boolean default true,
  created_at   timestamptz default now()
);

create table user_roles (
  user_id uuid references profiles(id) on delete cascade,
  role    app_role not null,
  primary key (user_id, role)
);

create table committees (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  head_id      uuid references profiles(id),
  color        text default '#2a78d6',
  head_tasks   text[] default '{}',
  member_tasks text[] default '{}',
  created_at   timestamptz default now()
);
alter table profiles add constraint profiles_committee_fk
  foreign key (committee_id) references committees(id) on delete set null;

-- ----------------------------------------------------------------- معايير التحكيم
create table criteria (
  id       uuid primary key default uuid_generate_v4(),
  ord      int not null,
  domain   text not null,          -- المجال
  body     text not null,          -- نص المعيار
  max_score int not null default 5,
  active   boolean default true
);

-- ----------------------------------------------------------------- المسابقات
create table competitions (
  id            uuid primary key default uuid_generate_v4(),
  code          text unique not null,
  title         text not null,
  subtitle      text,
  description   text,
  audience      text default 'both',            -- students | faculty | both
  status        comp_status default 'draft',
  tracks        text[] default '{}',
  conditions    text[] default '{}',
  prizes        jsonb default '[]',             -- [{rank,value}]
  reg_start date, reg_end date,
  screen_start date, screen_end date,
  judge_start date, judge_end date,
  event_date date, results_date date,
  venue text, contact text,
  judges_per_submission int default 2,
  pass_mark numeric default 30,
  published boolean default false,
  results_published boolean default false,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- لجنة الفرز: محكم لكل قسم في كل مسابقة
create table screening_committee (
  competition_id uuid references competitions(id) on delete cascade,
  dept           text not null,
  member_id      uuid references profiles(id),
  primary key (competition_id, dept)
);

-- ----------------------------------------------------------------- المشاركات
create table submissions (
  id             uuid primary key default uuid_generate_v4(),
  competition_id uuid references competitions(id) on delete cascade,
  code           text not null,
  title          text not null,
  applicant_id   uuid references profiles(id),   -- إن كان مسجلاً بالنظام
  applicant_name text not null,
  applicant_type text default 'student',         -- student | faculty
  dept           text,
  email          text, phone text,
  track          text,
  team           text,
  ip_status      text,                           -- حالة الملكية الفكرية
  abstract       text,
  file_url       text,
  status         sub_status default 'submitted',
  screened_by    uuid references profiles(id),
  screened_at    timestamptz,
  screening_note text,
  created_at     timestamptz default now(),
  unique (competition_id, code)
);

create table assignments (
  id             uuid primary key default uuid_generate_v4(),
  submission_id  uuid references submissions(id) on delete cascade,
  judge_id       uuid references profiles(id) on delete cascade,
  assigned_by    uuid references profiles(id),
  assigned_at    timestamptz default now(),
  unique (submission_id, judge_id)
);

create table evaluations (
  id            uuid primary key default uuid_generate_v4(),
  submission_id uuid references submissions(id) on delete cascade,
  judge_id      uuid references profiles(id) on delete cascade,
  scores        jsonb not null,          -- {criteria_id: score}
  total         numeric default 0,       -- يُحتسب تلقائياً بالمحفّز أدناه
  note          text,
  submitted_at  timestamptz default now(),
  unique (submission_id, judge_id)
);

-- احتساب مجموع الدرجات تلقائياً من jsonb
create or replace function calc_eval_total() returns trigger
language plpgsql as $$
begin
  select coalesce(sum(value::numeric),0) into new.total from jsonb_each_text(new.scores);
  return new;
end; $$;
create trigger eval_total before insert or update on evaluations
  for each row execute function calc_eval_total();

-- عرض النتائج المحسوبة
create or replace view submission_scores as
select s.id as submission_id, s.competition_id, s.code, s.title, s.applicant_name, s.dept, s.track,
       count(e.id) as judges_count,
       round(avg(e.total),2) as avg_score,
       rank() over (partition by s.competition_id order by avg(e.total) desc nulls last) as rank
from submissions s left join evaluations e on e.submission_id = s.id
where s.status in ('screened_in','judged','winner')
group by s.id;

-- ----------------------------------------------------------------- الشراكات
create table partners (
  id        uuid primary key default uuid_generate_v4(),
  name      text not null,
  category  partner_cat default 'gov',
  region    text,
  address   text,
  website   text,
  email     text,
  phone     text,
  partnership_type text,
  status    partner_state default 'prospect',
  owner_id  uuid references profiles(id),
  note      text,
  created_at timestamptz default now()
);

create table agreements (
  id         uuid primary key default uuid_generate_v4(),
  partner_id uuid references partners(id) on delete cascade,
  competition_id uuid references competitions(id) on delete set null,
  title      text not null,
  kind       text,                       -- تمويلية | معرفية | تشغيلية
  amount     numeric default 0,
  status     agr_status default 'negotiating',
  start_date date, end_date date,
  file_url   text,
  note       text,
  created_at timestamptz default now()
);

create table communications (
  id         uuid primary key default uuid_generate_v4(),
  partner_id uuid references partners(id) on delete cascade,
  happened_on date default current_date,
  channel    text,
  summary    text not null,
  next_action text,
  done       boolean default false,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table kpis (
  id     uuid primary key default uuid_generate_v4(),
  name   text not null,
  target numeric not null,
  unit   text,
  source text,          -- partners_active | agreements_active | funding | manual
  manual_value numeric default 0
);

create table plan_phases (
  id     uuid primary key default uuid_generate_v4(),
  ord    int,
  name   text not null,
  period text,
  status text default 'todo',   -- todo | active | done
  items  text[] default '{}'
);

-- ----------------------------------------------------------------- سجل العمليات
create table audit_log (
  id         bigserial primary key,
  actor_id   uuid references profiles(id),
  actor_name text,
  actor_role text,
  action     text not null,
  entity     text,
  entity_id  uuid,
  details    text,
  created_at timestamptz default now()
);
create index audit_log_created_idx on audit_log(created_at desc);

-- دالة تسجيل عملية
create or replace function log_action(p_action text, p_entity text, p_entity_id uuid, p_details text)
returns void language plpgsql security definer as $$
begin
  insert into audit_log(actor_id, actor_name, actor_role, action, entity, entity_id, details)
  select auth.uid(), p.full_name,
         (select string_agg(r.role::text,',') from user_roles r where r.user_id = auth.uid()),
         p_action, p_entity, p_entity_id, p_details
  from profiles p where p.id = auth.uid();
end; $$;

-- ============================================================================
--  سياسات الصلاحيات (Row Level Security)
-- ============================================================================
create or replace function has_role(r app_role) returns boolean
language sql security definer stable as $$
  select exists(select 1 from user_roles where user_id = auth.uid() and role = r);
$$;

alter table profiles            enable row level security;
alter table user_roles          enable row level security;
alter table committees          enable row level security;
alter table criteria            enable row level security;
alter table competitions        enable row level security;
alter table screening_committee enable row level security;
alter table submissions         enable row level security;
alter table assignments         enable row level security;
alter table evaluations         enable row level security;
alter table partners            enable row level security;
alter table agreements          enable row level security;
alter table communications      enable row level security;
alter table kpis                enable row level security;
alter table plan_phases         enable row level security;
alter table audit_log           enable row level security;

-- قراءة عامة للمصادَق عليهم
create policy read_all on profiles      for select to authenticated using (true);
create policy read_all on committees    for select to authenticated using (true);
create policy read_all on criteria      for select to authenticated using (true);
create policy read_all on user_roles    for select to authenticated using (true);
create policy read_all on kpis          for select to authenticated using (true);
create policy read_all on plan_phases   for select to authenticated using (true);

-- المسابقات: الجميع يقرأ المنشور، المديرة تكتب
create policy read_pub on competitions for select to authenticated
  using (published or has_role('manager') or has_role('head') or has_role('supervisor'));
create policy write_mgr on competitions for all to authenticated
  using (has_role('manager')) with check (has_role('manager'));

create policy read_sc on screening_committee for select to authenticated using (true);
create policy write_sc on screening_committee for all to authenticated
  using (has_role('manager')) with check (has_role('manager'));

-- المشاركات: المتقدم يرى مشاركاته فقط، اللجان ترى الكل
create policy read_subs on submissions for select to authenticated using (
  has_role('manager') or has_role('head') or has_role('supervisor')
  or applicant_id = auth.uid()
  or exists(select 1 from assignments a where a.submission_id = submissions.id and a.judge_id = auth.uid())
);
create policy insert_subs on submissions for insert to authenticated
  with check (applicant_id = auth.uid() or has_role('manager'));
create policy update_subs on submissions for update to authenticated
  using (has_role('manager') or has_role('head'));

-- الإسناد: اللجان تكتب، المحكم يقرأ إسناداته
create policy read_asg on assignments for select to authenticated
  using (has_role('manager') or has_role('head') or has_role('supervisor') or judge_id = auth.uid());
create policy write_asg on assignments for all to authenticated
  using (has_role('manager') or has_role('head')) with check (has_role('manager') or has_role('head'));

-- التقييمات: المحكم يكتب تقييمه فقط ولا يرى تقييم غيره قبل الاعتماد
create policy read_eval on evaluations for select to authenticated using (
  judge_id = auth.uid() or has_role('manager') or has_role('head') or has_role('supervisor')
);
create policy write_eval on evaluations for insert to authenticated with check (judge_id = auth.uid());
create policy edit_eval  on evaluations for update to authenticated using (
  judge_id = auth.uid() and exists(
    select 1 from submissions s join competitions c on c.id = s.competition_id
    where s.id = evaluations.submission_id and c.results_published = false)
);

-- الشراكات
create policy read_part on partners for select to authenticated
  using (has_role('manager') or has_role('partnerships') or has_role('head') or has_role('supervisor'));
-- المشرف العام يقرأ الاتفاقيات وسجل التواصل دون تعديل
create policy read_agr  on agreements     for select to authenticated using (has_role('supervisor'));
create policy read_comm on communications for select to authenticated using (has_role('supervisor'));
create policy write_part on partners for all to authenticated
  using (has_role('manager') or has_role('partnerships'))
  with check (has_role('manager') or has_role('partnerships'));
create policy rw_agr on agreements for all to authenticated
  using (has_role('manager') or has_role('partnerships'))
  with check (has_role('manager') or has_role('partnerships'));
create policy rw_comm on communications for all to authenticated
  using (has_role('manager') or has_role('partnerships'))
  with check (has_role('manager') or has_role('partnerships'));

-- السجل: قراءة للإدارة، الكتابة عبر الدالة فقط
create policy read_audit on audit_log for select to authenticated
  using (has_role('manager') or has_role('head') or has_role('supervisor'));

-- اعتماد النتائج وإعلانها: متاح لمديرة الوحدة والمشرف العام فقط (دون منحهما تعديل بقية بيانات المسابقة)
create or replace function approve_results(p_competition uuid, p_published boolean)
returns void language plpgsql security definer as $$
begin
  if not (has_role('manager') or has_role('supervisor')) then
    raise exception 'غير مخوّل باعتماد النتائج';
  end if;
  update competitions
     set results_published = p_published,
         status = case when p_published then 'results'::comp_status else 'judging'::comp_status end
   where id = p_competition;
  perform log_action(case when p_published then 'اعتماد وإعلان النتائج' else 'إلغاء إعلان النتائج' end,
                     'competitions', p_competition, '');
end; $$;

-- ----------------------------------------------------------------- محفزات
-- إنشاء ملف تعريفي تلقائياً عند تسجيل مستخدم جديد
create or replace function handle_new_user() returns trigger
language plpgsql security definer as $$
begin
  insert into profiles(id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), new.email);
  insert into user_roles(user_id, role) values (new.id, 'applicant');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- تحديث حالة المشاركة تلقائياً عند اكتمال تقييمات محكميها
create or replace function sync_submission_status() returns trigger
language plpgsql as $$
declare need int; got int;
begin
  select count(*) into need from assignments where submission_id = new.submission_id;
  select count(*) into got  from evaluations where submission_id = new.submission_id;
  if need > 0 and got >= need then
    update submissions set status = 'judged'
      where id = new.submission_id and status = 'screened_in';
  end if;
  return new;
end; $$;
create trigger eval_sync after insert or update on evaluations
  for each row execute function sync_submission_status();
