import { Anton } from "next/font/google"

import DemoCustom from "@/components/ui/keycap-orb-demo"

const anton = Anton({ weight: "400", subsets: ["latin"] })

export default function Home() {
  return (
    <main className="relative">
      <DemoCustom />
      {/* SVG so the name stretches edge to edge at any screen width. */}
      <h1 className="pointer-events-none absolute inset-x-0 bottom-4 px-[2vw]">
        <span className="sr-only">Lennon Helman</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 150"
          className={anton.className + " block w-full drop-shadow-[0_4px_30px_rgba(255,90,31,0.45)]"}
        >
          <text
            x="0"
            y="142"
            fontSize="176"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fill="#f1e4d3"
          >
            LENNON HELMAN
          </text>
        </svg>
      </h1>
    </main>
  )
}
