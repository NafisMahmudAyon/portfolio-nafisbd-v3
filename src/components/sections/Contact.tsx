"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { contact, resumeCv, site, socials } from "@/data/content";
import { cn } from "@/lib/utils";

const INQUIRY_TOPICS = [
  "React / Next.js",
  "WordPress / Gutenberg",
  "Full-Stack Web App",
  "UI/UX & Performance",
  "Hiring / Full-Time",
] as const;

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Interactive contact form state wired to `/api/hire`
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const words = contact.headline.split(" ");
  const whatsapp = socials.find((s) => s.label === "WhatsApp");

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Scroll-scrubbed tonal background shift + reversible masked headline reveal (P2-08)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        gsap.fromTo(
          "[data-section-rule]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 92%",
              end: "top 55%",
              scrub: 0.6,
            },
          },
        );
        gsap.fromTo(
          "[data-contact-line]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 88%",
              end: "top 48%",
              scrub: 0.6,
            },
          },
        );
        gsap.fromTo(
          "[data-contact-tone]",
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 88%",
              end: "top 25%",
              scrub: 0.6,
            },
          },
        );

        gsap.from("[data-contact-word]", {
          yPercent: 112,
          duration: 0.95,
          stagger: 0.065,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-contact-heading]",
            start: "top 86%",
            toggleActions: "play none none reverse",
          },
        });
      });
    },
    { scope: root },
  );

  const handleCopyEmail = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(site.email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = site.email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }

    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2600);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setErrorMsg("Please fill in your name, email, and message.");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/hire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          budget: selectedTopic,
          message: message.trim(),
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not send message. Please try again.");
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please email me directly.",
      );
    }
  };

  return (
    <section
      id="contact"
      ref={root}
      className="section-y relative overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-px bg-line/35">
        <div data-section-rule className="h-full w-full origin-left bg-line will-motion" />
      </div>

      {/* Tonal shift layer — scrubbed opacity for 60fps compositor performance */}
      <div
        data-contact-tone
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface via-elevated/65 to-surface will-motion"
      >
        <div className="absolute inset-0 bg-[radial-gradient(65%_75%_at_78%_38%,rgba(198,244,50,0.07),transparent_70%)]" />
      </div>

      <div className="container-x relative z-10">
        {/* Top eyebrow + availability badge */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="eyebrow flex items-center gap-4">
            <span className="text-accent">05</span>
            <span className="relative h-px w-12 overflow-hidden bg-line/40">
              <span
                data-contact-line
                className="block h-full w-full origin-left bg-accent/80 will-motion"
              />
            </span>
            <span>{contact.eyebrow}</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/60 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span>Available for new projects</span>
          </span>
        </div>

        {/* Main 12-column studio grid */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left column (lg:col-span-5): Headline + Direct Contact Channels */}
          <div className="lg:col-span-5">
            <h2
              data-contact-heading
              className="max-w-[15ch] text-[clamp(2.1rem,6vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.04em] text-balance"
            >
              <span className="sr-only">{contact.headline}</span>
              <span aria-hidden="true" className="flex flex-wrap gap-x-[0.26em]">
                {words.map((w, i) => (
                  <span key={i} className="mask">
                    <span data-contact-word className="inline-block will-motion">
                      {w}
                    </span>
                  </span>
                ))}
              </span>
            </h2>

            <Reveal delay={0.1} className="mt-4">
              <p className="text-base text-muted sm:text-lg">{contact.sub}</p>
            </Reveal>

            {/* Direct Channel Cards */}
            <Reveal delay={0.16} className="mt-8 flex flex-col gap-3.5">
              {/* Email Card */}
              <div className="rounded-2xl border border-line bg-bg/65 p-4 backdrop-blur-md transition-colors hover:border-line/90 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    Direct Email
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={
                      copied
                        ? "Email copied to clipboard"
                        : `Copy email address ${site.email}`
                    }
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors active:scale-95",
                      copied
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-line bg-surface text-muted hover:border-accent hover:text-accent",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        copied ? "bg-accent" : "bg-muted",
                      )}
                    />
                    <span>{copied ? "Copied" : "Copy email"}</span>
                  </button>
                </div>

                <a
                  href={`mailto:${site.email}`}
                  className="mt-2 inline-flex min-h-9 items-center text-sm font-medium text-fg underline decoration-line underline-offset-6 transition-colors hover:text-accent hover:decoration-accent sm:text-base break-all"
                >
                  {site.email}
                </a>
              </div>

              {/* Phone & WhatsApp Card */}
              <div className="rounded-2xl border border-line bg-bg/65 p-4 backdrop-blur-md transition-colors hover:border-line/90 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    Phone & WhatsApp
                  </span>
                  {whatsapp && (
                    <a
                      href={whatsapp.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-accent active:scale-95"
                    >
                      <span>{whatsapp.label}</span>
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </a>
                  )}
                </div>

                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="mt-2 inline-flex min-h-9 items-center font-mono text-sm text-fg transition-colors hover:text-accent sm:text-base"
                >
                  {site.phone}
                </a>
              </div>

              {/* Location & Socials Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/80 bg-bg/40 px-4 py-3.5 sm:px-5">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Base
                  </span>
                  <span className="font-mono text-xs text-fg">
                    {resumeCv.location} (UTC+6)
                  </span>
                </div>

                <ul className="flex flex-wrap items-center gap-2">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center rounded-full border border-line/80 bg-surface/60 px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
                      >
                        {s.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Right column (lg:col-span-7): Interactive Studio Project & Message Form */}
          <Reveal delay={0.18} className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-bg/80 p-5 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
              />

              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-fg">
                    Direct Inquiry
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted">
                  Response time: &lt; 24 hrs
                </span>
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                {/* Topic selector pills */}
                <div>
                  <label className="mb-2.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    What can I help you with?
                  </label>
                  <div
                    role="group"
                    aria-label="Inquiry topic"
                    className="flex flex-wrap gap-2"
                  >
                    {INQUIRY_TOPICS.map((topic) => {
                      const active = selectedTopic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setSelectedTopic(topic)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors active:scale-95",
                            active
                              ? "border-accent bg-accent text-accent-ink font-medium"
                              : "border-line bg-surface/70 text-muted hover:border-fg/40 hover:text-fg",
                          )}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email row */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                    >
                      Your Name <span className="text-accent">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full rounded-xl border border-line bg-surface/70 px-4 py-3 text-sm text-fg placeholder:text-faint transition-colors focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                    >
                      Your Email <span className="text-accent">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full rounded-xl border border-line bg-surface/70 px-4 py-3 text-sm text-fg placeholder:text-faint transition-colors focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                {/* Message textarea */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                  >
                    Project Details or Message <span className="text-accent">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your project, timeline, or role..."
                    className="w-full resize-y rounded-xl border border-line bg-surface/70 px-4 py-3 text-sm leading-relaxed text-fg placeholder:text-faint transition-colors focus:border-accent focus:outline-none"
                  />
                </div>

                {/* Status feedback */}
                {status === "error" && errorMsg && (
                  <p role="alert" className="font-mono text-xs text-red-400">
                    {errorMsg}
                  </p>
                )}

                {status === "success" && (
                  <p role="status" className="font-mono text-xs text-accent">
                    ✓ Message received! I&apos;ll get back to you shortly.
                  </p>
                )}

                {/* Submit button + direct mailto fallback */}
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <Magnetic strength={0.22}>
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      data-cursor="Send"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-accent-ink shadow-[0_0_36px_-10px_rgba(198,244,50,0.45)] transition-transform active:scale-95 disabled:opacity-60 sm:w-auto"
                    >
                      <span>
                        {status === "submitting" ? "Sending..." : contact.cta}
                      </span>
                      <span aria-hidden="true" className="font-mono text-base">
                        →
                      </span>
                    </button>
                  </Magnetic>

                  <a
                    href={`mailto:${site.email}`}
                    className="text-center font-mono text-xs text-muted transition-colors hover:text-accent sm:text-right"
                  >
                    Or open in email client ↗
                  </a>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Persistent live region for screen-reader announcement */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {copied ? `Copied ${site.email} to clipboard.` : ""}
      </div>

      {/* Visual editorial toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-fit items-center gap-3 rounded-full border border-accent/50 bg-elevated/95 px-5 py-3 text-sm text-fg shadow-2xl backdrop-blur-md sm:inset-x-auto sm:right-6 sm:mx-0"
          >
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span>Email copied</span>
            <span className="font-mono text-xs text-muted">{site.email}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
