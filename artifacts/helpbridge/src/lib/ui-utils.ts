import { Pill, Droplet, Car, BookOpen, Utensils, HelpCircle } from "lucide-react";
import { HelpRequestCategory, HelpRequestUrgency, HelpRequestStatus } from "@workspace/api-client-react";

export function getCategoryIcon(category: HelpRequestCategory) {
  switch (category) {
    case HelpRequestCategory.medicine: return Pill;
    case HelpRequestCategory.blood: return Droplet;
    case HelpRequestCategory.ride: return Car;
    case HelpRequestCategory.tutoring: return BookOpen;
    case HelpRequestCategory.food: return Utensils;
    case HelpRequestCategory.other:
    default: return HelpCircle;
  }
}

export function getUrgencyColor(urgency: HelpRequestUrgency) {
  switch (urgency) {
    case HelpRequestUrgency.low: return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
    case HelpRequestUrgency.medium: return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
    case HelpRequestUrgency.high: return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800";
    case HelpRequestUrgency.emergency: return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800 animate-pulse-emergency shadow-sm shadow-red-500/20";
    default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";
  }
}

export function getStatusColor(status: HelpRequestStatus) {
  switch (status) {
    case HelpRequestStatus.open: return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
    case HelpRequestStatus.accepted: return "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800";
    case HelpRequestStatus.completed: return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800";
    case HelpRequestStatus.cancelled: return "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700";
    default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";
  }
}

export function getUrgencyLabel(urgency: HelpRequestUrgency) {
  if (urgency === HelpRequestUrgency.emergency) return "EMERGENCY";
  return urgency.charAt(0).toUpperCase() + urgency.slice(1);
}

export function formatTimeAgo(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
