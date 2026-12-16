import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import { useInView } from "../hooks/useInView";
import { btnPrimary, btnSecondary } from "../utils/ui";

const roles = [
  "Software Engineer Intern",
  "Frontend Developer",
  "Data Analyst",
  "Backend Developer",
  "Product Manager",
  "Business Analyst",
  "DevOps Engineer",
  "UX Designer",
  "Marketing Associate",
  "Operations Intern",
];

const steps = [
  {
    title: "Add your experience",
    text: "Enter your education, projects, skills, and past roles once.",
  },
  {
    title: "Paste the job description",
    text: "Resume Coach reads what the role is actually asking for.",
  },
  {
    title: "Get your resume and scores",
    text: "Download a tailored PDF, with a match score and a list of gaps.",
  },
];

const MatchRing = ({ score, go }: { score: number; go: boolean }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
      <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" className="stroke-line" />
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        className="stroke-accent"
        style={{
          strokeDasharray: circumference,
          strokeDashoffset: go ? circumference * (1 - score / 100) : circumference,
          transition: "stroke-dashoffset 1.6s cubic-bezier(0.2, 0.7, 0.2, 1)",
        }}
      />
    </svg>
  );
};

const AnimatedBar = ({ label, value }: { label: string; value: number }) => {
  const { ref, inView } = useInView<HTMLDivElement>(0.5);
  return (
    <div ref={ref}>
      <div className="mb-1 flex justify-between text-xs font-medium">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-surface">
        <div
          className="h-2 rounded-full bg-accent"
          style={{
            width: inView ? `${value}%` : "0%",
            transition: "width 1.2s cubic-bezier(0.2, 0.7, 0.2, 1)",
          }}
        />
      </div>
    </div>
  );
};

const Typewriter = ({ text, start }: { text: string; start: boolean }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start || count >= text.length) return;
    const timer = setTimeout(() => setCount(count + 1), 28);
    return () => clearTimeout(timer);
  }, [start, count, text]);

  return (
    <>
      {text.slice(0, count)}
      <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-accent align-middle" />
    </>
  );
};

const Hero = () => {
  const [go, setGo] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setGo(true), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="drift absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-300/40 blur-3xl" />
      <div className="drift-slow absolute -right-16 top-40 h-80 w-80 rounded-full bg-violet-300/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 py-20 md:py-28 lg:grid-cols-2">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            Your resume, rewritten for every job.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Paste a job description and your experience. Get a tailored resume, a match score,
            and a list of skills to close the gap.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/signup" className={`${btnPrimary} px-6 py-3 text-base`}>
              Build my resume
            </Link>
            <a href="#how" className={`${btnSecondary} px-6 py-3 text-base`}>
              See how it works
            </a>
          </div>
          <p className="mt-4 text-sm text-muted">Free to use. No card needed.</p>
        </div>

        <div className="relative mx-auto w-full max-w-md px-4 pb-8">
          <div className="float rounded-3xl border border-line bg-white p-6 shadow-xl shadow-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted">Tailored for</p>
                <p className="text-lg font-bold">Full Stack Developer</p>
              </div>
              <div className="relative">
                <MatchRing score={92} go={go} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold">
                    <CountUp to={92} start={go} />%
                  </span>
                  <span className="text-[10px] text-muted">match</span>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="h-2.5 w-3/4 rounded bg-surface" />
              <div className="h-2.5 w-full rounded bg-surface" />
              <div className="h-2.5 w-5/6 rounded bg-surface" />
              <div className="h-2.5 w-2/3 rounded bg-surface" />
            </div>

            <div className="mt-5 flex min-h-8 flex-wrap gap-2">
              {go &&
                ["React", "Node.js", "MongoDB", "REST API"].map((skill, i) => (
                  <span
                    key={skill}
                    className="pop rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent"
                    style={{ animationDelay: `${600 + i * 180}ms` }}
                  >
                    {skill}
                  </span>
                ))}
            </div>
          </div>

          <div className="float-slow absolute -left-2 top-1/2 hidden rounded-2xl border border-line bg-white px-4 py-3 shadow-lg sm:block">
            <p className="text-xs text-muted">Gap found</p>
            <p className="text-sm font-semibold">Add Docker experience</p>
          </div>
          <div className="float absolute -right-2 bottom-0 hidden rounded-2xl border border-line bg-white px-4 py-3 shadow-lg sm:block">
            <p className="text-xs text-muted">Bullet point</p>
            <p className="text-sm font-semibold text-green-700">Rewritten</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const RoleStrip = () => (
  <section className="border-y border-line bg-surface py-6">
    <p className="mb-4 text-center text-sm font-medium text-muted">
      Works for any role you are applying to
    </p>
    <div className="overflow-hidden">
      <div className="marquee flex w-max gap-3">
        {[...roles, ...roles].map((role, i) => (
          <span
            key={i}
            className="whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-sm font-medium"
          >
            {role}
          </span>
        ))}
      </div>
    </div>
  </section>
);

const HowItWorks = () => {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-4xl">
          From job post to tailored resume in three steps
        </h2>
      </Reveal>

      <div ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-3">
        <div
          className="absolute left-[17%] right-[17%] top-7 hidden h-0.5 origin-left bg-accent/30 md:block"
          style={{
            transform: inView ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 1.2s ease 0.3s",
          }}
        />
        {steps.map((step, i) => (
          <Reveal key={step.title} delay={i * 160}>
            <div className="text-center">
              <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-white">
                {i + 1}
              </div>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{step.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

const cardBase =
  "h-full rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg hover:shadow-indigo-100";

const Tools = () => (
  <section id="tools" className="bg-surface py-24">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-4xl">
          Five tools, one place
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted">
          Everything you need to get a resume ready for one specific job.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        <Reveal className="md:col-span-2">
          <div className={cardBase}>
            <h3 className="text-lg font-bold">Resume written for the job</h3>
            <p className="mt-2 max-w-md text-sm text-muted">
              Your experience is reworded around the skills and keywords the job description
              asks for. Nothing is invented, only emphasized.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {["Summary tailored to the role", "Bullets rewritten with impact", "Skills reordered by relevance"].map(
                (item) => (
                  <div key={item} className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
                    {item}
                  </div>
                )
              )}
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className={cardBase}>
            <h3 className="text-lg font-bold">Job match score</h3>
            <p className="mt-2 text-sm text-muted">
              See how closely your resume fits the role, with matched and missing keywords.
            </p>
            <div className="mt-6">
              <AnimatedBar label="Match" value={92} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0}>
          <div className={cardBase}>
            <h3 className="text-lg font-bold">Gap analysis</h3>
            <p className="mt-2 text-sm text-muted">
              Find the skills the job wants that your resume doesn't show yet.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Docker", "Jest", "CI/CD"].map((gap) => (
                <span key={gap} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  {gap}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className={cardBase}>
            <h3 className="text-lg font-bold">Resume analysis</h3>
            <p className="mt-2 text-sm text-muted">Honest scores for clarity, impact, and formatting.</p>
            <div className="mt-6 space-y-3">
              <AnimatedBar label="Clarity" value={85} />
              <AnimatedBar label="Impact" value={60} />
              <AnimatedBar label="Formatting" value={80} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={240}>
          <div className={cardBase}>
            <h3 className="text-lg font-bold">Bullet point rewriter</h3>
            <p className="mt-2 text-sm text-muted">
              Turn a weak line into three stronger versions, tailored to the job if you want.
            </p>
            <p className="mt-6 rounded-xl bg-surface px-4 py-3 text-sm text-muted line-through">
              Worked on backend APIs
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

const Demo = () => {
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  return (
    <section id="demo" className="mx-auto max-w-5xl px-5 py-24">
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-4xl">
          One weak line, rewritten
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted">
          An example from the bullet point rewriter. The [X] marks where you add your own number.
        </p>
      </Reveal>

      <div ref={ref} className="mt-12 grid items-stretch gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-6">
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">Before</span>
          <p className="mt-5 text-lg">Worked on backend APIs</p>
        </div>
        <div className="rounded-2xl border border-accent/30 bg-accent-soft p-6">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-accent">After</span>
          <p className="mt-5 min-h-20 text-lg font-medium">
            <Typewriter
              start={inView}
              text="Built and shipped REST APIs in Node.js and Express that serve [X] requests a day, cutting response time by [X]%."
            />
          </p>
        </div>
      </div>
    </section>
  );
};

const FinalCta = () => (
  <section className="px-5 pb-24">
    <Reveal>
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-8 py-20 text-center text-white">
        <div className="drift absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="drift-slow absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-white/10" />
        <h2 className="relative text-3xl font-extrabold tracking-tight md:text-5xl">
          Apply with a resume built for the job.
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-white/80">
          Create your account and tailor your first resume in a few minutes.
        </p>
        <Link
          to="/signup"
          className="relative mt-8 inline-flex rounded-lg bg-white px-7 py-3 text-base font-semibold text-accent transition-transform hover:scale-105"
        >
          Create my account
        </Link>
      </div>
    </Reveal>
  </section>
);

const Landing = () => (
  <div className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <span className="text-lg font-extrabold tracking-tight">Resume Coach</span>
        <nav className="hidden gap-7 text-sm font-medium text-muted md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#tools" className="hover:text-ink">Tools</a>
          <a href="#demo" className="hover:text-ink">Example</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className={btnSecondary}>Log in</Link>
          <Link to="/signup" className={btnPrimary}>Get started</Link>
        </div>
      </div>
    </header>

    <Hero />
    <RoleStrip />
    <HowItWorks />
    <Tools />
    <Demo />
    <FinalCta />

    <footer className="border-t border-line py-8 text-center text-sm text-muted">
      Built by{" "}
      <a
        href="https://github.com/faizantanwar16"
        target="_blank"
        rel="noreferrer"
        className="font-medium text-ink hover:text-accent"
      >
        Faizan Tanwar
      </a>
    </footer>
  </div>
);

export default Landing;