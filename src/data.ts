import Papa from "papaparse";
export type Person = {
  id: string;
  name: string;
  number: string;
  active: boolean;
};
export type Session = {
  id: string;
  title: string;
  day: string;
  time: string;
  place: string;
  canceled: boolean;
};
export type Mark = "in" | "out" | "leave";
export type Team = {
  format: "squadvela-lite/1";
  team: string;
  logo: string;
  people: Person[];
  events: Session[];
  marks: Record<string, Record<string, Mark>>;
};
export const uid = () => crypto.randomUUID();
export const pad = (v: number) => String(v).padStart(2, "0");
export const day = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const local = (d: string) => new Date(d + "T12:00:00");
export function shift(d: string, n: number) {
  const x = local(d);
  x.setDate(x.getDate() + n);
  return day(x);
}
export const blank = (team: string): Team => ({
  format: "squadvela-lite/1",
  team,
  logo: "",
  people: [],
  events: [],
  marks: {},
});
export function example() {
  const t = blank("Harbor Athletics");
  const now = day();
  t.people = [
    "Riley Chen",
    "Alex Lin",
    "Avery Wang",
    "Casey Liu",
    "Sky Rivera",
    "Cameron Lee",
    "Jordan Xu",
    "Blair Kim",
    "Noah Park",
    "Sam Patel",
    "Charlie Wu",
    "Ellis Tan",
    "Jamie Kao",
    "Robin Brooks",
    "Kai Huang",
    "Dana Moore",
  ].map((name, i) => ({ name, id: uid(), number: pad(i + 1), active: true }));
  const topics = [
    "Squad training",
    "Conditioning",
    "Match practice",
    "Open session",
  ];
  for (let i = -14; i < 7; i++) {
    const date = shift(now, i * 4 + 1);
    const id = uid(),
      k = (i + 16) % 4;
    t.events.push({
      id,
      title: topics[k],
      day: date,
      time: k === 1 ? "17:30" : "19:00",
      place: ["Sports Hall A", "Riverside Park", "Main Arena", "Sports Hall B"][
        k
      ],
      canceled: false,
    });
    if (i < 0) {
      const scores: Record<string, Mark> = {};
      t.people.forEach((p, j) => {
        const m = (j * 7 + i * i) % 17;
        scores[p.id] =
          m === 0 ? "leave" : m < 2 + Math.abs(i % 5) ? "out" : "in";
      });
      t.marks[id] = scores;
    }
  }
  return t;
}
function check(ok: unknown) {
  if (!ok) throw Error("Invalid data");
}
export function validate(x: Team) {
  const string = (s: string, n = 80, required = false) =>
    typeof s === "string" &&
    s.length <= n &&
    (!required || s.trim().length > 0) &&
    !/[\x00-\x1f\x7f]/.test(s);
  const object = (o: object) =>
    !!o && Object.getPrototypeOf(o) === Object.prototype;
  const fields = (o: object, keys: string) =>
    object(o) && Object.keys(o).sort().join(",") === keys;
  const id = (s: string) =>
    typeof s === "string" &&
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);
  check(
    fields(x, "events,format,logo,marks,people,team") &&
      x.format === "squadvela-lite/1" &&
      string(x.team, 60, true) &&
      Array.isArray(x.events) &&
      Array.isArray(x.people) &&
      object(x.marks),
  );
  check(
    x.logo === "" ||
      (string(x.logo, 290000) &&
        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
          x.logo,
        )),
  );
  const players = new Set<string>(),
    events = new Set<string>(),
    names = new Set<string>(),
    numbers = new Set<string>();
  for (const p of x.people) {
    check(
      fields(p, "active,id,name,number") &&
        id(p.id) &&
        !players.has(p.id) &&
        string(p.name, 60, true) &&
        string(p.number, 12) &&
        typeof p.active === "boolean",
    );
    const name = norm(p.name),
      num = norm(p.number);
    check(!names.has(name) && (!num || !numbers.has(num)));
    players.add(p.id);
    names.add(name);
    if (num) numbers.add(num);
  }
  for (const e of x.events) {
    check(
      fields(e, "canceled,day,id,place,time,title") &&
        id(e.id) &&
        !events.has(e.id) &&
        string(e.title, 80, true) &&
        string(e.place) &&
        typeof e.canceled === "boolean" &&
        string(e.day, 10) &&
        /^[1-9]\d{3}-\d\d-\d\d$/.test(e.day) &&
        day(local(e.day)) === e.day &&
        string(e.time, 5) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(e.time),
    );
    events.add(e.id);
  }
  for (const [key, row] of Object.entries(x.marks)) {
    check(events.has(key) && object(row));
    for (const [pid, m] of Object.entries(row))
      check(players.has(pid) && ["in", "out", "leave"].includes(m));
  }
  return x;
}
export const norm = (s: string) => s.trim().normalize("NFKC").toLowerCase();
export const rate = (yes: number, total: number) =>
  total ? Math.round((100 * yes) / total) + "%" : "—";
export function stats(
  t: Team,
  ids = t.events.filter((e) => !e.canceled).map((e) => e.id),
  pid?: string,
) {
  let yes = 0,
    no = 0,
    leave = 0;
  for (const id of ids) {
    const row = t.marks[id] || {};
    for (const v of pid ? [row[pid]] : Object.values(row)) {
      if (v === "in") yes++;
      if (v === "out") no++;
      if (v === "leave") leave++;
    }
  }
  return { yes, no, leave, pct: rate(yes, yes + no) };
}
export function parseList(raw: string, t: Team) {
  const parsed = Papa.parse<string[]>(raw.replace(/^\uFEFF/, ""), {
    skipEmptyLines: "greedy",
    delimiter: ",",
  });
  const header = parsed.data.shift()?.map(norm);
  check(
    !parsed.errors.length &&
      header &&
      ["name", "姓名"].includes(header[0]) &&
      header.length <= 3 &&
      (header.length === 1 || ["number", "背號"].includes(header[1])) &&
      (header.length !== 3 || ["status", "狀態"].includes(header[2])) &&
      parsed.data.length > 0 &&
      parsed.data.length <= 1000,
  );
  const names = new Set(t.people.map((p) => norm(p.name))),
    numbers = new Set(
      t.people.filter((p) => p.number).map((p) => norm(p.number)),
    );
  return parsed.data.map((row) => {
    const [name, number = "", status = "active"] = row.map((v) => v.trim());
    const bad =
      row.length !== header!.length ||
      !name ||
      name.length > 60 ||
      number.length > 12 ||
      row.some((v) => /[\x00-\x1f\x7f]/.test(v)) ||
      !["active", "archived", "在隊", "封存"].includes(norm(status));
    const duplicate =
      names.has(norm(name)) || (!!number && numbers.has(norm(number)));
    names.add(norm(name));
    if (number) numbers.add(norm(number));
    return {
      name,
      number,
      active: !["archived", "封存"].includes(norm(status)),
      error: bad ? "invalid" : duplicate ? "duplicate" : "",
    };
  });
}
export function csv(rows: string[][]) {
  return (
    "\uFEFF" +
    Papa.unparse(
      rows.map((row) =>
        row.map((s) => (/^\s*[=+\-@＝＋－＠]/u.test(s) ? "'" + s : s)),
      ),
      { quotes: true, escapeFormulae: true },
    )
  );
}
