export interface CleanedScrape {
  title: string;
  markdown: string;
}

const END_MARKERS: RegExp[] = [
  /\n\s*#{0,6}\s*Tags\s*\n/i,
  /\n\s*#{0,6}\s*Was this writing helpful\?/i,
  /\n\s*#{0,6}\s*Trust with\b/i,
  /\n\s*#{0,6}\s*Investment Disclaimer/i,
  /\n\s*#{0,6}\s*Sponsored and Advertisements/i,
  /\n\s*#{0,6}\s*Related News/i,
  /Story Ends Here/i,
  /Previous Article\s*:/i,
  /\n\s*©\s*Copyright\b/i,
];

const NOISE_LINE = /^\s*(?:\*\s*)?(?:!?\[!?Image\b|!Image\b)/i;
const EMPTY_LINK_LINE = /^\s*\*?\s*\[[^\]]*\]\(\s*(?:blob:|javascript:[^)]*|)\s*\)\s*$/i;
const BOILERPLATE_HEADING = /^\s*#{2,6}\s*(Share Article|Was this writing helpful|Story Ends Here|Related News|Trust with|Investment Disclaimer)\b/i;

function isArticleHeading(line: string): boolean {
  return /^#{1,3}\s+.{15,}/.test(line) &&
    !/share article|explore relevant|select currency|select a country|related news|view all/i.test(line);
}

export function cleanJinaMarkdown(raw: string): CleanedScrape {
  const text = (raw || "")
    .replace(/\r\n/g, "\n")
    .replace(/\[View in Telegram\]\(.*?\)/gi, "")
    .replace(/\[View Context\]\(.*?\)/gi, "")
    .replace(/\[Join Channel\]\(.*?\)/gi, "")
    .replace(/If you have Telegram, you can view and join.*?right away\./gi, "")
    .replace(/!\[.*?\]\(https:\/\/cdn4\.cdn-telegram\.org\/img\/.*?\)/gi, "");
  const lines = text.split("\n");

  const headerTitle = text.match(/^\s*(?:Title|tle):\s*(.+)$/im)?.[1]?.trim();
  const headingTitle = lines
    .map((l) => l.match(/^#{1,3}\s+(.{12,})/)?.[1]?.trim())
    .find((t) => !!t && !/share article|explore relevant|select currency|select a country|related news/i.test(t));
  const title = (headerTitle || headingTitle || "Untitled Article")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  let start = lines.findIndex((l) => /^\s*(?:#{1,6}\s+)?Story Highlights\b/i.test(l));
  if (start < 0) start = lines.findIndex(isArticleHeading);
  if (start < 0) start = lines.findIndex((l) => l.replace(/[*_#\[\]()]/g, "").trim().length > 120);
  if (start < 0) start = 0;

  let body = lines.slice(start).join("\n");
  let cut = body.length;
  for (const marker of END_MARKERS) {
    const m = body.match(marker);
    if (m && m.index !== undefined && m.index < cut) cut = m.index;
  }
  body = body.slice(0, cut);

  body = body
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\((blob:[^)]*|javascript:[^)]*|)\)/gi, "$1")
    .replace(/!Image\s+\d+:[^\n]*/gi, "")
    .replace(/^(Title|URL Source|Published Time|Markdown Content):.*$/gim, "")
    .replace(/\s+\*\s+(?=[A-Z0-9])/g, "\n* ")
    .split("\n")
    .filter((l) => !NOISE_LINE.test(l) && !EMPTY_LINK_LINE.test(l) && !BOILERPLATE_HEADING.test(l))
    .join("\n")
    .replace(/\[([^\]]+)\]\(https?:\/\/[^\)]+\)/gi, "$1")
    .replace(/https?:\/\/[^\s\)]+/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const firstHeading = body.match(/^#{1,3}\s+(.+)(?:\n|$)/);
  if (firstHeading && firstHeading[1].trim().toLowerCase() === title.toLowerCase()) {
    body = body.slice(firstHeading[0].length).trim();
  }

  return { title, markdown: body };
}
