import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Home, Search, Trophy, MessageSquare, Mic, Settings, User, CreditCard, Gift, HelpCircle, Users } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { Link, useLocation } from "wouter"

const items = [
  { title: "Home", url: "/", icon: Home },
  { title: "Discover", url: "/discover", icon: Search },
  { title: "Tournaments", url: "/tournaments", icon: Trophy },
  { title: "Messages", url: "/messages", icon: MessageSquare },
  { title: "Voice Channels", url: "/voice-channels", icon: Mic },
  { title: "Connections", url: "/connections", icon: Users },
  { title: "Groups", url: "/groups", icon: Users },
  { title: "Earn", url: "/earn", icon: Gift },
  { title: "Credits", url: "/ads", icon: CreditCard },
  { title: "Settings", url: "/settings", icon: Settings },
  { title: "Profile", url: "/profile", icon: User },
  { title: "Feedback", url: "/feedback", icon: HelpCircle },
]

export function AppSidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>NexusMatch</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => logout()}>
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
