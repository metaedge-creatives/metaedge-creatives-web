import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, Sparkles, Zap, TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";

import heroSlideDev from "@/assets/hero-slide-dev-main.webp";
import heroSlideAi from "@/assets/hero-slide-ai-main.webp";
import heroSlideMarketing from "@/assets/images/hero-slide-marketing.webp";
import highLevelLogo from "@/assets/highlevel-logo.webp";

import { SiReact, SiNodedotjs, SiPhp, SiHtml5, SiJavascript, SiShopify, SiWordpress, SiWix, SiZapier, SiSalesforce, SiHubspot, SiFacebook, SiInstagram, SiGoogle, SiLinkedin, SiN8N, SiTypescript } from "react-icons/si";

const HighLevelIcon = () => <img src={highLevelLogo} alt="GoHighLevel" className="w-6 h-6 object-contain" />;

const slides = [
  {
    image: heroSlideDev,
    badge: "Full-Stack Excellence",
    highlight: "Custom Web",
    subtitle: "Development Solutions",
    description: "We build scalable, high-performance web applications tailored to your business needs using the latest modern technologies and enterprise-grade security.",
    stats: [
      { value: "99.9%", label: "Uptime Guaranteed", icon: Zap },
      { value: "10-Day", label: "Discovery Phase", icon: Sparkles },
      { value: "Weekly", label: "ROI Updates", icon: TrendingUp },
    ],
    platforms: [
      { icon: SiReact, name: "React", color: "#61DAFB", slug: "react" },
      { icon: SiTypescript, name: "TypeScript", color: "#3178C6", slug: "typescript" },
      { icon: SiNodedotjs, name: "Node.js", color: "#339933", slug: "nodejs" },
      { icon: SiPhp, name: "PHP", color: "#777BB4", slug: "php" },
      { icon: SiHtml5, name: "HTML5", color: "#E34F26", slug: "html5" },
      { icon: SiJavascript, name: "JavaScript", color: "#F7DF1E", slug: "javascript" },
      { icon: SiShopify, name: "Shopify", color: "#7AB55C", slug: "shopify" },
      { icon: SiWordpress, name: "WordPress", color: "#21759B", slug: "wordpress" },
      { icon: SiWix, name: "Wix", color: "#0C6EFC", slug: "wix" },
    ]
  },
  {
    image: heroSlideAi,
    badge: "Automation & Integration",
    highlight: "AI-Powered Tools",
    subtitle: "Automate & Scale",
    description: "Streamline your business with powerful automation platforms. Connect your tools, automate workflows, and manage customer relationships effortlessly.",
    stats: [
      { value: "340%", label: "Efficiency Boost", icon: TrendingUp },
      { value: "50+", label: "Integrations", icon: Zap },
      { value: "24/7", label: "Automation", icon: Sparkles },
    ],
    platforms: [
      { icon: SiN8N, name: "n8n", color: "#FF6D5A", slug: "n8n" },
      { icon: HighLevelIcon, name: "GoHighLevel", color: "#242424", slug: "gohighlevel" },
      { icon: SiZapier, name: "Zapier", color: "#FF4A00", slug: "zapier" },
      { icon: SiSalesforce, name: "Salesforce", color: "#00A1E0", slug: "salesforce" },
      { icon: SiHubspot, name: "HubSpot", color: "#FF7A59", slug: "hubspot" },
    ]
  },
  {
    image: heroSlideMarketing,
    badge: "ROI-Driven Growth",
    highlight: "Digital Marketing",
    subtitle: "That Scales Brands",
    description: "Dominate your niche with data-driven marketing strategies. From SEO and GEO to AI Automations, we craft experiences that resonate and convert.",
    stats: [
      { value: "220+", label: "Happy Clients", icon: Sparkles },
      { value: "252+", label: "Projects Completed", icon: Sparkles },
      { value: "90%", label: "Client Satisfaction", icon: TrendingUp },
      { value: "10+", label: "Years Experience", icon: Zap },
    ],
    platforms: [
      { icon: SiFacebook, name: "Facebook", color: "#1877F2", slug: "facebook" },
      { icon: SiInstagram, name: "Instagram", color: "#E4405F", slug: "instagram" },
      { icon: SiGoogle, name: "Google", color: "#4285F4", slug: "google" },
      { icon: SiLinkedin, name: "LinkedIn", color: "#0A66C2", slug: "linkedin" },
    ]
  }
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    slides.forEach((s, i) => {
      if (i === 0) return;
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlaying]);

  const nextSlide = useCallback(() => {
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[auto] lg:min-h-[84vh] flex items-center overflow-hidden bg-neutral-950 mt-16 sm:mt-24 mx-0 sm:mx-4 sm:rounded-[2.25rem] border border-white/10 shadow-[0_32px_90px_-30px_rgba(196,30,58,0.45)]"
    >
      {slides.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 z-0 transition-opacity duration-500 ease-out will-change-[opacity]"
          style={{ opacity: currentSlide === i ? 1 : 0 }}
          data-keep-hidden
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${s.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/95 via-neutral-950/85 to-neutral-950/70" />
        </div>
      ))}

      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(680px circle at 18% 22%, hsl(350 78% 50% / 0.22), transparent 60%), radial-gradient(560px circle at 88% 82%, hsl(350 78% 50% / 0.14), transparent 58%)",
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-12 top-0 z-[2] h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" aria-hidden />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left editorial column */}
          <div className="lg:col-span-7 text-left min-w-0">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 sm:py-2 rounded-full bg-white/10 border border-white/20 shadow-[0_1px_0_rgba(255,255,255,0.35)_inset] mb-5 sm:mb-6">
              <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
              <span className="text-xs sm:text-sm font-medium tracking-wide text-white">
                {slides[currentSlide].badge}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] tracking-tight mb-4 sm:mb-5">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-rose-400 to-primary">
                {slides[currentSlide].highlight}
              </span>
              <br />
              <span className="text-white/95">{slides[currentSlide].subtitle}</span>
            </h1>

            <p className="text-sm sm:text-lg text-white/75 max-w-xl leading-relaxed mb-6 sm:mb-8">
              {slides[currentSlide].description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5 mb-7 sm:mb-9">
              <Link href="/services">
                <Button className="glossy-cta no-default-hover-elevate no-default-active-elevate w-full sm:w-auto sm:min-w-[195px] h-12 rounded-full text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5" data-testid="button-explore-services">
                  <span className="flex items-center justify-center gap-2">
                    Explore Services
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>
              </Link>
              <a href="https://calendly.com/metaedgecreatives-info/30min" target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  className="no-default-hover-elevate no-default-active-elevate w-full sm:w-auto sm:min-w-[205px] h-12 rounded-full bg-white/10 border-white/25 text-white shadow-[0_1px_0_rgba(255,255,255,0.3)_inset] hover:bg-white/20 hover:-translate-y-0.5 transition-all duration-200"
                  data-testid="button-get-started"
                >
                  Book a Free Consultation
                </Button>
              </a>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={prevSlide}
                  className="no-default-hover-elevate no-default-active-elevate h-9 w-9 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20"
                  data-testid="button-hero-prev"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextSlide}
                  className="no-default-hover-elevate no-default-active-elevate h-9 w-9 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20"
                  data-testid="button-hero-next"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setCurrentSlide(index);
                    }}
                    aria-label={`Go to slide ${index + 1}`}
                    className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 ${
                      currentSlide === index ? "w-12 sm:w-14 bg-white/25" : "w-3 bg-white/25 hover:bg-white/45"
                    }`}
                    data-testid={`button-hero-indicator-${index}`}
                  >
                    {currentSlide === index && (
                      <span
                        key={`bar-${currentSlide}-${isAutoPlaying}`}
                        className={`absolute inset-0 rounded-full bg-gradient-to-r from-primary to-rose-400 ${isAutoPlaying ? "hero-progress" : ""}`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right glossy showcase card */}
          <div className="lg:col-span-5 min-w-0">
            <div className="glossy-dark relative rounded-3xl sm:rounded-[2rem] p-4 sm:p-6 overflow-hidden">
              <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" aria-hidden />

              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] mb-4 sm:mb-5 border border-white/15">
                <img
                  src={slides[currentSlide].image}
                  alt={slides[currentSlide].highlight}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
                  <span className="px-3 py-1 rounded-full bg-black/65 border border-white/15 font-medium">
                    MetaEdge Creatives
                  </span>
                  <span className="text-white/70">0{currentSlide + 1} / 0{slides.length}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 mb-4 sm:mb-5">
                {slides[currentSlide].stats.slice(0, 3).map((stat) => (
                  <div
                    key={stat.label}
                    data-no-gloss
                    className="hero-glass-stat rounded-2xl p-2.5 sm:p-3 text-center"
                  >
                    <stat.icon className="w-4 h-4 text-primary mx-auto mb-1" />
                    <div className="text-sm sm:text-lg font-bold text-white leading-tight">{stat.value}</div>
                    <div className="text-[10px] text-white/60 leading-tight mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-white/55 text-[10px] uppercase tracking-[0.18em] mb-2.5">
                  Core Platforms
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {slides[currentSlide].platforms.slice(0, 6).map((platform) => (
                    <Link key={platform.name} href={`/platforms/${platform.slug}`}>
                      <div className="p-2 sm:p-2.5 rounded-xl bg-white/8 border border-white/15 transition-transform duration-200 hover:-translate-y-1 hover:bg-white/16 hover:border-white/35 cursor-pointer">
                        <platform.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: platform.color }} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
