import { useState } from "react";
import { SiWhatsapp } from "react-icons/si";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { sendLead } from "@/lib/integrations";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactMessageSchema, type InsertContactMessage } from "@/shared/schema";
import { usePageMeta } from "@/hooks/use-page-meta";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const contactInfo = [
  {
    icon: SiWhatsapp,
    title: "WhatsApp",
    value: "+1 (307) 310-7196",
    link: "https://wa.me/13073107196",
    description: "Fastest response for quick questions",
  },
  {
    icon: Phone,
    title: "Phone",
    value: "+1 (307) 310-7196",
    link: "tel:+13073107196",
    description: "Mon – Fri, 9:00 AM – 6:00 PM MST",
  },
  {
    icon: Mail,
    title: "Email",
    value: "info@metaedgecreatives.com",
    link: "mailto:info@metaedgecreatives.com",
    description: "We reply within 24 hours",
  },
  {
    icon: MapPin,
    title: "Office",
    value: "312 W 2nd St Unit #A8985",
    subvalue: "Casper, WY 82601",
    link: "https://maps.google.com/?q=312+W+2nd+St+Casper+WY+82601",
    description: "United States",
  },
];

const projectTopics = [
  "Web Development",
  "AI Automation",
  "Digital Marketing",
  "UI/UX Design",
  "Custom CRM",
  "LLC Services",
];

export default function ContactPage() {
  usePageMeta("contact");
  const { toast } = useToast();
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<InsertContactMessage>({
    resolver: zodResolver(insertContactMessageSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      subject: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: InsertContactMessage) => {
      const message = data.subject ? `Subject: ${data.subject}\n\n${data.message}` : data.message;
      await sendLead({
        name: data.name,
        email: data.email,
        phone: data.phone ?? "",
        company: data.company ?? "",
        message,
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      toast({
        title: "Message Sent!",
        description: "Thank you for reaching out. We'll get back to you within 24 hours.",
      });
      form.reset();
      setSelectedTopic("");
    },
    onError: (err: Error) => {
      toast({
        title: "Something went wrong",
        description: err.message || "Please try again or contact us directly via email.",
        variant: "destructive",
      });
    },
  });

  const pickTopic = (topic: string) => {
    setSelectedTopic(topic);
    form.setValue("subject", `${topic} Inquiry`, { shouldDirty: true });
  };

  return (
    <div className="relative pt-16 sm:pt-24 overflow-x-clip">
      {/* Glossy Dark Hero */}
      <section className="relative mx-0 sm:mx-4 sm:rounded-[2.25rem] overflow-hidden bg-neutral-950 border border-white/10 shadow-[0_32px_90px_-30px_rgba(196,30,58,0.4)]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(640px circle at 18% 20%, hsl(350 78% 50% / 0.22), transparent 60%), radial-gradient(520px circle at 84% 80%, hsl(350 78% 50% / 0.14), transparent 58%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium mb-5 bg-white/10 border border-white/20 text-white">
              <Sparkles className="w-4 h-4 text-primary" />
              Get In Touch
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 leading-[1.08] tracking-tight">
              Let's Build Something{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-rose-400 to-primary">
                Extraordinary
              </span>
            </h1>
            <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-2xl">
              Tell us about your project, timeline, or goals. Our team responds within 24 hours with a tailored plan — no obligation.
            </p>
          </div>
        </div>
      </section>

      {/* Direct Channels Strip */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {contactInfo.map((item, idx) => (
              <a
                key={item.title}
                href={item.link}
                target={item.link.startsWith("http") ? "_blank" : undefined}
                rel={item.link.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group glossy-surface p-5 sm:p-6 rounded-3xl transition-all duration-300 hover:-translate-y-1 block min-w-0"
                data-testid={`contact-card-${idx}`}
              >
                <div className="p-3 rounded-2xl bg-primary/10 w-fit mb-4 group-hover:bg-primary/15 transition-colors">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-1">{item.title}</h3>
                <p className="text-sm sm:text-base font-bold text-foreground break-words group-hover:text-primary transition-colors">
                  {item.value}
                </p>
                {item.subvalue && (
                  <p className="text-sm font-medium text-foreground">{item.subvalue}</p>
                )}
                {item.description && (
                  <p className="text-xs text-muted-foreground mt-1.5">{item.description}</p>
                )}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Project Brief & Consultation */}
      <section className="py-8 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Form */}
            <div className="lg:col-span-7 glossy-surface rounded-3xl p-6 sm:p-8 lg:p-10">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">Send Us a Message</h2>
                <p className="text-sm text-muted-foreground">
                  Select a topic to get started or fill out the form below.
                </p>
              </div>

              {/* Quick Topic Pills */}
              <div className="flex flex-wrap gap-2 mb-7">
                {projectTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => pickTopic(topic)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                      selectedTopic === topic
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-muted/70 text-foreground hover:bg-muted"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {submitted && (
                <div className="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Message received!</p>
                    <p className="text-xs text-muted-foreground">
                      Our team has your inquiry and will reply within 24 hours.
                    </p>
                  </div>
                </div>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => contactMutation.mutate(data))} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="h-11 rounded-xl" {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john@company.com" className="h-11 rounded-xl" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 000-0000" className="h-11 rounded-xl" {...field} value={field.value ?? ""} data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Company" className="h-11 rounded-xl" {...field} value={field.value ?? ""} data-testid="input-company" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject *</FormLabel>
                        <FormControl>
                        <Input placeholder="How can we help?" className="h-11 rounded-xl" {...field} value={field.value ?? ""} data-testid="input-subject" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Details *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Tell us about your goals, timeline, and what you'd like to build..."
                            className="min-h-[130px] rounded-xl resize-none"
                            {...field}
                            data-testid="input-message"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={contactMutation.isPending}
                    className="glossy-cta no-default-hover-elevate no-default-active-elevate w-full sm:w-auto h-12 px-8 rounded-full text-primary-foreground"
                    data-testid="button-submit-contact"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {contactMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Form>
            </div>

            {/* Right Sidebar: Instant Call Booking + Guarantees */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glossy-surface rounded-3xl p-6 sm:p-8 text-foreground">
                <div className="p-3 rounded-2xl bg-primary/20 w-fit mb-5">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Prefer a Live Call?</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  Book a free 30-minute strategy session directly with our specialists. We'll map out your roadmap and answer every question live.
                </p>
                <a
                  href="https://calendly.com/metaedgecreatives-info/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="glossy-cta no-default-hover-elevate no-default-active-elevate w-full h-12 rounded-full text-primary-foreground">
                    Book a Free 30-Min Call
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>

              <div className="glossy-surface rounded-3xl p-6 sm:p-8 space-y-5">
                <h3 className="text-lg font-bold">What Happens Next</h3>
                {[
                  { icon: Clock, title: "24-Hour Response", desc: "A dedicated strategist reviews your brief and replies within one business day." },
                  { icon: Sparkles, title: "Tailored Proposal", desc: "We outline scope, timeline, and recommendations built around your goals." },
                  { icon: ShieldCheck, title: "Zero Obligation", desc: "Transparent advice first — we only move forward when it's a clear fit." },
                ].map((step) => (
                  <div key={step.title} className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                      <step.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{step.title}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}