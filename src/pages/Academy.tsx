import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight, Sparkles, Zap, TrendingUp, CheckCircle2, Star,
  BookOpen, Lightbulb, Target, Users, Clock, Award, Play,
  ChevronDown, Brain, Rocket, DollarSign, Globe, Palette,
  Video, Code, BarChart3, Bot, GraduationCap, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import AnimatedCounter from "@/components/AnimatedCounter";
import LearningPath from "@/components/academy/LearningPath";

const galleryImages = [
  { src: "/images/academy/ai-creative-1.jpg", alt: "AI-powered creative tools in action" },
  { src: "/images/academy/ai-creative-2.jpg", alt: "Team leveraging AI technology" },
  { src: "/images/academy/ai-creative-3.jpg", alt: "Digital marketing automation" },
  { src: "/images/academy/ai-creative-4.jpg", alt: "Human-AI collaboration" },
  { src: "/images/academy/ai-creative-5.jpg", alt: "Freelancer building with AI" },
  { src: "/images/academy/ai-creative-6.jpg", alt: "AI neural network visualization" },
];

const courseModules = [
  {
    icon: Bot,
    title: "AI Foundations & Prompt Engineering",
    description: "Master the fundamentals of AI tools. Learn to craft prompts that generate exactly what you need — from copy to code to visuals."
  },
  {
    icon: Globe,
    title: "AI-Powered Web Development",
    description: "Build stunning websites in hours, not weeks. Use AI to generate layouts, write code, and deploy professional sites."
  },
  {
    icon: Palette,
    title: "AI Graphic Design & Branding",
    description: "Create logos, social media graphics, brand kits and marketing materials using AI design tools — no design skills required."
  },
  {
    icon: Video,
    title: "AI Video Editing & Content",
    description: "Produce professional videos with AI. From scriptwriting to editing, thumbnails to subtitles — automate the entire workflow."
  },
  {
    icon: BarChart3,
    title: "AI Digital Marketing & SEO",
    description: "Automate your marketing campaigns, optimize SEO with AI insights, and generate high-converting ad copy at scale."
  },
  {
    icon: Code,
    title: "AI Automation & CRM Integration",
    description: "Connect your tools, automate repetitive tasks, and build custom CRM workflows that run your business on autopilot."
  },
];

const whoIsItFor = [
  { icon: Users, text: "Business owners who want to cut costs and scale faster with AI" },
  { icon: Rocket, text: "Freelancers looking to 10x their output and take on more clients" },
  { icon: GraduationCap, text: "Students & career changers who want future-proof digital skills" },
  { icon: Palette, text: "Creatives wanting to supercharge design, video and content workflows" },
  { icon: Globe, text: "Marketers looking to automate campaigns and boost ROI with AI" },
  { icon: Code, text: "Aspiring developers who want to build apps and sites using AI tools" },
  { icon: DollarSign, text: "Entrepreneurs looking to start an AI-powered service agency" },
  { icon: Brain, text: "Anyone curious about AI who wants practical, real-world skills" },
];

const howItWorks = [
  {
    step: "01",
    title: "Enroll & Get Instant Access",
    description: "Sign up and immediately access the full course library, resources, templates, and our private community."
  },
  {
    step: "02",
    title: "Learn at Your Own Pace",
    description: "Watch structured video lessons, follow step-by-step guides, and practice with real-world projects and assignments."
  },
  {
    step: "03",
    title: "Build Your Portfolio",
    description: "Apply what you learn to create real projects — websites, graphics, videos, marketing campaigns — that showcase your skills."
  },
  {
    step: "04",
    title: "Start Earning With AI",
    description: "Launch your freelance career or grow your business using the AI skills and workflows you've mastered."
  },
];

const faqs = [
  {
    q: "Do I need any prior experience with AI or coding?",
    a: "Not at all! This course is designed for complete beginners. We start from the fundamentals and progressively build up to advanced techniques. If you can use a computer and browse the internet, you can learn AI."
  },
  {
    q: "How long do I have access to the course?",
    a: "You get lifetime access to all course materials, future updates, and our private community. Learn at your own pace — there's no expiration."
  },
  {
    q: "What AI tools will I learn to use?",
    a: "You'll master industry-leading tools including ChatGPT, Midjourney, DALL-E, Canva AI, Runway, n8n, and many more. We cover 30+ AI tools across web development, design, video, marketing, and automation."
  },
  {
    q: "Can I really make money with these skills?",
    a: "Absolutely. Our graduates are building websites for $2,000-$5,000, creating brand packages for $1,000+, and running marketing campaigns for $1,500/month — all using AI tools to deliver faster than traditional methods."
  },
  {
    q: "Is there a refund policy?",
    a: "Yes, we offer a 30-day money-back guarantee. If the course doesn't meet your expectations, contact our support team for a full refund — no questions asked."
  },
  {
    q: "Do I get any certification?",
    a: "Yes! Upon completion, you'll receive an official MetaEdge Creatives Academy certificate that you can add to your LinkedIn profile and portfolio."
  },
];

const testimonials = [
  {
    name: "Ahmed R.",
    role: "Freelance Designer",
    text: "Before this course, I spent 8 hours on a single social media design. Now I produce entire brand packages in under 2 hours using AI. My income has tripled.",
    rating: 5
  },
  {
    name: "Sarah K.",
    role: "Small Business Owner",
    text: "I had zero technical skills. After completing the academy, I built my own website, automated my email marketing, and saved $3,000/month on outsourcing.",
    rating: 5
  },
  {
    name: "Michael T.",
    role: "Marketing Manager",
    text: "The AI marketing module alone was worth the entire investment. We reduced our content production time by 70% and our campaigns are performing better than ever.",
    rating: 5
  },
];

function FadeInSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FAQItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.details
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group border border-gray-200 rounded-xl overflow-hidden"
      data-testid={`faq-item-${index}`}
    >
      <summary className="flex items-center justify-between cursor-pointer px-6 py-5 bg-white hover:bg-gray-50 transition-colors">
        <span className="font-semibold text-gray-900 text-left pr-4">{faq.q}</span>
        <ChevronDown className="w-5 h-5 text-primary flex-shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-6 pb-5 pt-2 text-gray-600 leading-relaxed bg-gray-50/50">
        {faq.a}
      </div>
    </motion.details>
  );
}

export default function Academy() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });

  return (
    <div className="min-h-screen">
      <section ref={heroRef} className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a10] via-[#2d0a15] to-[#0d0a1a]" />
        <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="aurora-orb top-[10%] left-[10%] w-96 h-96 bg-primary/40" />
        <div className="aurora-orb bottom-[5%] right-[10%] w-80 h-80 bg-primary/30" style={{ animationDelay: "-5s" }} />
        <div className="aurora-orb top-[40%] right-[35%] w-64 h-64 bg-primary/20" style={{ animationDelay: "-9s" }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">MetaEdge Creatives Academy</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight"
            data-testid="heading-academy-hero"
          >
            Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C41E3A] to-[#ff6b81]">AI-Powered</span>
            <br />
            Digital Skills
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed"
            data-testid="text-academy-hero-description"
          >
            Learn to build websites, create stunning graphics, edit professional videos,
            automate marketing, and run an entire digital agency — all powered by AI.
            No experience needed.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <Link href="/contact">
              <Button
                size="lg"
                data-testid="button-academy-enroll"
                className="hover-elevate active-elevate-2 min-w-[220px] text-base py-6 bg-gradient-to-r from-[#C41E3A] to-[#e63950] hover:from-[#A3182F] hover:to-[#C41E3A]"
              >
                <span className="flex items-center gap-2">
                  Enroll Now
                  <ArrowRight className="w-5 h-5" />
                </span>
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="hover-elevate min-w-[220px] text-base py-6 border-white/20 text-white hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  See How It Works
                </span>
              </Button>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={heroInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-sm text-gray-400"
          >
            <span className="flex items-center gap-2" data-testid="text-academy-stat-1">
              <Users className="w-4 h-4 text-primary" />
              <AnimatedCounter value={500} suffix="+" duration={2000} /> Students Enrolled
            </span>
            <span className="flex items-center gap-2" data-testid="text-academy-stat-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <AnimatedCounter value={30} suffix="+" duration={1500} /> AI Tools Covered
            </span>
            <span className="flex items-center gap-2" data-testid="text-academy-stat-3">
              <Award className="w-4 h-4 text-primary" />
              Lifetime Access
            </span>
          </motion.div>
        </div>
      </section>

      <LearningPath modules={courseModules} />

      <section className="py-20 sm:py-28 bg-white relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              The Digital Revolution
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6" data-testid="heading-ai-shift">
              The AI Wealth Shift is{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">Happening Now</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              AI is transforming every industry. Businesses that adopt AI tools are outperforming competitors by 3-5x.
              The question isn't whether AI will change your career — it's whether you'll be ready when it does.
              Those who learn to leverage AI today will dominate tomorrow's market.
            </p>
          </FadeInSection>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryImages.map((img, i) => (
              <FadeInSection key={i} delay={i * 0.08}>
                <div className="relative group overflow-hidden rounded-2xl aspect-[4/3] bg-gray-100">
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <p className="absolute bottom-3 left-3 right-3 text-white text-xs sm:text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {img.alt}
                  </p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a10] via-[#2d0a15] to-[#0d0a1a]" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[150px]" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6">
              <BookOpen className="w-4 h-4" />
              Course Curriculum
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6" data-testid="heading-course-modules">
              Everything You'll{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C41E3A] to-[#ff6b81]">Master</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              6 comprehensive modules covering every aspect of AI-powered digital services.
              Go from zero to running your own AI-powered agency.
            </p>
          </FadeInSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courseModules.map((mod, i) => (
              <FadeInSection key={i} delay={i * 0.08}>
                <div className="group relative p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 hover:border-primary/30 transition-all duration-300 h-full" data-testid={`card-module-${i}`}>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 group-hover:from-primary/30 group-hover:to-primary/10 transition-colors">
                    <mod.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3">{mod.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{mod.description}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 sm:py-28 bg-white relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6">
              <Target className="w-4 h-4" />
              Simple Process
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6" data-testid="heading-how-it-works">
              How It{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">Works</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Getting started is simple. Four steps to transform your skills and career.
            </p>
          </FadeInSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, i) => (
              <FadeInSection key={i} delay={i * 0.1}>
                <div className="text-center group" data-testid={`step-${i}`}>
                  <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
                    <span className="text-2xl font-bold text-white">{step.step}</span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-gray-50 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6">
              <Lightbulb className="w-4 h-4" />
              Who It's For
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6" data-testid="heading-who-its-for">
              This Academy Is{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">Perfect For You</span>
            </h2>
          </FadeInSection>

          <div className="grid sm:grid-cols-2 gap-4">
            {whoIsItFor.map((item, i) => (
              <FadeInSection key={i} delay={i * 0.06}>
                <div className="flex items-start gap-4 p-5 rounded-xl bg-white border border-gray-100 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300" data-testid={`who-item-${i}`}>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-gray-700 font-medium leading-relaxed">{item.text}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-white relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              Student Success Stories
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6" data-testid="heading-testimonials">
              Real People.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">Real Results.</span>
            </h2>
          </FadeInSection>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <FadeInSection key={i} delay={i * 0.1}>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 h-full flex flex-col shadow-sm hover:shadow-md transition-shadow" data-testid={`testimonial-${i}`}>
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 leading-relaxed mb-6 flex-1 italic">"{t.text}"</p>
                  <div>
                    <p className="font-bold text-foreground">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-white relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4" data-testid="heading-faq">
              Frequently Asked{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">Questions</span>
            </h2>
          </FadeInSection>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FAQItem key={i} faq={faq} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28 bg-gray-50 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="relative p-10 sm:p-16 rounded-3xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 text-center overflow-hidden shadow-[0_20px_50px_rgba(196,30,58,0.15)] ring-1 ring-primary/5">
              <div className="absolute top-4 right-4">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                  <Sparkles className="w-8 h-8 text-primary/20" />
                </motion.div>
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6" data-testid="heading-final-cta">
                Don't Wait.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                  The AI Revolution Is Now.
                </span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                Every day you wait is a day your competitors are getting ahead.
                Join 500+ students already building their future with AI skills.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/contact">
                  <Button
                    size="lg"
                    data-testid="button-final-enroll"
                    className="hover-elevate active-elevate-2 min-w-[220px] text-base py-6"
                  >
                    <span className="flex items-center gap-2">
                      Start Learning Today
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    size="lg"
                    className="hover-elevate min-w-[220px] text-base py-6 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all"
                    data-testid="button-final-contact"
                  >
                    Have Questions? Contact Us
                  </Button>
                </Link>
              </div>
            </div>
          </FadeInSection>
        </div>
      </section>
    </div>
  );
}
