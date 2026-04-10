import { useState } from "react";
import { useListHelpRequests, HelpRequestCategory, HelpRequestUrgency, HelpRequestStatus } from "@workspace/api-client-react";
import { RequestCard } from "@/components/request-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Filter, Search } from "lucide-react";
import { useLocation } from "wouter";

export default function BrowseRequests() {
  const [search] = useLocation();
  const urlParams = new URLSearchParams(search.split('?')[1]);
  
  const [status, setStatus] = useState<HelpRequestStatus | "all">((urlParams.get("status") as HelpRequestStatus) || "all");
  const [urgency, setUrgency] = useState<HelpRequestUrgency | "all">((urlParams.get("urgency") as HelpRequestUrgency) || "all");
  const [category, setCategory] = useState<HelpRequestCategory | "all">((urlParams.get("category") as HelpRequestCategory) || "all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: requests, isLoading } = useListHelpRequests({
    ...(status !== "all" ? { status } : {}),
    ...(urgency !== "all" ? { urgency } : {}),
    ...(category !== "all" ? { category } : {}),
  });

  const filteredRequests = requests?.filter(r => 
    searchTerm === "" || 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Browse Requests</h1>
        <p className="text-muted-foreground">Find people who need your help in the community.</p>
      </div>

      <div className="bg-card border border-border p-4 md:p-6 rounded-xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Filter className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-lg">Filter Requests</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Keywords, location..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(val: HelpRequestStatus | "all") => setStatus(val)}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Any Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Status</SelectItem>
                <SelectItem value={HelpRequestStatus.open}>Open</SelectItem>
                <SelectItem value={HelpRequestStatus.accepted}>Accepted</SelectItem>
                <SelectItem value={HelpRequestStatus.completed}>Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="urgency">Urgency</Label>
            <Select value={urgency} onValueChange={(val: HelpRequestUrgency | "all") => setUrgency(val)}>
              <SelectTrigger id="urgency">
                <SelectValue placeholder="Any Urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Urgency</SelectItem>
                <SelectItem value={HelpRequestUrgency.low}>Low</SelectItem>
                <SelectItem value={HelpRequestUrgency.medium}>Medium</SelectItem>
                <SelectItem value={HelpRequestUrgency.high}>High</SelectItem>
                <SelectItem value={HelpRequestUrgency.emergency}>Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(val: HelpRequestCategory | "all") => setCategory(val)}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Any Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Category</SelectItem>
                <SelectItem value={HelpRequestCategory.medicine}>Medicine</SelectItem>
                <SelectItem value={HelpRequestCategory.blood}>Blood</SelectItem>
                <SelectItem value={HelpRequestCategory.ride}>Ride</SelectItem>
                <SelectItem value={HelpRequestCategory.food}>Food</SelectItem>
                <SelectItem value={HelpRequestCategory.tutoring}>Tutoring</SelectItem>
                <SelectItem value={HelpRequestCategory.other}>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-[180px] w-full rounded-xl" />
          ))
        ) : filteredRequests?.length === 0 ? (
          <div className="text-center p-12 border border-dashed rounded-xl bg-muted/20">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No requests found</h3>
            <p className="text-muted-foreground mt-1">Try adjusting your filters to see more results.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRequests?.map(request => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
