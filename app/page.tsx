import KeycapOrb from "@/components/ui/keycap-orb"
import DemoCustom from "@/components/ui/keycap-orb-demo"
import BottomNavBar from "@/components/ui/bottom-nav-bar"

export default function Home() {
  return (
    <main>
      <KeycapOrb />
      <DemoCustom />
      <BottomNavBar stickyBottom />
    </main>
  )
}
