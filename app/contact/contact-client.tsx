"use client"

import { ContactSection, type ContactFormData } from "@/components/ui/contact"

const EMAIL = "lenodrips@gmail.com"

const socialLinks = [
  {
    id: "github",
    name: "GitHub",
    iconSrc: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icons/github.svg`,
    href: "https://github.com/lenodrips-create",
  },
]

// The site is static (GitHub Pages), so there is no server to send mail from.
// Submitting opens the visitor's email app with the message already written,
// addressed to EMAIL.
function sendByEmail(data: ContactFormData) {
  const subject = `New message from ${data.name}`
  const body = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.projectType.length ? `Looking for: ${data.projectType.join(", ")}` : "",
    "",
    data.message,
  ]
    .filter((line, i) => line !== "" || i === 3)
    .join("\n")
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function ContactClient() {
  return (
    <ContactSection
      title="Let's build something together."
      mainMessage="Say hello 👋"
      contactEmail={EMAIL}
      socialLinks={socialLinks}
      onSubmit={sendByEmail}
    />
  )
}
