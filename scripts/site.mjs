import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  existsSync,
  copyFileSync as copy,
} from "node:fs";
import { createHash } from "node:crypto";
import { download, pro, repo, cta } from "../src/links.ts";
const str = (p) => read(p, "utf8");
const logo =
  "data:image/svg+xml;base64," + read("site/mark.svg").toString("base64");
const root = new URL(
  process.env.SITE_URL || process.env.URL || "http://localhost:4173",
).origin;
const notices = ["react", "react-dom", "scheduler", "lucide-react", "papaparse"]
  .map((k) => {
    const dir = "node_modules/" + k;
    return (
      k +
      " " +
      JSON.parse(str(dir + "/package.json")).version +
      "\n\n" +
      str(dir + "/LICENSE")
    );
  })
  .join("\n\n----------\n\n");
mkdirSync("dist/app", { recursive: true });
write("dist/THIRD-PARTY.txt", notices);
let html = str("build/index.html")
  .replace(
    /<script [^>]*src="\.\/(assets\/[^"]+)"><\/script>/,
    (_, p) =>
      '<script type="module">' +
      str("build/" + p).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet" [^>]*href="\.\/(assets\/[^"]+)">/,
    (_, p) => "<style>" + str("build/" + p) + "</style>",
  )
  .replace("</head>", '<link rel="icon" href="' + logo + '"></head>')
  .replace(
    "</body>",
    () =>
      '<template id="third-party">' +
      notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
      "</template></body>",
  );
if (html.includes("./assets/") || html.length < 100000)
  throw Error("Standalone build failed");
write("dist/app/index.html", html);
const hash = createHash("sha256").update(html).digest("hex").slice(0, 14);
write("dist/app/sw.js", str("site/sw.js").replace("VERSION", hash));
const files = [
  "cover",
  "dashboard",
  "mobile",
  "calendar",
  "attendance",
  "members",
];
for (const name of files)
  if (existsSync("docs/" + name + ".png"))
    copy("docs/" + name + ".png", "dist/" + name + ".png");
for (const f of ["LICENSE", "PRIVACY.md"])
  if (existsSync(f)) copy(f, "dist/" + f + ".txt");
if (existsSync("site/index.html"))
  write(
    "dist/index.html",
    str("site/index.html")
      .replaceAll("%URL%", root)
      .replaceAll("%DOWNLOAD%", download)
      .replaceAll("%PRO%", pro.replaceAll("&", "&amp;"))
      .replaceAll("%LABEL%", cta)
      .replaceAll("%REPO%", repo)
      .replaceAll("%LOGO%", logo),
  );
write(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + root + "/sitemap.xml\n",
);
write(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    root +
    "/</loc></url><url><loc>" +
    root +
    "/app/</loc></url></urlset>",
);
