import type { Metadata } from "next"

import ContactClient from "./contact-client"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch.",
}

export default function ContactPage() {
  return (
    <main>
      <ContactClient />
    </main>
  )
}
