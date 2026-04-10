import { useGetUser, useListHelpRequests, HelpRequestStatus } from "@workspace/api-client-react";
import { RequestCard } from "@/components/request-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, HeartHandshake } from "lucide-react";

export default function UserProfile({ params }: { params: { id: string } }) {
  const userId = Number(params.id);
  
  const { data: user, isLoading: userLoading } = useGetUser(userId, {
    query: { enabled: !!userId }
  });

  // API doesn't support filtering by requesterId/helperId yet, 
  // so we'll fetch all and filter locally for demonstration. 
  // In a real app, the API would handle this pagination.
  const { data: allRequests, isLoading: requestsLoading } = useListHelpRequests();

  const userRequests = allRequests?.filter(r => r.requesterId === userId || r.helperId === userId) || [];
  
  const requestedList = userRequests.filter(r => r.requesterId === userId);
  const helpedList = userRequests.filter(r => r.helperId === userId);

  if (userLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">User not found</h2>
        <p className="text-muted-foreground mt-2">This user profile does not exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-10">
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/20 to-accent/20 z-0"></div>
        
        <Avatar className="h-28 w-28 border-4 border-background shadow-md z-10 relative">
          <AvatarImage src={user.avatarUrl || undefined} />
          <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
            {user.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="z-10 flex-1 text-center md:text-left pt-2 md:pt-4">
          <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-3 text-muted-foreground text-sm">
            {user.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <span>{user.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="z-10 bg-accent/10 border border-accent/20 p-4 rounded-xl text-center min-w-[140px]">
          <div className="flex items-center justify-center mb-1 text-accent">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div className="text-3xl font-bold text-accent">{user.helpCount}</div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground mt-1">Helps Given</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            Requested Help <Badge variant="secondary">{requestedList.length}</Badge>
          </h2>
          <div className="space-y-4">
            {requestsLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-[180px] w-full rounded-xl" />
              ))
            ) : requestedList.length === 0 ? (
              <div className="text-center p-8 border border-dashed rounded-xl bg-muted/20">
                <p className="text-muted-foreground text-sm">No requests made yet.</p>
              </div>
            ) : (
              requestedList.map(request => (
                <RequestCard key={request.id} request={request} />
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            Provided Help <Badge variant="secondary">{helpedList.length}</Badge>
          </h2>
          <div className="space-y-4">
            {requestsLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-[180px] w-full rounded-xl" />
              ))
            ) : helpedList.length === 0 ? (
              <div className="text-center p-8 border border-dashed rounded-xl bg-muted/20">
                <p className="text-muted-foreground text-sm">Hasn't provided help yet.</p>
              </div>
            ) : (
              helpedList.map(request => (
                <RequestCard key={request.id} request={request} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
