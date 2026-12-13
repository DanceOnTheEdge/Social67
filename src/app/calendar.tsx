import {
  type CalendarMonth,
  type Night,
  djLabel,
  formatLong,
  formatShort,
} from "@/lib/calendar/nights";

/** The hero's "next social" line. Only shown when the calendar Sheet could be read. */
export function NextNight({
  next,
  off,
  today,
}: {
  next: Night | undefined;
  off: Night[];
  today: string;
}) {
  const firstOff = off[0];
  return (
    <p className="hero-next" data-testid="next-night">
      {firstOff && (
        <>
          No social on {formatLong(firstOff.date)}
          {firstOff.note ? ` (${firstOff.note})` : ""}.{" "}
        </>
      )}
      {next && (
        <>
          <strong>{next.date === today ? "Tonight" : "Next social"}:</strong>{" "}
          {formatLong(next.date)}
          {next.theme ? ` · ${next.theme}` : ""}
          {next.dj ? ` · ${djLabel(next.dj)}` : ""}
        </>
      )}
    </p>
  );
}

function NightItem({ night }: { night: Night }) {
  const details = night.off
    ? ["No social", night.note]
    : [night.theme ?? "Salsa & bachata night", night.dj && djLabel(night.dj), night.note];
  return (
    <li className={night.off ? "night night-off" : "night"}>
      <time className="night-date" dateTime={night.date}>
        {formatShort(night.date)}
      </time>
      <span className="night-details">
        {details.filter(Boolean).map((text, i) => (
          <span key={i} className={i === 0 ? "night-title" : undefined}>
            {text}
          </span>
        ))}
      </span>
    </li>
  );
}

/** "Coming up": this month (from today) and next month, from the owner's Sheet. */
export function Calendar({ months }: { months: CalendarMonth[] }) {
  return (
    <section id="calendar" className="section" aria-labelledby="calendar-title">
      <h2 id="calendar-title">Coming up</h2>
      {months.map((month) => (
        <div key={month.key} className="month">
          <h3>{month.label}</h3>
          <ul className="nights">
            {month.nights.map((night) => (
              <NightItem key={night.date} night={night} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
