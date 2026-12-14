import Image from "next/image";

import { loadCalendar } from "@/lib/calendar/load";
import { byMonth, nextNight, pacificNow, upcomingNights } from "@/lib/calendar/nights";
import { EVENTBRITE } from "@/lib/site";

import { Calendar, NextNight } from "./calendar";
import { Footer } from "./footer";
import { HeroVideo } from "./hero-video";
import { SignupSection } from "./signup-form";
import { structuredData } from "./structured-data";

// Re-read the calendar Sheet at most every 15 minutes (CALENDAR_REFRESH_SECONDS; this value
// must be a plain number for Next.js).
export const revalidate = 900;

const DIRECTIONS =
  "https://www.google.com/maps/search/?api=1&query=The+Press+Club%2C+1119+21st+St%2C+Sacramento%2C+CA+95811";
const PASO_UNIDO =
  "https://www.pasounido.com/classes?utm_source=social67&utm_medium=referral&utm_content=home";

export default async function Home() {
  const rows = await loadCalendar();
  const now = new Date();
  const nights = rows && upcomingNights(rows, now);
  const coming = rows && nextNight(rows, now);
  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" keeps the data from ever closing the script tag early.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(nights)).replace(/</g, "\\u003c"),
        }}
      />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="hero">
        <HeroVideo>
          <div className="hero-content">
            <h1>
              <Image src="/Social67_white.png" alt="Social 67" width={1000} height={568} priority />
            </h1>
            <p className="tagline">Salsa &amp; bachata every Wednesday in Sacramento</p>
            {coming && <NextNight {...coming} today={pacificNow(now).day} />}
            <p className="hero-facts">
              Lesson 7:30&nbsp;PM · Social 8:30–11:30&nbsp;PM · $12, lesson included
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={EVENTBRITE}>
                RSVP on Eventbrite
              </a>
              <a className="btn" href="#night">
                Plan your night
              </a>
            </div>
          </div>
        </HeroVideo>
      </header>

      <main id="main">
        <section id="night" className="section" aria-labelledby="night-title">
          <h2 id="night-title">The night</h2>
          <dl className="facts">
            <div>
              <dt>When</dt>
              <dd>Every Wednesday</dd>
            </div>
            <div>
              <dt>Lesson</dt>
              <dd>7:30&nbsp;PM</dd>
            </div>
            <div>
              <dt>Social</dt>
              <dd>8:30–11:30&nbsp;PM</dd>
            </div>
            <div>
              <dt>Entry</dt>
              <dd>$12, lesson included</dd>
            </div>
            <div className="facts-wide">
              <dt>Where</dt>
              <dd>
                The Press Club in Midtown
                <br />
                1119 21st St, Sacramento, CA 95811
              </dd>
            </div>
          </dl>
          <p>Come for the lesson, stay for the social.</p>
          <p className="actions">
            <a className="btn btn-primary" href={DIRECTIONS}>
              Get directions
            </a>
            <a className="btn" href={EVENTBRITE}>
              RSVP on Eventbrite
            </a>
          </p>
        </section>

        {nights && <Calendar months={byMonth(nights)} />}

        <SignupSection />

        <section className="section section-highlight" aria-labelledby="paso-title">
          <h2 id="paso-title">Taking a Paso Unido course?</h2>
          <p>
            Then Social 67 is free for you, every Wednesday from your first lesson to your last,
            7:30&nbsp;PM lesson included. Just give your name at the door.
          </p>
          <p>
            New to dancing? <a href={PASO_UNIDO}>Start with a Paso Unido course</a>.
          </p>
        </section>

        <section className="section" aria-labelledby="about-title">
          <h2 id="about-title">About Social 67</h2>
          <p>
            Social 67 was started by a group of veterans at VFW Post 67 with one goal: bring people
            together through Latin music, dance and community. What began as a simple idea became
            Sacramento&apos;s midweek home for salsa and bachata, where good music and good energy
            fill every Wednesday night.
          </p>
        </section>

        {/* Google Ad Grants asks a nonprofit's site to say how fees support its programs
            (decision 0008). Linked as /#fees. */}
        <section id="fees" className="section" aria-labelledby="fees-title">
          <h2 id="fees-title">Where your $12 goes</h2>
          <p>
            Social 67 is a program of Dance On The Edge, a <span className="nowrap">501(c)(3)</span>{" "}
            nonprofit. Your $12 covers the night: the venue, the music and the lesson.
            Whatever&apos;s left goes to Dance On The Edge&apos;s work growing Sacramento&apos;s
            Latin dance community. Think of it as a donation you can dance to.
          </p>
        </section>

        <section className="section" aria-labelledby="follow-title">
          <h2 id="follow-title">Follow along</h2>
          <ul className="links">
            <li>
              <a href="https://www.instagram.com/socialsix7">Instagram</a>
            </li>
            <li>
              <a href="https://www.facebook.com/socialsix7">Facebook</a>
            </li>
            <li>
              <a href="https://www.tiktok.com/@social67_">TikTok</a>
            </li>
            <li>
              <a href="https://www.youtube.com/@social67">YouTube</a>
            </li>
            <li>
              <a href={EVENTBRITE}>Eventbrite</a>
            </li>
          </ul>
          <p>
            Questions? Email <a href="mailto:info@social67.com">info@social67.com</a>.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}
