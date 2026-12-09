import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Biography",
  description: "Who I am, how I got here, and what I build.",
}

type Finish = "ink" | "ash" | "cobalt" | "lime" | "glass"

// The same five finishes as the keycap orb, drawn in CSS.
const FINISH: Record<Finish, string> = {
  ink: "bg-[#17181d] text-[#c9cdd9] border-white/10 shadow-[inset_0_-4px_0_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]",
  ash: "bg-[#b3b7c1] text-[#1c2352] border-white/40 shadow-[inset_0_-4px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)]",
  cobalt: "bg-[#2633d4] text-[#c8ceff] border-white/15 shadow-[inset_0_-4px_0_rgba(0,0,30,0.5),inset_0_1px_0_rgba(255,255,255,0.25)]",
  lime: "bg-[#9aa53a] text-[#1b1e0e] border-white/25 shadow-[inset_0_-4px_0_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.35)]",
  glass: "bg-[#a9bcff]/15 text-[#a9bcff] border-[#a9bcff]/40 backdrop-blur-sm shadow-[inset_0_-4px_0_rgba(31,48,255,0.25),inset_0_1px_0_rgba(255,255,255,0.3)]",
}

function Keycap({
  children,
  finish = "ink",
  className = "",
}: {
  children: React.ReactNode
  finish?: Finish
  className?: string
}) {
  return (
    <span
      className={
        "inline-flex h-12 min-w-12 items-center justify-center rounded-lg border px-3 font-mono text-sm font-bold tracking-tight " +
        FINISH[finish] +
        " " +
        className
      }
    >
      {children}
    </span>
  )
}

const chapters: { key: string; finish: Finish; title: string; body: string[] }[] = [
  {
    key: "01",
    finish: "cobalt",
    title: "The first keystroke",
    body: [
      "Every story about building things starts with a moment of curiosity, and mine started with a keyboard. Not a fancy one — a worn, beige, slightly sticky board with a spacebar that clacked louder than the rest. I didn't know what an operating system was, or what a browser did when you typed an address into it. I only knew that pressing keys made things happen on the screen, and that some combination of those keys could make the screen do something nobody had told it to do before.",
      "That idea never left. Long before I could explain what HTML was, I was opening the source of web pages just to see what was underneath. Angle brackets, strange words, colours written as six-character codes — it looked like a secret language, and I wanted to be fluent in it. I copied snippets, broke them, fixed them, and broke them again. Most of what I made in those years was ugly and fragile. All of it taught me something.",
    ],
  },
  {
    key: "02",
    finish: "ash",
    title: "Learning in the open",
    body: [
      "I never had one straight path into development. I learned the way a lot of people in this field learn: late nights, documentation tabs stacked twenty deep, forum threads from strangers who had hit the exact same error years before me. Every bug felt personal, and every fix felt like a small victory that nobody else would ever see. That's part of what I love about this work — the quiet satisfaction of something finally clicking into place.",
      "Over time the snippets turned into pages, the pages turned into projects, and the projects turned into a habit I couldn't put down. I learned CSS by fighting it, JavaScript by misunderstanding it, and eventually TypeScript by finally admitting that the compiler was usually right. Each layer changed the way I think. CSS taught me patience. JavaScript taught me to expect the unexpected. TypeScript taught me to write down what I mean before the code has a chance to guess.",
    ],
  },
  {
    key: "03",
    finish: "ink",
    title: "Why the interface matters",
    body: [
      "Somewhere along the way I realised that the part of software I care about most is the part people actually touch. A system can be brilliant underneath, but if the interface feels cold or confusing, nobody gets to experience that brilliance. The front end is where engineering meets empathy. It's where a technical decision becomes a feeling — fast or sluggish, calm or chaotic, trustworthy or not.",
      "That's why I obsess over details most people never consciously notice: the timing of a hover state, the weight of a shadow, the way a button gives slightly under a press. Like a good mechanical keyboard, a good interface has feel. You might not be able to describe it, but you know immediately when it's missing. I want everything I build to have that feel — the sense that someone cared about each interaction, down to the last pixel and the last millisecond.",
    ],
  },
  {
    key: "04",
    finish: "glass",
    title: "Craft over noise",
    body: [
      "The web moves fast. Frameworks rise and fall, tools get rewritten, and there's always a new way to do the thing you just learned. I've learned not to chase every wave, but to understand the water underneath. The fundamentals — semantic markup, accessible patterns, performance budgets, clear state, honest naming — outlast every trend. When I pick up a new tool, I'm asking what problem it actually solves, not just how shiny it looks.",
      "I like work that is transparent about how it's made, the same way a clear keycap shows the switch inside. Readable code, sensible structure, components that do one thing well, and documentation that respects the next person who opens the file. Clever code impresses for a day. Clear code helps for years. I'd rather be the developer whose work is easy to pick up than the one whose work needs a translator.",
    ],
  },
  {
    key: "05",
    finish: "lime",
    title: "How I work",
    body: [
      "My process usually starts with questions rather than code. Who is this for? What do they need to do, and what's getting in their way? What does success look like when nobody is watching? Once I understand the shape of the problem, I sketch, prototype and test quickly, because the fastest way to find out whether an idea works is to put it in front of real eyes and real hands.",
      "I build in small, deliberate steps. Each change should leave the project a little better than it was: cleaner, faster, easier to reason about. I care about accessibility from the first line rather than as a checklist at the end, because a site that only works for some people only half works. I test on real devices, I read the warnings, and I treat performance as a feature, not an afterthought. And when something breaks — because something always breaks — I'd rather understand why than paper over it.",
    ],
  },
  {
    key: "06",
    finish: "cobalt",
    title: "Building with motion and depth",
    body: [
      "Lately I've been drawn to interfaces that feel physical: things you can drag, spin, press and play with. The orb on the home page of this site is a good example — a ball of mechanical keycaps rendered in raw WebGL, lit like a studio product shot, reacting to your pointer and your keyboard. It's a little indulgent, and that's the point. Play is one of the best ways to invite people into something.",
      "Motion, when it's done well, isn't decoration. It explains. It shows where something came from and where it went, what you can interact with and what just changed. I'm interested in the space where animation, 3D graphics and everyday UI overlap — where a navigation bar can spring into place, a label can slide open, and a page can feel alive without ever getting in the way of the content.",
    ],
  },
  {
    key: "07",
    finish: "ash",
    title: "Outside the editor",
    body: [
      "When I'm not writing code, I'm usually still thinking about how things are made. I notice typography on shop signs, the click of good switches, the layout of a well-designed transit map, the way light falls across a desk late in the evening. Inspiration rarely comes from staring at the problem directly. It comes from paying attention to everything around it.",
      "I also believe in giving back to the community that taught me. So much of what I know came from people who wrote a blog post, answered a question or open-sourced a tool without expecting anything in return. Sharing what I learn — the wins and the embarrassing mistakes — is my way of keeping that cycle going. Somebody out there is stuck on the exact bug I fixed last week, and they deserve a shortcut.",
    ],
  },
  {
    key: "08",
    finish: "ink",
    title: "What comes next",
    body: [
      "This site is a work in progress, and so am I. Every project teaches me something new about code, about design, and about the people I'm building for. I'm still that kid opening the page source to see what's underneath — just with better tools, more patience, and a much nicer keyboard.",
      "If you've read this far, thank you. I'm always happy to talk about interfaces, motion, WebGL, accessibility, or the eternal debate over linear versus tactile switches. Whatever brought you here, I hope something on this site makes you want to press a key and see what happens.",
    ],
  },
]

export default function BioPage() {
  return (
    <main className="relative min-h-svh overflow-hidden bg-[#020206] text-[#c9cdd9]">
      {/* The floor glow and halo from the orb scene. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(70% 45% at 60% 110%, rgba(31,48,255,0.55) 0%, rgba(31,48,255,0.12) 45%, transparent 70%), radial-gradient(40% 30% at 50% 0%, rgba(31,48,255,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-3xl px-6 pt-32 pb-40">
        <header className="mb-20">
          <div className="mb-8 flex flex-wrap gap-2" aria-hidden="true">
            <Keycap finish="cobalt">B</Keycap>
            <Keycap finish="ink">I</Keycap>
            <Keycap finish="ash">O</Keycap>
            <Keycap finish="glass">⌘</Keycap>
            <Keycap finish="lime">Esc</Keycap>
          </div>
          <p className="mb-3 font-mono text-xs tracking-[0.3em] text-[#6f7cff] uppercase">
            Biography
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Built one keystroke at a time.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#9aa0b4]">
            I&apos;m a developer who cares about the part of software people actually touch — interfaces that feel
            fast, clear and a little bit playful. This is the long version of how I got here, what I believe about
            the craft, and where I&apos;m headed next.
          </p>
        </header>

        <div className="space-y-20">
          {chapters.map((c) => (
            <section key={c.key} aria-labelledby={"chapter-" + c.key}>
              <div className="mb-6 flex items-center gap-4">
                <Keycap finish={c.finish}>{c.key}</Keycap>
                <h2 id={"chapter-" + c.key} className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {c.title}
                </h2>
              </div>
              <div className="space-y-5 border-l border-white/10 pl-6 text-base leading-8 sm:ml-6">
                {c.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-24 flex items-center gap-3 font-mono text-xs text-[#6b7086]">
          <Keycap finish="ink" className="h-8 min-w-8 text-xs">
            ↵
          </Keycap>
          Thanks for reading.
        </footer>
      </div>
    </main>
  )
}
