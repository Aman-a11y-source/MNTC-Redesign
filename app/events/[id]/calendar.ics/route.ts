import { eventsList, getEvent } from "../../eventsData";

export const dynamic = "force-static";

export function generateStaticParams() {
  return eventsList.filter((e) => !e.dateLabel).map((e) => ({ id: e.id }));
}

const ymd = (iso: string) => iso.replaceAll("-", "");
const nextDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
// RFC 5545 text escaping + line folding at 75 octets (UTF-8), continuation lines start with a space
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const utf8 = new TextEncoder();
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = utf8.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines lose one octet to the leading space
    if (bytes + n > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = getEvent((await params).id);
  if (!event || event.dateLabel) return new Response("Not found", { status: 404 });

  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MNTC NIT Durgapur//Events//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}@mntc-nitd`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(event.date)}`,
    `DTEND;VALUE=DATE:${ymd(nextDay(event.endDate ?? event.date))}`,
    `SUMMARY:${esc(`${event.title} – MNTC`)}`,
    `DESCRIPTION:${esc(event.description + (event.registerUrl ? `\n\nRegister: ${event.registerUrl}` : ""))}`,
    `LOCATION:${esc(event.venue ?? "NIT Durgapur")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(fold);

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.id}.ics"`,
    },
  });
}
