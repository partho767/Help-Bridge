import { useGetStatsSummary, useGetRecentActivity, useListHelpRequests, HelpRequestCategory } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Pill, Droplet, Car, BookOpen, Utensils, HelpCircle, Activity, Heart, CheckCircle2, AlertTriangle, Users } from "lucide-react";
import { RequestCard } from "@/components/request-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetStatsSummary();
  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity({ limit: 5 });
  const { data: openRequests, isLoading: requestsLoading } = useListHelpRequests(
    { status: "open", limit: 10 },
    { query: { refetchInterval: 10000 } }
  );

  const categories = [
    { id: HelpRequestCategory.medicine, label: "Medicine", icon: Pill, color: "text-blue-500 bg-blue-100 dark:bg-blue-900/30" },
    { id: HelpRequestCategory.blood, label: "Blood", icon: Droplet, color: "text-red-500 bg-red-100 dark:bg-red-900/30" },
    { id: HelpRequestCategory.ride, label: "Ride", icon: Car, color: "text-amber-500 bg-amber-100 dark:bg-amber-900/30" },
    { id: HelpRequestCategory.food, label: "Food", icon: Utensils, color: "text-green-500 bg-green-100 dark:bg-green-900/30" },
    { id: HelpRequestCategory.tutoring, label: "Tutoring", icon: BookOpen, color: "text-purple-500 bg-purple-100 dark:bg-purple-900/30" },
    { id: HelpRequestCategory.other, label: "Other", icon: HelpCircle, color: "text-gray-500 bg-gray-100 dark:bg-gray-800" },
  ];

  return (
    <div className="space-y-8 pb-10">
      <section>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Community Dashboard</h1>
        <p className="text-muted-foreground">Here's what's happening in your neighborhood right now.</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-7 w-[60px]" /> : <div className="text-2xl font-bold">{stats?.totalRequests || 0}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Helpers Ready</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-7 w-[60px]" /> : <div className="text-2xl font-bold">{stats?.totalHelpers || 0}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-7 w-[60px]" /> : <div className="text-2xl font-bold text-emerald-500">{stats?.completedRequests || 0}</div>}
            </CardContent>
          </Card>
          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-destructive">Emergencies</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-7 w-[60px]" /> : <div className="text-2xl font-bold text-destructive">{stats?.emergencyRequests || 0}</div>}
            </CardContent>
          </Card>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold tracking-tight">Need help?</h2>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/requests?category=${cat.id}`}>
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-card hover:bg-accent/5 hover:border-primary/30 transition-all cursor-pointer group h-full">
                <div className={`p-3 rounded-full ${cat.color} mb-3 group-hover:scale-110 transition-transform`}>
                  <cat.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium">{cat.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-8">
        <section className="md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold tracking-tight">Open Requests</h2>
            <Link href="/requests">
              <Button variant="ghost" size="sm">View all</Button>
            </Link>
          </div>
          
          <div className="space-y-4">
            {requestsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[180px] w-full rounded-xl" />
              ))
            ) : openRequests?.length === 0 ? (
              <div className="text-center p-8 border border-dashed rounded-xl bg-muted/20">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium">All caught up!</h3>
                <p className="text-muted-foreground mt-1">There are no open requests right now.</p>
              </div>
            ) : (
              openRequests?.map(request => (
                <RequestCard key={request.id} request={request} />
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold tracking-tight mb-4">Recent Activity</h2>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {activityLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 flex gap-3">
                      <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
                      <div className="space-y-2 w-full">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                  ))
                ) : recentActivity?.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No recent activity
                  </div>
                ) : (
                  recentActivity?.map((activity, i) => (
                    <div key={i} className="p-4 text-sm hover:bg-muted/50 transition-colors">
                      <p className="line-clamp-2">
                        <span className="font-medium">{activity.user}</span> {activity.action} <span className="font-medium">"{activity.target}"</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
