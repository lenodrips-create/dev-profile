import { Anton } from "next/font/google"

import DemoCustom from "@/components/ui/keycap-orb-demo"

const anton = Anton({ weight: "400", subsets: ["latin"] })

export default function Home() {
  return (
    <main className="relative">
      <DemoCustom />
      <h1
        className={
          anton.className +
          " pointer-events-none absolute inset-x-0 bottom-6 text-center text-[clamp(3rem,11vw,10rem)] leading-none tracking-tight text-[#f1e4d3] uppercase drop-shadow-[0_4px_30px_rgba(255,90,31,0.45)]"
        }
      >
        Lenno Helman
      </h1>
    </main>
  )
}
