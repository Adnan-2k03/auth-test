import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BackgroundProvider, useBackground } from "@/components/BackgroundProvider";
import { LayoutProvider, useLayout } from "@/contexts/LayoutContext";
import { HMSProvider } from "@/contexts/HMSContext";
import { TestAdsProvider } from "@/contexts/TestAdsContext";
import { useState, useEffect } from "react";

// Hooks
import { useAuth } from "@/hooks/use-auth";
import { useFeatureFlags } from "@/hooks/useFeatureFlags";
import { getApiUrl } from "@/lib/api";

// Replit Sidebar
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

// Components
import { LandingPage } from "@/components/LandingPage";
import { AuthPage } from "@/components/AuthPage";
import { GameNavigation } from "@/components/GameNavigation";
import { MatchFeed } from "@/components/MatchFeed";
import { CreateMatchForm } from "@/components/CreateMatchForm";
import { UserProfile } from "@/components/UserProfile";
import { ProfileSetup } from "@/components/ProfileSetup";
import { Connections } from "@/components/Connections";
import { Messages } from "@/components/Messages";
import { Discover } from "@/components/Discover";
import { Settings } from "@/components/Settings";
import { VoiceChannelsPage } from "@/pages/VoiceChannelsPage";
import { JoinChannelPage } from "@/pages/JoinChannelPage";
import { RewardedAdsPage } from "@/pages/RewardedAdsPage";
import { FeedbackPage } from "@/pages/FeedbackPage";
import { Groups } from "@/components/Groups";
import { Tournaments } from "@/components/Tournaments";
import { EarnPage } from "@/pages/EarnPage";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import DataDeletionRequest from "@/pages/DataDeletionRequest";
import ChildSafetyStandards from "@/pages/ChildSafetyStandards";
import { CreditsDisplay } from "@/components/CreditsDisplay";
import { AdminPage } from "@/pages/AdminPage";
import { TournamentPlayersPage } from "@/pages/TournamentPlayersPage";
import { LockedFeaturePage } from "@/components/LockedFeaturePage";
import NotFound from "@/pages/not-found";
import { StarBackground } from "@/components/StarBackground";
import { WebGLStarBackground } from "@/components/WebGLStarBackground";
import { PushNotificationPrompt } from "@/components/PushNotificationPrompt";
import { registerServiceWorker } from "@/registerSW";
import { initializeAdMob, showAppOpenAd } from "@/lib/admob";
import { FloatingVoiceOverlay } from "@/components/FloatingVoiceOverlay";
import { RewardsOverlay } from "@/components/RewardsOverlay";
import { subscribeToOverlayState } from "@/lib/voice-overlay-plugin";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { Button } from "@/components/ui/button";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

// Types
import type { User } from "@shared/schema";

const mapUserForComponents = (user: User | null) => {
  if (!user) return undefined;
  return {
    id: user.id,
    gamertag: (user as any).gamertag || "",
    firstName: user.firstName ?? undefined,
    lastName: user.lastName ?? undefined,
    profileImageUrl: user.profileImageUrl ?? undefined,
    bio: user.bio ?? undefined,
    location: user.location ?? undefined,
    latitude: user.latitude ?? undefined,
    longitude: user.longitude ?? undefined,
    age: user.age ?? undefined,
    preferredGames: user.preferredGames ?? undefined,
    isAdmin: (user as any).isAdmin ?? false,
  };
};

function Router() {
  const { user: replitUser, isLoading, isAuthenticated, logout } = useAuth();
  const { data: serverUser, isFetching } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    enabled: isAuthenticated,
    retry: false
  });
  const user = serverUser;
  const { getContainerClass } = useLayout();
  const { isFeatureVisible, isFeatureLocked } = useFeatureFlags();
  const [location, setLocation] = useLocation();

  const getPageFromUrl = (url: string): any => {
    const urlToPage: { [key: string]: any } = {
      "/": "home",
      "/discover": "search",
      "/connections": "connections",
      "/messages": "messages",
      "/voice-channels": "voice-channels",
      "/groups": "groups",
      "/tournaments": "tournaments",
      "/ads": "ads",
      "/earn": "earn",
      "/feedback": "feedback",
      "/profile": "profile",
      "/settings": "settings",
      "/profile-setup": "profile-setup",
    };
    return urlToPage[url] || "home";
  };

  const [currentPage, setCurrentPage] = useState(() => getPageFromUrl(location));
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAuthPage, setShowAuthPage] = useState(false);

  const handleNavigation = (page: string) => {
    const pageToUrl: { [key: string]: string } = {
      "home": "/",
      "search": "/discover",
      "connections": "/connections",
      "messages": "/messages",
      "voice-channels": "/voice-channels",
      "groups": "/groups",
      "tournaments": "/tournaments",
      "ads": "/ads",
      "earn": "/earn",
      "feedback": "/feedback",
      "profile": "/profile",
      "settings": "/settings",
      "profile-setup": "/profile-setup",
    };

    if (pageToUrl[page]) {
      const url = pageToUrl[page];
      if (location !== url) {
        setLocation(url);
      }
    }
    
    setCurrentPage(page as any);
    setShowCreateForm(false);
  };

  useEffect(() => {
    const pageFromUrl = getPageFromUrl(location);
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
  }, [location, currentPage]);

  useEffect(() => {
    if (
      isAuthenticated &&
      user &&
      !(user as any).gamertag &&
      currentPage !== "profile-setup"
    ) {
      setLocation("/profile-setup");
    }
  }, [isAuthenticated, user, currentPage]);

  if (isLoading || (isFetching && !isAuthenticated)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const handleShowAuth = () => {
    setShowAuthPage(true);
  };

  const handleAuthSuccess = () => {
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connection-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/credits"] });
      setShowAuthPage(false);
      
      const pendingInviteCode = sessionStorage.getItem('pendingInviteCode');
      if (pendingInviteCode) {
        setLocation(`/join-channel/${pendingInviteCode}`);
      }
    }, 300);
  };

  const handleBackToLanding = () => {
    setShowAuthPage(false);
  };

  const handleLogout = async () => {
    logout();
  };

  const handleCreateMatch = () => {
    setShowCreateForm(true);
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
  };

  const handleSubmitMatch = async (data: any) => {
    setShowCreateForm(false);
  };

  const handleAcceptMatch = async (matchId: string, accepterId: string) => {
    try {
      const response = await fetch(getApiUrl("/api/match-connections"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          requestId: matchId,
          accepterId: accepterId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to apply to match");
      }

      queryClient.invalidateQueries({ queryKey: ["/api/match-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/connections"] });

    } catch (error) {
      console.error("Error applying to match:", error);
    }
  };

  const handleDeclineMatch = async (matchId: string) => {
    try {
      const response = await fetch(getApiUrl("/api/hidden-matches"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          matchRequestId: matchId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to hide match request");
      }

      queryClient.invalidateQueries({ queryKey: ["/api/hidden-matches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/match-requests"] });
    } catch (error) {
      console.error("Error hiding match request:", error);
    }
  };

  const handleDeleteMatch = async (matchId: string) => {
    try {
      const response = await fetch(getApiUrl(`/api/match-requests/${matchId}`), {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete match request");
      }

      await queryClient.refetchQueries({ queryKey: ["/api/match-requests"] });
    } catch (error) {
      console.error("Error deleting match request:", error);
    }
  };

  const renderMainContent = () => {
    if (showCreateForm) {
      return (
        <div className="pt-6 pb-6 px-4">
          <CreateMatchForm
            onSubmit={handleSubmitMatch}
            onCancel={handleCancelCreate}
          />
        </div>
      );
    }

    switch (currentPage) {
      case "home":
        return (
          <div className="pt-6 pb-6 px-4">
            <PushNotificationPrompt />
            <MatchFeed
              onCreateMatch={handleCreateMatch}
              onAcceptMatch={handleAcceptMatch}
              onDeclineMatch={handleDeclineMatch}
              onDeleteMatch={handleDeleteMatch}
              currentUserId={user?.id}
            />
          </div>
        );
      case "profile":
        return (
          <div className="pt-6 pb-6 px-4">
            <div className={`${getContainerClass()} mx-auto`}>
              <h1 className="text-2xl font-bold text-foreground mb-6">
                My Profile
              </h1>
              {user && (user as any).gamertag && (
                <UserProfile
                  {...mapUserForComponents(user as User | null)}
                  id={user.id}
                  gamertag={(user as any).gamertag}
                  isOwn={true}
                  onEdit={() => handleNavigation("profile-setup")}
                />
              )}
              {user && !(user as any).gamertag && (
                <div className="p-6 bg-card rounded-lg border">
                  <h3 className="font-semibold mb-2">Complete Your Profile</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    You need to set up your gamertag and profile to use the
                    matchmaking system.
                  </p>
                  <button
                    onClick={() => handleNavigation("profile-setup")}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
                    data-testid="button-setup-profile"
                  >
                    Setup Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      case "connections":
        return (
          <div className="pt-6 pb-6 px-4">
            <Connections currentUserId={user?.id} />
          </div>
        );
      case "search":
        return (
          <div className="pt-6 pb-6 px-4">
            <Discover currentUserId={user?.id} />
          </div>
        );
      case "messages":
        return (
          <div className="pt-6 pb-6 px-4">
            <Messages 
              currentUserId={user?.id}
              onNavigateToVoiceChannels={() => handleNavigation("voice-channels")}
            />
          </div>
        );
      case "voice-channels":
        return (
          <div className="pt-6 pb-6 px-4">
            <VoiceChannelsPage currentUserId={user?.id} />
          </div>
        );
      case "ads":
        return (
          <div className="pt-6 pb-6 px-4">
            <RewardedAdsPage />
          </div>
        );
      case "earn":
        return (
          <div className="pt-6 pb-6 px-4">
            <EarnPage currentUserId={user?.id} />
          </div>
        );
      case "feedback":
        return (
          <div className="pt-6 pb-6 px-4">
            <FeedbackPage />
          </div>
        );
      case "groups":
        return (
          <div className="pt-6 pb-6 px-4">
            <Groups currentUserId={user?.id} />
          </div>
        );
      case "tournaments":
        return (
          <div className="pt-6 pb-6 px-4">
            <Tournaments currentUserId={user?.id} isAdmin={(user as any)?.isAdmin as boolean} />
          </div>
        );
      case "settings":
        return (
          <div className="pt-6 pb-6 px-4">
            <Settings user={user as any} />
          </div>
        );
      case "profile-setup":
        return (
          <div className="pt-6 pb-6 px-4">
            <ProfileSetup
              user={user as any}
              onComplete={() => {
                handleNavigation("profile");
              }}
              onCancel={() => {
                handleNavigation((user as any)?.gamertag ? "profile" : "home");
              }}
            />
          </div>
        );
      default:
        return (
          <div className="pt-6 pb-6 px-4">
            <MatchFeed
              onCreateMatch={handleCreateMatch}
              onAcceptMatch={handleAcceptMatch}
              onDeclineMatch={handleDeclineMatch}
              onDeleteMatch={handleDeleteMatch}
              currentUserId={user?.id}
            />
          </div>
        );
    }
  };

  return (
    <Switch>
      <Route path="/admin">
        {() => <AdminPage />}
      </Route>
      
      <Route path="/privacy-policy">
        {() => <PrivacyPolicy />}
      </Route>

      <Route path="/data-deletion-request">
        {() => <DataDeletionRequest />}
      </Route>

      <Route path="/child-safety-standards">
        {() => <ChildSafetyStandards />}
      </Route>
      
      <Route path="/join-channel/:inviteCode">
        {() => (
          <div className="min-h-screen relative">
            <JoinChannelPage />
          </div>
        )}
      </Route>

      <Route path="/tournaments/:id/players">
        {() => {
          if (!isAuthenticated || !(user as any)?.gamertag) {
            return null;
          }
          return (
            <div className="min-h-screen relative" data-hide-rewards-overlay="true">
              <div className="pt-6 pb-6 px-4 relative z-10">
                <TournamentPlayersPage />
              </div>
            </div>
          );
        }}
      </Route>
      
      {!isAuthenticated && !isLoading ? (
        <Route
          path="/"
        >
          {() => showAuthPage ? (
            <AuthPage onAuthSuccess={handleAuthSuccess} />
          ) : (
            <LandingPage onShowAuth={handleShowAuth} />
          )}
        </Route>
      ) : isAuthenticated ? (
        <>
          <Route path="/connections">
            {() => {
              if (currentPage !== "connections") {
                setCurrentPage("connections");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          {isFeatureVisible("voice_channels") && (
            <Route path="/voice-channels">
              {() => {
                if (currentPage !== "voice-channels") {
                  setCurrentPage("voice-channels");
                }
                return (
                  <div className="min-h-screen relative">
                    <div className="relative z-10">
                      {renderMainContent()}
                    </div>
                  </div>
                );
              }}
            </Route>
          )}
          <Route path="/ads">
            {() => {
              if (currentPage !== "ads") {
                setCurrentPage("ads");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/discover">
            {() => {
              if (currentPage !== "search") {
                setCurrentPage("search");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/messages">
            {() => {
              if (currentPage !== "messages") {
                setCurrentPage("messages");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/groups">
            {() => {
              if (currentPage !== "groups") {
                setCurrentPage("groups");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/tournaments">
            {() => {
              if (currentPage !== "tournaments") {
                setCurrentPage("tournaments");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/earn">
            {() => {
              if (currentPage !== "earn") {
                setCurrentPage("earn");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/feedback">
            {() => {
              if (currentPage !== "feedback") {
                setCurrentPage("feedback");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/profile">
            {() => {
              if (currentPage !== "profile") {
                setCurrentPage("profile");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/settings">
            {() => {
              if (currentPage !== "settings") {
                setCurrentPage("settings");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/profile-setup">
            {() => {
              if (currentPage !== "profile-setup") {
                setCurrentPage("profile-setup");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
          <Route path="/">
            {() => {
              if (currentPage !== "home") {
                setCurrentPage("home");
              }
              return (
                <div className="min-h-screen relative">
                  <div className="relative z-10">
                    {renderMainContent()}
                  </div>
                </div>
              );
            }}
          </Route>
        </>
      ) : (
        <Route path="/" component={LandingPage} />
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <BackgroundProvider>
            <LayoutProvider>
              <TestAdsProvider>
                <SidebarProvider style={style as React.CSSProperties}>
                  <div className="flex h-screen w-full">
                    <AppSidebar />
                    <div className="flex flex-col flex-1 overflow-hidden">
                      <header className="flex items-center p-2 border-b h-14 shrink-0">
                        <SidebarTrigger />
                        <div className="ml-auto">
                          <ThemeToggle />
                        </div>
                      </header>
                      <main className="flex-1 overflow-y-auto">
                        <Router />
                      </main>
                    </div>
                  </div>
                </SidebarProvider>
              </TestAdsProvider>
              <Toaster />
            </LayoutProvider>
          </BackgroundProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
