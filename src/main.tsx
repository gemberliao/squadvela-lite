import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  Users,
  ClipboardCheck,
  House,
  Settings,
  ArrowUpRight,
  Plus,
  Download,
  Upload,
  Languages,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  MapPin,
  HardDrive,
  ChartNoAxesCombined,
  CalendarPlus,
  ArrowRight,
  ShieldCheck,
  Database,
  Menu,
  Pencil,
  Clock,
  FileDown,
} from "lucide-react";
import {
  blank,
  day,
  example,
  local,
  parseList,
  stats,
  uid,
  validate,
  csv,
  shift,
  norm,
  type Team,
  type Person,
  type Session,
  type Mark,
} from "./data.ts";
import { cta, pro, download } from "./links.ts";
import "./style.css";
const prefix = "squadvela-lite:1:";
function read(key: string) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}
function pref(key: string, value: string) {
  try {
    localStorage.setItem(prefix + key, value);
  } catch {
    /* Optional preference */
  }
}
function saveFile(file: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], {
      type: file.endsWith(".csv")
        ? "text/csv;charset=utf-8"
        : "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function restoreTeam(raw: string | null, sample: boolean) {
  try {
    return raw
      ? validate(JSON.parse(raw))
      : sample
        ? example()
        : blank("My Team");
  } catch {
    return null;
  }
}
import logo from "../site/mark.svg?inline";
const markKeys = ["in", "out", "leave"] as const;
function App() {
  const [zh, setZh] = useState(read("lang") === "zh");
  const t = (a: string, b: string) => (zh ? b : a);
  const [sample, setSample] = useState(read("space") !== "mine");
  const space = sample ? "example" : "mine";
  const last = useRef(read(space));
  const [state, setState] = useState(() => restoreTeam(last.current, sample));
  const [fallback] = useState(() => blank("My Team"));
  const team = state ?? fallback;
  const [page, setPage] = useState(state ? 0 : 5);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [pop, setPop] = useState("");
  const [person, setPerson] = useState<Person>();
  const [event, setEvent] = useState<Session>();
  const [search, setSearch] = useState("");
  const [selected, select] = useState("");
  const [date, setDate] = useState(day());
  const [rows, setRows] = useState<ReturnType<typeof parseList>>([]);
  const [pending, setPending] = useState<Team>();
  const [image, setImage] = useState(team.logo);
  const dialog = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState(day());
  useEffect(() => {
    const timer = setInterval(() => setNow(day()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-Hant" : "en";
    pref("lang", zh ? "zh" : "en");
  }, [zh]);
  useEffect(() => {
    if (pop) dialog.current?.showModal();
    else dialog.current?.close();
  }, [pop]);
  useEffect(() => {
    if (message) {
      const i = setTimeout(() => setMessage(""), 3200);
      return () => clearTimeout(i);
    }
  }, [message]);
  useEffect(() => {
    const cb = (e: StorageEvent) => {
      if (!e.key || e.key === prefix + space)
        setError(
          t(
            "Changed in another tab. Reload before editing.",
            "其他分頁有更新，請重新載入後編輯。",
          ),
        );
    };
    window.addEventListener("storage", cb);
    return () => window.removeEventListener("storage", cb);
  }, [space, zh]);
  const active = team.people.filter((p) => p.active);
  const order = (a: Session, b: Session) =>
    (a.day + a.time).localeCompare(b.day + b.time);
  const sorted = [...team.events].sort(order);
  const valid = sorted.filter((e) => !e.canceled);
  const upcoming = valid.filter((e) => e.day >= now);
  const session =
    valid.find((e) => e.id === selected) ||
    valid.filter((e) => e.day <= now).at(-1) ||
    valid[0];
  const mark = session ? team.marks[session.id] || {} : {};
  const total = stats(team);
  const locale = zh ? "zh-TW" : "en-US";
  const fmt = (
    d: string,
    opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
  ) => local(d).toLocaleDateString(locale, opts);
  const marks = {
    in: t("Present", "出席"),
    out: t("Absent", "缺席"),
    leave: t("Excused", "請假"),
  };
  const statHint = t(
    "Present ÷ (present + absent). Unmarked, excused and canceled sessions excluded.",
    "出席 ÷（出席＋缺席）。未點名、請假及已取消場次不列入。",
  );
  const tabs = [
    t("Overview", "總覽"),
    t("Members", "隊員"),
    t("Events", "活動"),
    t("Calendar", "行事曆"),
    t("Attendance", "出缺席"),
    t("Settings", "設定"),
    t("Lite vs Pro", "版本比較"),
  ];
  const icons = [
    House,
    Users,
    CalendarDays,
    CalendarPlus,
    ClipboardCheck,
    Settings,
    ArrowUpRight,
  ];
  const addText = t("Add event", "新增活動"),
    memberText = t("Add member", "新增隊員");
  const memberHeaders = [
    t("Name", "姓名"),
    t("Number", "背號"),
    t("Status", "狀態"),
  ];
  const status = (a: boolean) =>
    a ? t("Active", "在隊") : t("Archived", "封存");
  const invalid = t(
    "Invalid or duplicate fields. Check names, numbers and dates.",
    "資料格式錯誤或重複。請確認姓名、背號及日期。",
  );
  const close = () => {
    setPop("");
    setError("");
  };
  function go(n: number) {
    setPage(n);
    setDrawer(false);
    setSearch("");
    window.scrollTo(0, 0);
  }
  function changeSpace() {
    const key = sample ? "mine" : "example";
    last.current = read(key);
    const data = restoreTeam(last.current, !sample);
    setState(data);
    setImage(data?.logo || "");
    setSample(!sample);
    pref("space", key);
    select("");
    setDate(now);
    setError("");
    setMessage("");
    go(data ? 0 : 5);
  }
  function commit(data: Team, recovery = false) {
    if (!state && !recovery) {
      setError(
        t("Recover local data in Settings first.", "請先至設定復原資料。"),
      );
      return false;
    }
    try {
      validate(data);
    } catch {
      setError(invalid);
      return false;
    }
    try {
      if (localStorage.getItem(prefix + space) !== last.current) {
        setError(
          t(
            "Data changed. Reload this tab before editing.",
            "資料已更新，請重新載入再編輯。",
          ),
        );
        return false;
      }
      const next = JSON.stringify(data);
      localStorage.setItem(prefix + space, next);
      last.current = next;
    } catch {
      setError(
        t(
          "Not saved. Storage is full or blocked. Back up before leaving.",
          "未儲存，空間已滿或儲存遭封鎖。請先備份。",
        ),
      );
      return false;
    }
    setState(data);
    close();
    setMessage(t("Saved on this device", "已儲存於本機"));
    return true;
  }
  function openMember(p?: Person) {
    setPerson(p);
    setError("");
    setPop("person");
  }
  function openEvent(e?: Session, d = now) {
    setEvent(e);
    setDate(d);
    setError("");
    setPop("event");
  }
  function attend(e: Session) {
    select(e.id);
    go(4);
  }
  function setMark(person: string | undefined, value: Mark) {
    if (!session) return;
    const row = { ...mark };
    if (person) {
      if (row[person] === value) delete row[person];
      else row[person] = value;
    } else for (const p of active) if (!row[p.id]) row[p.id] = value;
    commit({ ...team, marks: { ...team.marks, [session.id]: row } });
  }
  function form(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget),
      get = (k: string) => String(f.get(k) || "").trim();
    if (pop === "person") {
      const p = {
        id: person?.id || uid(),
        name: get("name"),
        number: get("number"),
        active: get("status") === "active",
      };
      commit({
        ...team,
        people: person
          ? team.people.map((a) => (a.id === p.id ? p : a))
          : [...team.people, p],
      });
    } else if (pop === "event") {
      const e = {
        id: event?.id || uid(),
        day: get("day"),
        time: get("time"),
        title: get("title"),
        place: get("place"),
        canceled: get("cancel") === "on",
      };
      if (
        commit({
          ...team,
          events: event
            ? team.events.map((a) => (a.id === e.id ? e : a))
            : [...team.events, e],
        })
      ) {
        setDate(e.day);
        select(e.id);
      }
    } else if (pop === "team") {
      commit({ ...team, team: get("team"), logo: image });
    } else if (pop === "import") {
      if (rows.length && !rows.some((r) => r.error))
        commit({
          ...team,
          people: [
            ...team.people,
            ...rows.map(({ name, number, active }) => ({
              name,
              number,
              active,
              id: uid(),
            })),
          ],
        });
    } else if (pop === "restore" && pending) {
      if (commit(pending, true)) {
        select("");
        setDate(now);
        go(0);
      }
    } else if (pop === "reset" && sample) {
      if (commit(example(), true)) {
        select("");
        go(0);
      }
    }
  }
  async function load(file: File, kind: string) {
    try {
      setError("");
      if (kind === "logo") {
        if (
          file.size > 200000 ||
          !["image/png", "image/webp", "image/jpeg"].includes(file.type)
        )
          throw Error();
        const reader = new FileReader();
        const url = await new Promise<string>((ok, bad) => {
          reader.onload = () => ok(String(reader.result));
          reader.onerror = bad;
          reader.readAsDataURL(file);
        });
        const img = new Image();
        img.src = url;
        await img.decode();
        setImage(url);
      } else if (kind === "csv") {
        if (file.size > 1000000) throw Error();
        setRows(
          parseList(
            new TextDecoder("utf-8", { fatal: true }).decode(
              await file.arrayBuffer(),
            ),
            team,
          ),
        );
        setPop("import");
      } else {
        if (file.size > 8000000) throw Error();
        const restored = validate(JSON.parse(await file.text()));
        if (restored.logo) {
          const img = new Image();
          img.src = restored.logo;
          await img.decode();
        }
        setPending(restored);
        setPop("restore");
      }
    } catch {
      setError(
        kind === "csv"
          ? t(
              "Use UTF-8 CSV with name,number. Up to 1,000 rows and 1 MB.",
              "請使用 UTF-8 CSV，標頭為姓名,背號。最多 1,000 筆及 1 MB。",
            )
          : kind === "logo"
            ? t(
                "Choose a PNG, JPEG or WebP up to 200 KB.",
                "請選 200 KB 內 PNG、JPEG 或 WebP。",
              )
            : t(
                "Not a valid Lite backup. Nothing changed.",
                "備份檔無效，未變更資料。",
              ),
      );
    }
  }
  function picker(label: string, kind: string, accept: string) {
    return (
      <label className="button file">
        <Upload />
        {label}
        <input
          type="file"
          accept={accept}
          aria-label={label}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f, kind);
            e.target.value = "";
          }}
        />
      </label>
    );
  }
  const roster = () =>
    saveFile(
      "members.csv",
      csv([
        memberHeaders,
        ...team.people.map((p) => [p.name, p.number, status(p.active)]),
      ]),
    );
  function attendanceCSV() {
    const list = [
      [
        t("Date", "日期"),
        t("Time", "時間"),
        t("Event", "活動"),
        t("Location", "地點"),
        ...memberHeaders,
      ],
    ];
    for (const e of valid)
      for (const p of team.people) {
        const m = team.marks[e.id]?.[p.id];
        if (m)
          list.push([
            e.day,
            e.time,
            e.title,
            e.place,
            p.name,
            p.number,
            marks[m],
          ]);
      }
    saveFile("attendance.csv", csv(list));
  }
  const proButton = (
    <a
      className="button pro"
      rel="noopener noreferrer"
      target="_blank"
      href={pro}
    >
      {cta}
      <ArrowUpRight />
    </a>
  );
  const addButton = (
    <button
      className="primary"
      onClick={() => openEvent(undefined, page === 3 ? date : now)}
    >
      <Plus />
      {addText}
    </button>
  );
  const noPeople = (
    <div className="empty">
      {t("Your roster is empty.", "尚未建立名單。")}
      <button onClick={() => openMember()}>
        <Plus />
        {memberText}
      </button>
    </div>
  );
  const noEvents = (
    <div className="empty">
      {t("No sessions scheduled.", "尚無活動。")}
      {addButton}
    </div>
  );
  function eventRows(es: Session[]) {
    return es.length
      ? es.map((e) => (
          <div key={e.id} className={"entry " + (e.canceled ? "muted" : "")}>
            <span className="stamp">
              {fmt(e.day, { month: "short" })}
              <strong>{Number(e.day.slice(-2))}</strong>
            </span>
            <button
              className="plain grow left"
              onClick={() => openEvent(e, e.day)}
            >
              <strong>
                {e.title} {e.canceled && t("· Canceled", "· 已取消")}
              </strong>
              <small>
                <Clock />
                {e.time}{" "}
                {e.place && (
                  <>
                    <MapPin />
                    {e.place}
                  </>
                )}
              </small>
            </button>
            {page === 2 ? (
              <button
                aria-label={t("Edit ", "編輯 ") + e.title}
                onClick={() => openEvent(e, e.day)}
              >
                <Pencil />
              </button>
            ) : null}
            {!e.canceled && (
              <button
                className="plain"
                onClick={() => attend(e)}
                aria-label={t("Attendance for ", "點名 ") + e.title}
              >
                <ClipboardCheck />
                <span className="wide">{t("Roll call", "點名")}</span>
                <ChevronRight />
              </button>
            )}
          </div>
        ))
      : noEvents;
  }
  const six = valid
    .filter((e) => Object.keys(team.marks[e.id] || {}).length > 0)
    .slice(-6);
  const overview = page === 0 && (
    <>
      <div className="metrics">
        {[
          [tabs[1], active.length, Users, t("Active members", "在隊人數"), 1],
          [
            t("Attendance rate", "出席率"),
            total.pct,
            ChartNoAxesCombined,
            t("All marked sessions", "所有已點名場次"),
            4,
          ],
          [
            t("Upcoming events", "近期活動"),
            upcoming.length,
            CalendarDays,
            t("From today", "自今日起"),
            3,
          ],
          [
            t("Check-ins", "出席人次"),
            total.yes,
            ClipboardCheck,
            t("Total present", "累計出席"),
            4,
          ],
        ].map(([s, v, I, h, k]) => {
          const Icon = I as typeof House;
          return (
            <button
              className="panel metric"
              key={String(s)}
              onClick={() => go(Number(k))}
            >
              <span>{String(s)}</span>
              <Icon />
              <b>{String(v)}</b>
              <small>{String(h)}</small>
            </button>
          );
        })}
      </div>
      <div className="split">
        <section className="panel">
          <div className="row apart">
            <h2>{t("Attendance trend", "出席趨勢")}</h2>
            <small>{t("Last 6 sessions", "最近六場")}</small>
          </div>
          {six.length ? (
            <div className="bars">
              {six.map((e) => {
                const v = stats(team, [e.id]).pct;
                return (
                  <button key={e.id} title={e.title} onClick={() => attend(e)}>
                    <b>{v}</b>
                    <i style={{ height: (parseInt(v) || 0) + "%" }} />
                    <small>{e.day.slice(5).replace("-", "/")}</small>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              {t(
                "Mark attendance to see your trend.",
                "完成點名後會顯示趨勢。",
              )}
            </div>
          )}
        </section>
        <section className="panel">
          <h2>{t("Next session", "下一場活動")}</h2>
          {upcoming[0] ? (
            <div className="next">
              <small>
                {fmt(upcoming[0].day, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}{" "}
                · {upcoming[0].time}
              </small>
              <h3>{upcoming[0].title}</h3>
              <small>
                <MapPin />
                {upcoming[0].place || "—"}
              </small>
              <button onClick={() => attend(upcoming[0])}>
                {t("Open roll call", "開始點名")}
                <ArrowRight />
              </button>
            </div>
          ) : (
            noEvents
          )}
        </section>
        <section className="panel">
          <div className="row apart">
            <h2>{t("Upcoming events", "近期活動")}</h2>
            <button className="plain" onClick={() => go(2)}>
              {t("View all", "查看全部")}
              <ChevronRight />
            </button>
          </div>
          {eventRows(upcoming.slice(0, 4))}
        </section>
        <section className="panel">
          <div className="row apart">
            <h2>{t("Roster", "隊員名單")}</h2>
            <button className="plain" onClick={() => go(1)}>
              {tabs[1]}
              <ChevronRight />
            </button>
          </div>
          {active.length
            ? active.slice(0, 5).map((p) => (
                <button
                  className="person plain"
                  key={p.id}
                  onClick={() => openMember(p)}
                >
                  <span className="avatar">{p.name[0]}</span>
                  <span className="grow left">{p.name}</span>
                  <strong>{stats(team, undefined, p.id).pct}</strong>
                </button>
              ))
            : noPeople}
        </section>
      </div>
    </>
  );
  const matches = team.people.filter((p) =>
    norm(p.name + " " + p.number).includes(norm(search)),
  );
  const people = page === 1 && (
    <section className="panel">
      <div className="row">
        <input
          className="grow"
          type="search"
          placeholder={t("Find by name or number", "搜尋姓名或背號")}
          aria-label={t("Find members", "搜尋隊員")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {picker(t("Import CSV", "匯入 CSV"), "csv", ".csv")}
        <button onClick={roster}>
          <Download />
          {t("Export CSV", "匯出 CSV")}
        </button>
      </div>
      <p>
        {t(
          "Import a UTF-8 CSV with name,number. Use unique names and numbers.",
          "使用 UTF-8 CSV，欄位為姓名,背號，不可重複。",
        )}{" "}
        <button
          className="link"
          onClick={() =>
            saveFile(
              "sample.csv",
              csv([memberHeaders.slice(0, 2), ["Alex Lin", "12"]]),
            )
          }
        >
          {t("Sample CSV", "範例 CSV")}
        </button>
      </p>
      {team.people.length === 0 ? (
        noPeople
      ) : matches.length ? (
        matches.map((p) => {
          const s = stats(team, undefined, p.id);
          return (
            <div className="entry" key={p.id}>
              <span className="avatar">{p.number || p.name[0]}</span>
              <div className="grow">
                <b>{p.name}</b>
                <small>
                  {status(p.active)} · {s.yes} {marks.in} / {s.no} {marks.out} /{" "}
                  {s.leave} {marks.leave}
                </small>
              </div>
              <b>{s.pct}</b>
              <button
                aria-label={t("Edit ", "編輯 ") + p.name}
                onClick={() => openMember(p)}
              >
                <Pencil />
              </button>
            </div>
          );
        })
      ) : (
        <p>{t("No matches", "找不到隊員")}</p>
      )}
      <p>{statHint}</p>
    </section>
  );
  const start = date.slice(0, 7) + "-01",
    first = shift(start, -local(start).getDay());
  function month(delta: number) {
    const m = local(start);
    m.setMonth(m.getMonth() + delta);
    setDate(day(m));
  }
  const calendar = page === 3 && (
    <section className="panel">
      <div className="row apart">
        <h2>{fmt(date, { year: "numeric", month: "long" })}</h2>
        <div className="row">
          <button
            aria-label={t("Previous month", "上月")}
            onClick={() => month(-1)}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => setDate(now)}>{t("Today", "今天")}</button>
          <button aria-label={t("Next month", "下月")} onClick={() => month(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="grid">
        {Array.from({ length: 7 }, (_, i) => (
          <small key={i}>{fmt(shift(first, i), { weekday: "short" })}</small>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = shift(first, i),
            es = sorted.filter((e) => e.day === d);
          return (
            <button
              key={d}
              aria-label={d}
              aria-pressed={date === d}
              className={
                (d.slice(0, 7) !== start.slice(0, 7) ? "dim " : "") +
                (d === now ? "today" : "")
              }
              onClick={() => setDate(d)}
            >
              {Number(d.slice(-2))}
              {es.length > 0 && (
                <em>
                  {es.length}
                  <span className="wide"> · {es[0].title}</span>
                </em>
              )}
            </button>
          );
        })}
      </div>
      <div className="row apart">
        <h2>{date}</h2>
        <button onClick={() => openEvent(undefined, date)}>
          <Plus />
          {t("Add on this date", "當天新增")}
        </button>
      </div>
      {eventRows(sorted.filter((e) => e.day === date))}
    </section>
  );
  const attendance = page === 4 && (
    <section className="panel">
      {session ? (
        <>
          <label>
            {t("Choose a session", "選擇場次")}
            <select value={session.id} onChange={(e) => select(e.target.value)}>
              {valid.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.day} · {e.time} · {e.title}
                </option>
              ))}
            </select>
          </label>
          <div className="row apart">
            <strong>
              {Object.keys(mark).length} {t("marked", "已點名")} ·{" "}
              {stats(team, [session.id]).pct}
            </strong>
            <button
              onClick={() => setMark(undefined, "in")}
              disabled={active.every((p) => mark[p.id])}
            >
              <Check />
              {t("Mark remaining present", "其餘設為出席")}
            </button>
          </div>
          <p>
            {t(
              "Tap a selected status again to clear it.",
              "再次點選相同狀態可清除。",
            )}{" "}
            {statHint}
          </p>
          {active.length === 0 && noPeople}
          {team.people
            .filter((p) => p.active || mark[p.id])
            .map((p) => (
              <div className="entry roll" key={p.id}>
                <div className="grow">
                  <b>{p.name}</b>
                  <small>{p.active ? p.number : status(false)}</small>
                </div>
                <div className="options">
                  {markKeys.map((m) => (
                    <button
                      key={m}
                      data-mark={m}
                      aria-pressed={mark[p.id] === m}
                      disabled={!p.active}
                      onClick={() => setMark(p.id, m)}
                    >
                      {marks[m]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </>
      ) : (
        noEvents
      )}
    </section>
  );

  const backup = () =>
    saveFile(
      "squadvela-" + space + "-" + now + ".json",
      state ? JSON.stringify(team) : last.current || "",
    );
  const switchText = sample
    ? t("Use my team", "使用我的隊伍")
    : t("View sample", "查看範例");
  const settings = (
    <div className="split">
      <section className="panel">
        <h2>{t("Team identity", "隊伍識別")}</h2>
        <p>{team.team}</p>
        <div className="row">
          <button
            onClick={() => {
              setImage(team.logo);
              setPop("team");
            }}
          >
            <Pencil />
            {t("Edit team", "編輯隊伍")}
          </button>
          <button onClick={changeSpace}>{switchText}</button>
        </div>
        <p>
          {t(
            "The sample and your own team have separate records. Switch anytime.",
            "範例與自己的隊伍分開儲存，可隨時切換。",
          )}
        </p>
        <button onClick={() => setZh(!zh)}>
          <Languages />
          {t("繁體中文", "English")}
        </button>
      </section>
      <section className="panel">
        <h2>
          <Database />
          {t("Back up & restore", "備份與還原")}
        </h2>
        <p>
          {t(
            "Data stays in this browser. Clearing site data or moving the offline file can remove access. Save a JSON backup regularly and keep it private.",
            "資料只存於此瀏覽器。清除網站資料或移動離線檔案可能導致無法存取。請定期下載 JSON 備份並妥善保管。",
          )}
        </p>
        <div className="row">
          <button onClick={backup}>
            <FileDown />
            {t("Back up JSON", "備份 JSON")}
          </button>
          {picker(t("Restore JSON", "還原 JSON"), "restore", ".json")}
        </div>
        {sample && (
          <button className="link" onClick={() => setPop("reset")}>
            {t("Reset sample only", "只重置範例")}
          </button>
        )}
      </section>
      <section className="panel">
        <h2>{t("Local privacy", "本機隱私")}</h2>
        <p>
          {t(
            "Use a trusted device. Records and exports are not encrypted by Lite. Anyone with this browser profile can view them. Enter only data you have permission to use.",
            "請使用可信任的裝置。Lite 不加密資料與匯出檔，此瀏覽器設定檔的使用者都可查看。請只登錄獲准使用的資料。",
          )}
        </p>
        {location.protocol !== "file:" && (
          <a href={download}>{t("Download offline ZIP", "下載離線 ZIP")}</a>
        )}
      </section>
      <section className="panel">
        <h2>{t("Need player sign-ins?", "需要隊員登入？")}</h2>
        <p>
          {t(
            "Pro adds member accounts, RSVPs, dues and more. Self-hosting required.",
            "Pro 新增隊員帳號、活動報名、隊費等功能，需自行架設。",
          )}
        </p>
        {proButton}
      </section>
    </div>
  );
  const compare = (
    <section className="panel">
      <h2>{t("Choose your setup", "選擇使用方式")}</h2>
      <p>
        {t(
          "Lite is free for your own team. Pro is a self-hosted React + Supabase source template for one team, sold as a one-time purchase. Hosting and email costs may apply.",
          "Lite 供自有隊伍免費使用。Pro 是一隊一次購買的 React + Supabase 原始碼模板，需自架，主機與寄信費用另計。",
        )}
      </p>
      <table>
        <thead>
          <tr>
            <th>{t("Feature", "功能")}</th>
            <th>Lite</th>
            <th>Pro</th>
          </tr>
        </thead>
        <tbody>
          {[
            [
              t("Team data", "隊務資料"),
              t("One browser", "單一瀏覽器"),
              "Supabase",
            ],
            [
              t("Roster, calendar, attendance, CSV", "名單、月曆、出勤、CSV"),
              "✓",
              "✓",
            ],
            [
              t("Offline JSON backup", "離線 JSON 備份"),
              "✓",
              t("Operator managed", "自行管理"),
            ],
            [t("Member login & RSVP", "隊員登入與報名"), "—", "✓"],
            [t("Dues and expenses", "隊費與支出"), "—", "✓"],
            [
              t(
                "Announcements, recurring events, lineups",
                "公告、週期活動、排點",
              ),
              "—",
              "✓",
            ],
          ].map((row) => (
            <tr key={row[0]}>
              {row.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {t(
          "Lite backups are for Lite. Use a roster CSV to move names to Pro and add verified emails before importing. No automatic migration.",
          "Lite 備份僅用於 Lite。轉至 Pro 時須調整 CSV 欄位並補上電子郵件，無自動移轉。",
        )}
      </p>
      {proButton}
    </section>
  );
  const nav = (n: number) => {
    const Icon = icons[n];
    return (
      <button
        key={n}
        aria-current={page === n ? "page" : undefined}
        onClick={() => go(n)}
      >
        <Icon />
        {tabs[n]}
      </button>
    );
  };
  const title =
    pop === "person"
      ? person
        ? t("Edit member", "編輯隊員")
        : memberText
      : pop === "event"
        ? event
          ? t("Edit event", "編輯活動")
          : addText
        : pop === "import"
          ? t("Check roster", "檢查名單")
          : pop === "restore"
            ? t("Restore backup?", "還原備份？")
            : pop === "team"
              ? t("Edit team", "編輯隊伍")
              : t("Reset sample?", "重置範例？");
  const warn = error && (
    <p className="error" role="alert">
      {error}
    </p>
  );
  return (
    <>
      {drawer && (
        <button
          className="shade"
          aria-label={t("Close navigation", "關閉導覽")}
          onClick={() => setDrawer(false)}
        />
      )}
      <aside className={drawer ? "shown" : ""}>
        <div className="brand">
          <img src={logo} alt="" />
          SquadVela <span>LITE</span>
        </div>
        <button className="team" onClick={() => go(5)}>
          {team.logo ? (
            <img src={team.logo} alt="" />
          ) : (
            <span className="avatar">{team.team[0]}</span>
          )}
          <span>
            {team.team}
            <small>
              {sample ? t("Sample team", "範例隊伍") : t("My team", "我的隊伍")}
            </small>
          </span>
        </button>
        <small>{t("WORKSPACE", "工作區")}</small>
        <nav>{tabs.map((_, i) => nav(i))}</nav>
        <footer>
          <button onClick={changeSpace}>
            <HardDrive />
            {switchText}
          </button>
          {proButton}
        </footer>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label={t("Menu", "選單")}
            onClick={() => setDrawer(true)}
          >
            <Menu />
          </button>
          <span className="clip">{team.team}</span>
          <ChevronRight />
          <b>{tabs[page]}</b>
          <span className="grow" />
          <button className="plain" onClick={() => setZh(!zh)}>
            <Languages />
            {t("繁中", "English")}
          </button>
          <button
            className="avatar"
            aria-label={t("Team settings", "隊伍設定")}
            onClick={() => go(5)}
          >
            {team.logo ? <img src={team.logo} alt="" /> : team.team[0]}
          </button>
        </header>
        <article>
          {sample && (
            <div className="hint">
              <span>
                {t(
                  "Sample workspace · Fictional data",
                  "範例工作區 · 虛構資料",
                )}
              </span>
              <button className="plain" onClick={changeSpace}>
                {switchText}
                <ArrowRight />
              </button>
            </div>
          )}
          {!state && (
            <div className="error" role="alert">
              {t(
                "This workspace is unreadable. Save the original file and restore a backup in Settings.",
                "無法讀取資料。請先儲存原檔，再到設定還原備份。",
              )}{" "}
              <button onClick={backup}>{t("Save original", "儲存原檔")}</button>
            </div>
          )}
          <div className="row apart heading">
            <div>
              <h1>
                {page === 0 ? t("Team overview", "隊伍總覽") : tabs[page]}
              </h1>
              <small>{fmt(now, { dateStyle: "full" })}</small>
            </div>
            {[0, 2].includes(page) ? (
              addButton
            ) : page === 1 ? (
              <button className="primary" onClick={() => openMember()}>
                <Plus />
                {memberText}
              </button>
            ) : page === 4 ? (
              <button onClick={attendanceCSV}>
                <Download />
                {t("Export attendance", "匯出出席")}
              </button>
            ) : null}
          </div>
          {!pop && warn}
          {page === 0 ? (
            overview
          ) : page === 1 ? (
            people
          ) : page === 2 ? (
            <section className="panel">
              <h2>{t("Upcoming", "即將開始")}</h2>
              {eventRows(sorted.filter((e) => e.day >= now))}
              <h2>{t("Past events", "歷史活動")}</h2>
              {eventRows(sorted.filter((e) => e.day < now).reverse())}
            </section>
          ) : page === 3 ? (
            calendar
          ) : page === 4 ? (
            attendance
          ) : page === 5 ? (
            settings
          ) : (
            compare
          )}
          <div className="foot">
            <ShieldCheck />
            {t(
              "Browser storage only · Back up regularly",
              "只存於本機瀏覽器 · 請定期備份",
            )}
            <button className="link" onClick={() => go(6)}>
              Lite / Pro
            </button>
          </div>
        </article>
      </main>
      <nav className="bottom">{[0, 1, 3, 4, 5].map(nav)}</nav>
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      <dialog ref={dialog} onCancel={close} aria-labelledby="dialogTitle">
        {pop && (
          <form key={pop} onSubmit={form}>
            <div className="row apart">
              <h2 id="dialogTitle">{title}</h2>
              <button
                type="button"
                onClick={close}
                aria-label={t("Close", "關閉")}
              >
                <X />
              </button>
            </div>
            {pop === "person" ? (
              <>
                <label>
                  {memberHeaders[0]}
                  <input
                    name="name"
                    maxLength={60}
                    required
                    defaultValue={person?.name}
                  />
                </label>
                <label>
                  {memberHeaders[1]}
                  <input
                    name="number"
                    maxLength={12}
                    defaultValue={person?.number}
                  />
                </label>
                <label>
                  {memberHeaders[2]}
                  <select
                    name="status"
                    defaultValue={
                      person?.active === false ? "archived" : "active"
                    }
                  >
                    <option value="active">{status(true)}</option>
                    <option value="archived">{status(false)}</option>
                  </select>
                </label>
                <p>
                  {t(
                    "Archive a member to keep their attendance history.",
                    "封存隊員可保留原有出席紀錄。",
                  )}
                </p>
              </>
            ) : pop === "event" ? (
              <>
                <label>
                  {t("Event name", "活動名稱")}
                  <input
                    name="title"
                    maxLength={80}
                    required
                    defaultValue={event?.title}
                  />
                </label>
                <label>
                  {t("Date", "日期")}
                  <input
                    name="day"
                    type="date"
                    min="1000-01-01"
                    max="9999-12-31"
                    required
                    defaultValue={event?.day || date}
                  />
                </label>
                <label>
                  {t("Start time", "開始時間")}
                  <input
                    name="time"
                    type="time"
                    required
                    defaultValue={event?.time || "18:00"}
                  />
                </label>
                <label>
                  {t("Location", "地點")}
                  <input
                    name="place"
                    maxLength={80}
                    defaultValue={event?.place}
                  />
                </label>
                {event && (
                  <label className="row">
                    <input
                      name="cancel"
                      type="checkbox"
                      defaultChecked={event.canceled}
                    />
                    {t("Cancel this session", "取消此場活動")}
                  </label>
                )}
              </>
            ) : pop === "team" ? (
              <>
                <label>
                  {t("Team name", "隊伍名稱")}
                  <input
                    name="team"
                    maxLength={60}
                    required
                    defaultValue={team.team}
                  />
                </label>
                <div className="row">
                  {image && <img width="52" src={image} alt="Logo" />}
                  {picker(
                    t("Choose logo", "選擇隊徽"),
                    "logo",
                    "image/png,image/jpeg,image/webp",
                  )}
                  {image && (
                    <button type="button" onClick={() => setImage("")}>
                      {t("Remove", "移除")}
                    </button>
                  )}
                </div>
                <small>PNG / JPEG / WebP · 200 KB</small>
              </>
            ) : pop === "import" ? (
              <>
                <p>
                  {rows.length}{" "}
                  {t(
                    "rows. Correct all errors in your CSV before importing.",
                    "筆。在 CSV 中修正所有錯誤後重新匯入。",
                  )}
                </p>
                <div className="preview">
                  <table>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i}>
                          <td>{r.name}</td>
                          <td>{r.number}</td>
                          <td>
                            {r.error === "duplicate"
                              ? t("Duplicate", "重複")
                              : r.error
                                ? t("Invalid", "無效")
                                : status(r.active)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : pop === "restore" ? (
              <>
                <p>
                  {pending?.team} · {pending?.people.length} {tabs[1]} ·{" "}
                  {pending?.events.length} {tabs[2]}
                </p>
                <p>
                  {t(
                    "Replace all records in this workspace? Save your current data first.",
                    "將取代此工作區全部資料。建議先下載原資料。",
                  )}{" "}
                  <b>{team.team}</b>
                </p>
                <button type="button" onClick={backup}>
                  {t("Back up first", "先備份")}
                </button>
              </>
            ) : (
              <p>
                {t(
                  "Replace the sample only? Your own team will stay intact.",
                  "只重設範例，不影響自有隊伍。",
                )}
              </p>
            )}
            {warn}
            <div className="row end">
              <button type="button" onClick={close}>
                {t("Cancel", "取消")}
              </button>
              <button
                className="primary"
                type="submit"
                disabled={pop === "import" && rows.some((r) => r.error)}
              >
                {pop === "restore"
                  ? t("Replace records", "取代資料")
                  : pop === "import"
                    ? t("Import", "匯入")
                    : pop === "reset"
                      ? t("Reset", "重置")
                      : t("Save", "儲存")}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  (location.protocol === "https:" || location.hostname === "localhost") &&
  "serviceWorker" in navigator &&
  import.meta.env.PROD
)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
