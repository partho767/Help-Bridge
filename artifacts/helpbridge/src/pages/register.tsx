import { useState } from "react";
import { useCreateUser } from "@workspace/api-client-react";
import { useCurrentUser } from "@/contexts/user-context";
import { useLocation } from "wouter";
import { HeartHandshake, User, Mail, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const { setCurrentUserId } = useCurrentUser();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const createUser = useCreateUser();

  const [form, setForm] = useState({ name: "", email: "", location: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Your name is required.";
    if (!form.email.trim()) newErrors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = "Enter a valid email address.";
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    createUser.mutate(
      { data: { name: form.name.trim(), email: form.email.trim().toLowerCase(), location: form.location.trim() || null } },
      {
        onSuccess: (user) => {
          setCurrentUserId(user.id);
          toast({ title: "Welcome to HelpBridge!", description: `Your profile has been created, ${user.name}.` });
          navigate("/");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Could not create profile",
            description: "An account with that email may already exist. Try a different email.",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <HeartHandshake className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Join HelpBridge</h1>
          <p className="mt-2 text-muted-foreground">
            Create your profile to start giving and receiving help in your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g. Sarah Ahmed"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              Email Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="sarah@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              Neighborhood / Area
              <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="location"
              placeholder="e.g. Downtown, Springfield"
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">Helps nearby people find your requests.</p>
          </div>

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold gap-2"
            disabled={createUser.isPending}
          >
            {createUser.isPending ? "Creating your profile..." : (
              <>
                Create My Profile
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By joining, you agree to treat every community member with kindness and respect.
        </p>
      </div>
    </div>
  );
}
