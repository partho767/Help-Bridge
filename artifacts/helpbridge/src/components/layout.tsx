import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { HeartHandshake, Home, List, PlusCircle, User as UserIcon, Bell } from "lucide-react";
import { useCurrentUser } from "@/contexts/user-context";
import { useListUsers, useGetEmergencyAlerts } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { currentUserId, setCurrentUserId } = useCurrentUser();
  const { data: users, isLoading: usersLoading } = useListUsers();
  const { data: alerts } = useGetEmergencyAlerts({ query: { refetchInterval: 10000 } });

  const currentUser = users?.find(u => u.id === currentUserId);
  const activeAlerts = alerts?.filter(a => a.status === 'open') || [];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between mx-auto px-4 md:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl hover:text-primary/90 transition-colors">
              <HeartHandshake className="h-6 w-6" />
              <span className="hidden sm:inline-block">HelpBridge</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
              <Link href="/" className={`px-4 py-2 rounded-md transition-colors ${location === '/' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                Dashboard
              </Link>
              <Link href="/requests" className={`px-4 py-2 rounded-md transition-colors ${location.startsWith('/requests') && location !== '/requests/new' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                Browse Requests
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/requests/new" className="hidden sm:flex">
              <Button size="sm" className="gap-2 font-medium">
                <PlusCircle className="h-4 w-4" />
                Ask for Help
              </Button>
            </Link>
            
            <div className="flex items-center gap-2 pl-2 md:pl-4 md:border-l border-border">
              <span className="text-xs text-muted-foreground hidden lg:inline-block mr-2">Acting as:</span>
              {usersLoading ? (
                <Skeleton className="h-9 w-[140px] rounded-md" />
              ) : (
                <Select value={currentUserId.toString()} onValueChange={(val) => setCurrentUserId(Number(val))}>
                  <SelectTrigger className="w-[140px] h-9 border-border bg-background">
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map(user => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              
              {currentUser && (
                <Link href={`/profile/${currentUser.id}`}>
                  <Avatar className="h-9 w-9 border border-border cursor-pointer hover:ring-2 ring-primary ring-offset-2 ring-offset-background transition-all">
                    <AvatarImage src={currentUser.avatarUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {currentUser.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {activeAlerts.length > 0 && (
        <div className="bg-destructive text-destructive-foreground px-4 py-3 flex items-center justify-center text-sm font-medium animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 max-w-4xl mx-auto w-full">
            <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
            <span className="font-bold">ACTIVE EMERGENCIES ({activeAlerts.length}):</span>
            <span className="truncate">
              {activeAlerts.map(a => a.title).join(" • ")}
            </span>
            <Link href={`/requests/${activeAlerts[0].id}`} className="ml-auto underline underline-offset-2 hover:text-white/80 whitespace-nowrap">
              View latest
            </Link>
          </div>
        </div>
      )}

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
        {children}
      </main>

      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background pb-safe z-50">
        <div className="flex justify-around items-center h-16">
          <Link href="/" className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Home className="h-5 w-5" />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          <Link href="/requests" className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location === '/requests' ? 'text-primary' : 'text-muted-foreground'}`}>
            <List className="h-5 w-5" />
            <span className="text-[10px] font-medium">Browse</span>
          </Link>
          <Link href="/requests/new" className="flex flex-col items-center justify-center w-full h-full relative">
            <div className="absolute -top-4 bg-primary text-primary-foreground p-3 rounded-full shadow-lg">
              <PlusCircle className="h-6 w-6" />
            </div>
            <span className="text-[10px] font-medium mt-6 text-primary">Ask</span>
          </Link>
          <Link href={currentUser ? `/profile/${currentUser.id}` : '#'} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${location.startsWith('/profile') ? 'text-primary' : 'text-muted-foreground'}`}>
            <UserIcon className="h-5 w-5" />
            <span className="text-[10px] font-medium">Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
