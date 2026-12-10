import { motion } from "framer-motion";
import { ArrowUp, Mail, Phone, MapPin, Send, Sparkles } from "lucide-react";
import { SiLinkedin, SiInstagram, SiFacebook, SiTiktok, SiYoutube, SiX, SiPinterest, SiSnapchat, SiThreads } from "react-icons/si";
import type { IconType } from "react-icons";
import logoImage from "@/assets/logo-metaedge.webp";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "@/lib/wouter-compat";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useWebsiteConfig } from "@/hooks/use-website-config";
import { sendLead } from "@/lib/integrations";

const defaultFooterLinks = {
  services: [
    { name: "Web Development", href: "/services/web-development" },
    { name: "Custom CRM", href: "/services/custom-crm" },
    { name: "Mobile App Development", href: "/services/mobile-app-development" },
    { name: "AI Automation", href: "/services/ai-automation" },
    { name: "SEO and GEO", href: "/services/seo-and-geo" },
    { name: "Digital Marketing", href: "/services/digital-marketing" },
    { name: "Graphic Design", href: "/services/graphic-design" },
    { name: "Video Editing", href: "/services/video-editing" },
    { name: "UI/UX Design", href: "/services/ui-ux-design" },
    { name: "LLC Services", href: "/services/llc-services" },
  ],
  company: [
    { name: "About Us", href: "/about" },
    { name: "Testimonials", href: "/about/testimonials" },
    { name: "Our Work", href: "/portfolio" },
    { name: "Blog", href: "/blog" },
    { name: "Careers", href: "/careers" },
    { name: "FAQs", href: "/faqs" },
    { name: "Contact", href: "/contact" },
  ],
  legal: [
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms of Service", href: "/terms-of-service" },
    { name: "Workspace Policy", href: "/workspace-policy" },
  ],
};

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { get } = useSiteSettings();
  const { data: config } = useWebsiteConfig();
  const contact = (key: "email" | "phone" | "address") => config?.footer[key] || get(key);
  const footerLinks = {
    ...defaultFooterLinks,
    services: config?.menus.footerServices?.filter(i => i.visible) ?? defaultFooterLinks.services,
    legal: config?.menus.footerLegal?.filter(i => i.visible) ?? defaultFooterLinks.legal,
    company: config?.menus.footerCompany?.filter(i => i.visible) ?? defaultFooterLinks.company,
  };

  const allSocialPlatforms: { key: string; icon: IconType; label: string }[] = [
    { key: "facebook", icon: SiFacebook, label: "Facebook" },
    { key: "instagram", icon: SiInstagram, label: "Instagram" },
    { key: "linkedin", icon: SiLinkedin, label: "LinkedIn" },
    { key: "tiktok", icon: SiTiktok, label: "TikTok" },
    { key: "youtube", icon: SiYoutube, label: "YouTube" },
    { key: "twitter", icon: SiX, label: "X" },
    { key: "pinterest", icon: SiPinterest, label: "Pinterest" },
    { key: "snapchat", icon: SiSnapchat, label: "Snapchat" },
    { key: "threads", icon: SiThreads, label: "Threads" },
  ];

  const socialLinks = allSocialPlatforms
    .map((s) => ({ ...s, href: config?.footer.socials[s.key] ?? get(s.key) }))
    .filter((s) => s.href && s.href.trim() !== "");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      await sendLead({ email, message: "Newsletter subscription (website footer)" }, "newsletter");
      toast({ title: "Subscribed!", description: "You've been subscribed to our newsletter." });
      setEmail("");
    } catch (err) {
      toast({ title: "Oops!", description: err instanceof Error ? err.message : "Failed to subscribe. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="relative text-white selection:bg-white selection:text-[#C41E3A] overflow-hidden">
      {/* Main Footer */}
      <div className="relative overflow-hidden rounded-t-[2.5rem] sm:rounded-t-[3.5rem] pt-14 sm:pt-20 bg-[linear-gradient(160deg,#C41E3A_0%,#A8182F_45%,#7E1024_100%)] shadow-[0_-20px_60px_-30px_hsl(350_78%_42%/0.45)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/[0.14] to-transparent" aria-hidden />
        <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-rose-300/20 blur-[120px]" aria-hidden />
        <div className="pointer-events-none absolute -right-32 bottom-10 h-[480px] w-[480px] rounded-full bg-white/10 blur-[110px]" aria-hidden />
        {/* Subtle geometric pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='0.5'%3E%3Cpath d='M0 0l40 40L0 80z'/%3E%3Cpath d='M80 0L40 40l40 40z'/%3E%3C/g%3E%3C/svg%3E")`
          }}
        />

        {/* Soft radial glow accents - white/warm only, no black */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[100px] pointer-events-none" />

        {/* Newsletter Banner */}
        {config?.footer.showNewsletter !== false && <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="relative mb-16 rounded-[2rem] border border-white/30 bg-gradient-to-br from-white/[0.22] to-white/[0.06] backdrop-blur-xl p-8 md:p-10 shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_30px_60px_-30px_rgb(0_0_0/0.4)]"
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-white/80" />
                  <span className="text-xs font-bold tracking-[0.25em] uppercase text-white/75">Stay Connected</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">{config?.footer.newsletterTitle ?? "Get the Latest Insights"}</h3>
                <p className="text-white/75 text-sm max-w-md">{config?.footer.newsletterText ?? "Join our exclusive list to receive digital trends, case studies, and agency updates directly to your inbox."}</p>
              </div>
              <form onSubmit={handleNewsletterSubmit} className="flex-shrink-0 w-full md:w-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full md:w-72 h-12 px-5 bg-white/10 border border-white/15 rounded-xl text-white placeholder:text-white/50 text-sm focus:outline-none focus:border-white/40 transition-colors backdrop-blur-sm"
                    required
                    data-testid="input-newsletter-email"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-12 px-6 bg-white text-[#C41E3A] font-bold text-sm rounded-xl transition-all hover:bg-white/90 active:scale-[0.97] disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                    data-testid="button-newsletter-submit"
                  >
                    <Send className="w-4 h-4" />
                    {config?.footer.newsletterButton ?? "Subscribe"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>

        }
        {/* Main Content Grid */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3 mb-6" data-testid="footer-logo-container">
                <div className="relative w-12 h-12 p-1.5 bg-white rounded-xl overflow-hidden">
                  <img
                    src={config?.footer.logo || logoImage}
                    alt="MetaEdge Creatives"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="text-xl font-bold text-white tracking-tight">
                    MetaEdge
                  </span>
                  <span className="block text-[10px] text-white/70 tracking-[0.25em] uppercase font-semibold">
                    Creatives
                  </span>
                </div>
              </div>

              <p className="text-white/80 mb-8 max-w-xs leading-relaxed text-[15px]" data-testid="text-footer-description">
                {config?.footer.about ?? "Innovate, Create, Elevate. We transform bold ideas into exceptional digital experiences that drive growth."}
              </p>

              {/* Contact Info */}
              <div className="space-y-4 mb-8">
                <a
                  href={`mailto:${contact("email")}`}
                  className="flex items-center gap-3 text-white/75 hover:text-white transition-colors group"
                  data-testid="link-footer-email"
                >
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.08] border border-white/10 group-hover:border-white/25 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{contact("email")}</span>
                </a>
                <a
                  href={`tel:${contact("phone").replace(/[\s()-]/g, "")}`}
                  className="flex items-center gap-3 text-white/75 hover:text-white transition-colors group"
                  data-testid="link-footer-phone"
                >
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.08] border border-white/10 group-hover:border-white/25 transition-colors">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{contact("phone")}</span>
                </a>
                <div className="flex items-start gap-3 text-white/75">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.08] border border-white/10 flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-sm leading-relaxed pt-1.5">{contact("address")}</span>
                </div>
              </div>

              {/* Social Links - only show when at least one link exists */}
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-3 flex-wrap">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.08] text-white/75 hover:bg-white hover:text-[#C41E3A] border border-white/10 hover:border-white transition-all duration-300 active:scale-95"
                      aria-label={social.label}
                      data-testid={`link-social-${social.label.toLowerCase()}`}
                    >
                      <social.icon className="w-[18px] h-[18px]" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Services Column */}
            <div className="lg:col-span-3" data-testid="section-footer-services">
              <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white/60 mb-6" data-testid="heading-footer-services">{config?.footer.servicesTitle ?? "Services"}</h4>
              <ul className="space-y-3">
                {footerLinks.services.map((link, index) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/75 hover:text-white transition-colors inline-flex items-center gap-1 group"
                      data-testid={`link-footer-service-${index}`}
                    >
                      <span className="w-0 group-hover:w-3 h-px bg-white transition-all duration-300" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Column */}
            <div className="lg:col-span-2" data-testid="section-footer-company">
              <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white/60 mb-6" data-testid="heading-footer-company">{config?.footer.companyTitle ?? "Company"}</h4>
              <ul className="space-y-3">
                {footerLinks.company.map((link, index) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/75 hover:text-white transition-colors inline-flex items-center gap-1 group"
                      data-testid={`link-footer-company-${index}`}
                    >
                      <span className="w-0 group-hover:w-3 h-px bg-white transition-all duration-300" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Column */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white/60 mb-6">{config?.footer.legalTitle ?? "Legal"}</h4>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/75 hover:text-white transition-colors inline-flex items-center gap-1 group"
                    >
                      <span className="w-0 group-hover:w-3 h-px bg-white transition-all duration-300" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Glossy brand wordmark */}
        <div className="pointer-events-none relative z-0 select-none overflow-hidden px-4" aria-hidden>
          <p className="mx-auto max-w-7xl text-center whitespace-nowrap text-[10vw] font-black leading-[0.85] tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white/35 to-white/0 lg:text-[8.5rem]">
            MetaEdge Creatives
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 border-t border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-white/55" data-testid="text-footer-copyright">
                © {new Date().getFullYear()} {config?.footer.copyright ?? "MetaEdge Creatives. All rights reserved."}
              </p>

              <button
                onClick={scrollToTop}
                className="group flex items-center gap-2 text-xs text-white/55 hover:text-white transition-all"
                data-testid="button-scroll-to-top"
              >
                Back to top
                <span className="w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.08] border border-white/10 group-hover:bg-white group-hover:text-[#C41E3A] group-hover:border-white transition-all duration-300">
                  <ArrowUp className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}