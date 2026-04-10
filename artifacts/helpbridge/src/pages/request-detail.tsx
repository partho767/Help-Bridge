import { useState, useEffect, useRef } from "react";
import { 
  useGetHelpRequest, 
  useAcceptHelpRequest, 
  useUpdateHelpRequest,
  useDeleteHelpRequest,
  useListMessages,
  useCreateMessage,
  HelpRequestStatus,
  HelpRequestUrgency
} from "@workspace/api-client-react";
import { useCurrentUser } from "@/contexts/user-context";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  getCategoryIcon, 
  getUrgencyColor, 
  getStatusColor, 
  getUrgencyLabel, 
  formatTimeAgo 
} from "@/lib/ui-utils";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  User, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Trash2
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function RequestDetail({ params }: { params: { id: string } }) {
  const requestId = Number(params.id);
  const { currentUserId } = useCurrentUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messageContent, setMessageContent] = useState("");

  const { data: request, isLoading: requestLoading } = useGetHelpRequest(requestId, {
    query: { enabled: !!requestId }
  });

  const { data: messages, isLoading: messagesLoading } = useListMessages(requestId, {
    query: { 
      enabled: !!requestId,
      refetchInterval: 3000 // Poll every 3s
    }
  });

  const acceptMutation = useAcceptHelpRequest();
  const updateMutation = useUpdateHelpRequest();
  const deleteMutation = useDeleteHelpRequest();
  const messageMutation = useCreateMessage();

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (requestLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-4" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Request not found</h2>
        <p className="text-muted-foreground mt-2 mb-6">The request you're looking for doesn't exist or was removed.</p>
        <Link href="/requests">
          <Button>Browse Requests</Button>
        </Link>
      </div>
    );
  }

  const isRequester = request.requesterId === currentUserId;
  const isHelper = request.helperId === currentUserId;
  const canAccept = !isRequester && request.status === HelpRequestStatus.open;
  const canComplete = (isRequester || isHelper) && request.status === HelpRequestStatus.accepted;
  const canCancel = isRequester && (request.status === HelpRequestStatus.open || request.status === HelpRequestStatus.accepted);
  const canDelete = isRequester;

  const hasChatAccess = isRequester || isHelper || request.status === HelpRequestStatus.open;

  const Icon = getCategoryIcon(request.category);
  const isEmergency = request.urgency === HelpRequestUrgency.emergency;

  const handleAccept = () => {
    acceptMutation.mutate(
      { id: requestId, data: { helperId: currentUserId } },
      {
        onSuccess: (data) => {
          toast({ title: "Request Accepted", description: "Thank you for helping out!" });
          queryClient.invalidateQueries({ queryKey: ['/api/help-requests', requestId] });
        },
        onError: () => toast({ variant: "destructive", title: "Error", description: "Could not accept request." })
      }
    );
  };

  const handleStatusChange = (status: HelpRequestStatus) => {
    updateMutation.mutate(
      { id: requestId, data: { status } },
      {
        onSuccess: (data) => {
          toast({ title: "Status Updated", description: `Request marked as ${status}.` });
          queryClient.invalidateQueries({ queryKey: ['/api/help-requests', requestId] });
        },
        onError: () => toast({ variant: "destructive", title: "Error", description: "Could not update status." })
      }
    );
  };

  const handleDelete = () => {
    deleteMutation.mutate(
      { id: requestId },
      {
        onSuccess: () => {
          toast({ title: "Request Deleted", description: "Your request has been permanently removed." });
          navigate("/");
        },
        onError: () => toast({ variant: "destructive", title: "Error", description: "Could not delete the request." }),
      }
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim()) return;

    messageMutation.mutate(
      { 
        id: requestId, 
        data: { senderId: currentUserId, content: messageContent } 
      },
      {
        onSuccess: () => {
          setMessageContent("");
          queryClient.invalidateQueries({ queryKey: ['/api/help-requests', requestId, 'messages'] });
        },
        onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to send message." })
      }
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <Button 
        variant="ghost" 
        className="mb-6 -ml-4 text-muted-foreground hover:text-foreground"
        onClick={() => window.history.back()}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      {isEmergency && request.status === HelpRequestStatus.open && (
        <div className="bg-destructive text-destructive-foreground px-4 py-3 rounded-lg mb-6 flex items-center gap-3 animate-pulse-emergency shadow-lg shadow-destructive/20">
          <AlertTriangle className="h-6 w-6" />
          <div>
            <h3 className="font-bold text-lg">EMERGENCY REQUEST</h3>
            <p className="text-sm opacity-90">This person needs immediate assistance.</p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="outline" className={`border font-medium ${getUrgencyColor(request.urgency)}`}>
                  {getUrgencyLabel(request.urgency)}
                </Badge>
                <Badge variant="outline" className={`border font-medium ${getStatusColor(request.status)}`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1 font-normal">
                  <Icon className="h-3 w-3" />
                  {request.category.charAt(0).toUpperCase() + request.category.slice(1)}
                </Badge>
              </div>

              <h1 className="text-3xl font-bold tracking-tight mb-4">{request.title}</h1>
              
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground mb-8">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground">{request.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>Posted {formatTimeAgo(request.createdAt)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b border-border pb-2">Details</h3>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {request.description}
                </p>
              </div>
            </div>
            
            {(canAccept || canComplete || canCancel || canDelete) && (
              <div className="bg-muted/30 p-6 border-t border-border flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-3">
                  {canDelete && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Request
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this request?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently remove the request and all its messages. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep Request</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                          >
                            Yes, Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 ml-auto">
                  {canCancel && (
                    <Button
                      variant="outline"
                      className="text-muted-foreground hover:bg-muted"
                      onClick={() => handleStatusChange(HelpRequestStatus.cancelled)}
                      disabled={updateMutation.isPending}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancel Request
                    </Button>
                  )}
                  {canComplete && (
                    <Button
                      variant="default"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => handleStatusChange(HelpRequestStatus.completed)}
                      disabled={updateMutation.isPending}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Mark Completed
                    </Button>
                  )}
                  {canAccept && (
                    <Button
                      size="lg"
                      className={`font-semibold ${isEmergency ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' : ''}`}
                      onClick={handleAccept}
                      disabled={acceptMutation.isPending}
                    >
                      <CheckCircle2 className="h-5 w-5 mr-2" />
                      {acceptMutation.isPending ? "Accepting..." : "I Can Help"}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {hasChatAccess && (
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col h-[500px]">
              <div className="p-4 border-b border-border bg-muted/20 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Messages</h3>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <div className="flex justify-center p-4"><span className="animate-pulse">Loading messages...</span></div>
                ) : messages?.length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground">
                    <p>No messages yet.</p>
                    <p className="text-sm">Send a message to coordinate help.</p>
                  </div>
                ) : (
                  messages?.map((msg) => {
                    const isMe = msg.senderId === currentUserId;
                    return (
                      <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
                          <AvatarFallback className={isMe ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}>
                            {msg.senderName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
                          <span className="text-xs text-muted-foreground mb-1 px-1">
                            {msg.senderName} • {formatTimeAgo(msg.createdAt)}
                          </span>
                          <div className={`p-3 rounded-2xl ${isMe ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted rounded-tl-sm'}`}>
                            <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-border bg-background">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Textarea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Type a message..."
                    className="min-h-[44px] max-h-32 py-3 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="h-11 w-11 shrink-0" 
                    disabled={!messageContent.trim() || messageMutation.isPending}
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">Requester</h3>
              <div className="flex items-center gap-4">
                <Link href={`/profile/${request.requesterId}`}>
                  <Avatar className="h-12 w-12 border-2 border-primary/20 hover:border-primary transition-colors cursor-pointer">
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {request.requesterName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                <div>
                  <Link href={`/profile/${request.requesterId}`}>
                    <h4 className="font-semibold hover:text-primary transition-colors">{request.requesterName}</h4>
                  </Link>
                  {isRequester && <Badge variant="secondary" className="mt-1 text-[10px] uppercase">You</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>

          {request.helperId && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">Helper</h3>
                <div className="flex items-center gap-4">
                  <Link href={`/profile/${request.helperId}`}>
                    <Avatar className="h-12 w-12 border-2 border-emerald-500/20 hover:border-emerald-500 transition-colors cursor-pointer">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-lg">
                        {request.helperName?.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div>
                    <Link href={`/profile/${request.helperId}`}>
                      <h4 className="font-semibold hover:text-primary transition-colors">{request.helperName}</h4>
                    </Link>
                    {isHelper && <Badge variant="secondary" className="mt-1 text-[10px] uppercase bg-emerald-100 text-emerald-800 border-none">You</Badge>}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-primary font-semibold">
                <Heart className="h-5 w-5" />
                <h3>Safety First</h3>
              </div>
              <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-4">
                <li>Meet in well-lit, public places when possible.</li>
                <li>Verify the person's identity before handing over items.</li>
                <li>Do not share sensitive personal information (SSN, banking info).</li>
                <li>Trust your instincts. If something feels wrong, cancel the request.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Add a tiny stub Heart icon since I forgot to import it from lucide above
import { Heart } from "lucide-react";
