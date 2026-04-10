import { HelpRequest, HelpRequestStatus } from "@workspace/api-client-react";
import { Link } from "wouter";
import { getCategoryIcon, getUrgencyColor, getStatusColor, getUrgencyLabel, formatTimeAgo } from "@/lib/ui-utils";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";

export function RequestCard({ request }: { request: HelpRequest }) {
  const Icon = getCategoryIcon(request.category);
  const urgencyColor = getUrgencyColor(request.urgency);
  const statusColor = getStatusColor(request.status);
  
  return (
    <Link 
      href={`/requests/${request.id}`}
      className="group block bg-card hover:bg-accent/5 border border-card-border hover:border-primary/30 rounded-xl overflow-hidden transition-all duration-200 shadow-sm hover:shadow-md"
    >
      <div className="p-5 flex flex-col h-full gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className={`mt-1 p-2.5 rounded-lg flex-shrink-0 ${urgencyColor.split(' ')[0]} bg-opacity-20`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">
                {request.title}
              </h3>
              <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                {request.description}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`border font-medium ${urgencyColor}`}>
            {getUrgencyLabel(request.urgency)}
          </Badge>
          <Badge variant="outline" className={`border font-medium ${statusColor}`}>
            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
          </Badge>
          {request.status === HelpRequestStatus.accepted && request.helperName && (
            <Badge variant="secondary" className="font-normal text-xs">
              Helper: {request.helperName}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-border mt-2">
          <div className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate max-w-[120px]">{request.location}</span>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatTimeAgo(request.createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
