import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateHelpRequest, HelpRequestCategory, HelpRequestUrgency } from "@workspace/api-client-react";
import { useCurrentUser } from "@/contexts/user-context";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(1000),
  category: z.nativeEnum(HelpRequestCategory),
  urgency: z.nativeEnum(HelpRequestUrgency),
  location: z.string().min(3, "Location must be provided"),
});

export default function NewRequest() {
  const [, setLocation] = useLocation();
  const { currentUserId } = useCurrentUser();
  const { toast } = useToast();
  const createRequest = useCreateHelpRequest();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: HelpRequestCategory.other,
      urgency: HelpRequestUrgency.medium,
      location: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createRequest.mutate(
      {
        data: {
          ...values,
          requesterId: currentUserId,
        }
      },
      {
        onSuccess: (data) => {
          toast({
            title: "Request posted successfully",
            description: "Your community has been notified.",
          });
          setLocation(`/requests/${data.id}`);
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Failed to post request",
            description: "Please try again later.",
          });
        }
      }
    );
  };

  const isEmergency = form.watch("urgency") === HelpRequestUrgency.emergency;

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <Button 
        variant="ghost" 
        className="mb-6 -ml-4 text-muted-foreground hover:text-foreground"
        onClick={() => window.history.back()}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Ask for Help</h1>
        <p className="text-muted-foreground">Provide details so the community knows how to best assist you.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          {isEmergency && (
            <Alert variant="destructive" className="animate-pulse-emergency border-red-500 bg-red-50 dark:bg-red-950/20">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <AlertTitle className="text-red-800 dark:text-red-300 font-bold">Emergency Request</AlertTitle>
              <AlertDescription className="text-red-700 dark:text-red-400 mt-1">
                Please also call emergency services (911) if this is a life-threatening situation. This platform relies on community volunteers.
              </AlertDescription>
            </Alert>
          )}

          <div className="bg-card border border-border p-6 rounded-xl shadow-sm space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">What do you need help with?</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Need a ride to the doctor, Missing insulin" className="h-12 text-lg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={HelpRequestCategory.medicine}>Medicine</SelectItem>
                        <SelectItem value={HelpRequestCategory.blood}>Blood</SelectItem>
                        <SelectItem value={HelpRequestCategory.ride}>Ride</SelectItem>
                        <SelectItem value={HelpRequestCategory.food}>Food</SelectItem>
                        <SelectItem value={HelpRequestCategory.tutoring}>Tutoring</SelectItem>
                        <SelectItem value={HelpRequestCategory.other}>Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="urgency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Urgency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className={`h-11 ${field.value === HelpRequestUrgency.emergency ? 'border-destructive text-destructive font-semibold' : ''}`}>
                          <SelectValue placeholder="Select urgency level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={HelpRequestUrgency.low}>Low - Sometime this week</SelectItem>
                        <SelectItem value={HelpRequestUrgency.medium}>Medium - Next few days</SelectItem>
                        <SelectItem value={HelpRequestUrgency.high}>High - Today</SelectItem>
                        <SelectItem value={HelpRequestUrgency.emergency} className="text-destructive font-bold">EMERGENCY - Right Now</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 123 Main St, Apt 4B or 'Downtown Library'" className="h-11" {...field} />
                  </FormControl>
                  <FormDescription>Provide enough detail for someone to find you.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Explain what exactly you need, any special requirements, how to identify you, etc." 
                      className="min-h-[120px] resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => window.history.back()} disabled={createRequest.isPending}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              size="lg" 
              className={`min-w-[150px] ${isEmergency ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground animate-pulse-emergency' : ''}`}
              disabled={createRequest.isPending}
            >
              {createRequest.isPending ? "Posting..." : "Post Request"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
