import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "digitalhub_rating_prompt";
const MIN_PROMPT_DELAY_MS = 2 * 60 * 1000;
const MAX_PROMPT_DELAY_MS = 5 * 60 * 1000;
const DISMISS_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours

interface PromptState {
  submitted: boolean;
  dismissedUntil?: number;
}

interface FeedbackPayload {
  rating: number;
  content: string;
  name?: string;
  role?: string;
}

export function RatingPrompt() {
  const [location] = useLocation();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [promptState, setPromptState] = useState<PromptState>({ submitted: false });
  const timerRef = useRef<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") {
      return;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PromptState;
        setPromptState(parsed);
      }
    } catch (error) {
      console.warn("Failed to parse rating prompt state:", error);
    }
  }, []);

  const persistState = (next: PromptState) => {
    setPromptState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  };

  useEffect(() => {
    if (!mounted) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const alreadySubmitted = promptState.submitted;
    const dismissed = promptState.dismissedUntil && promptState.dismissedUntil > Date.now();

    if (alreadySubmitted || dismissed || open) {
      return;
    }

    const randomDelay =
      MIN_PROMPT_DELAY_MS +
      Math.floor(Math.random() * (MAX_PROMPT_DELAY_MS - MIN_PROMPT_DELAY_MS));

    timerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, randomDelay);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [location, mounted, open, promptState]);

  const stars = useMemo(() => [1, 2, 3, 4, 5], []);

  const mutation = useMutation({
    mutationFn: async (payload: FeedbackPayload) => {
      const res = await fetch("/api/testimonials/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to submit feedback");
      }
      return res.json();
    },
    onSuccess: () => {
      persistState({ submitted: true });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
      toast({
        title: "Thank you!",
        description: "Your feedback helps us improve DigitalHub.",
      });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Unable to submit feedback",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setRating(null);
    setHoverRating(0);
    setContent("");
    setName("");
    setRole("");
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen && !promptState.submitted) {
      persistState({
        submitted: false,
        dismissedUntil: Date.now() + DISMISS_DURATION_MS,
      });
    }
    setOpen(nextOpen);
  };

  const handleSubmit = () => {
    if (!rating) {
      toast({
        title: "Select a rating",
        description: "Please let us know how we're doing.",
        variant: "destructive",
      });
      return;
    }

    if (content.trim().length < 10) {
      toast({
        title: "Feedback too short",
        description: "Please share at least 10 characters about your experience.",
        variant: "destructive",
      });
      return;
    }

    mutation.mutate({
      rating,
      content: content.trim(),
      name: name.trim() || undefined,
      role: role.trim() || undefined,
    });
  };

  if (!mounted) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Enjoying DigitalHub?</DialogTitle>
          <DialogDescription>
            We&apos;d love to hear what you think about our marketplace.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-center gap-2">
            {stars.map((value) => (
              <button
                key={value}
                type="button"
                className="p-2"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
              >
                <Star
                  className={`h-8 w-8 transition-colors ${
                    (hoverRating || rating || 0) >= value
                      ? "fill-orange-500 text-orange-500"
                      : "text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="testimonial-content">Tell us more</Label>
            <Textarea
              id="testimonial-content"
              placeholder="What do you like about browsing products on DigitalHub?"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              minLength={10}
              maxLength={600}
              rows={4}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="testimonial-name">Name (optional)</Label>
              <Input
                id="testimonial-name"
                placeholder="Your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="testimonial-role">Role (optional)</Label>
              <Input
                id="testimonial-role"
                placeholder="Designer, Developer..."
                value={role}
                onChange={(event) => setRole(event.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleClose(false)}
              disabled={mutation.isPending}
            >
              Maybe later
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="bg-orange-500 hover:bg-orange-600"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Submitting..." : "Share feedback"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

