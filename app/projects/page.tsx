import type { Metadata } from "next"

import PhantomGallery from "@/components/ui/cue-phantom-infinite-gallery"

export const metadata: Metadata = {
  title: "Projects",
  description: "Rooted, Kepler, Nexus and Jarvis.",
}

export default function ProjectsPage() {
  return (
    <main>
      <h1 className="sr-only">Projects</h1>
      <PhantomGallery />
    </main>
  )
}
