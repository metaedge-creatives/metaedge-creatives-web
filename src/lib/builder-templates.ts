import { type Block, type BlockType, newBlock } from "./builder-blocks";

const w = (type: BlockType, props: Record<string, string> = {}, style: Record<string, string> = {}): Block => {
  const b = newBlock(type); b.props = { ...b.props, ...props }; b.style = style; return b;
};
const box = (props: Record<string, string>, style: Record<string, string>, children: Block[]): Block => ({ ...w("container", props, style), children });

/** Ready-made sections the owner can drop into a page (Templates tab). */
export const sectionTemplates: { name: string; group: string; make: () => Block[] }[] = [
  { name: "Hero with two buttons", group: "Hero", make: () => [w("hero", { eyebrow: "Digital agency", title: "We build brands people remember", subtitle: "Websites, apps and campaigns crafted to grow your business.", button2Text: "See our work", button2Link: "/portfolio" })] },
  { name: "Split hero with image", group: "Hero", make: () => [box({ columns: "2", columns_tablet: "1", gap: "48", valign: "center" }, { padding: "72 24" }, [
    box({ columns: "1", gap: "20" }, {}, [w("heading", { text: "Grow faster with a website that sells", tag: "h1", size: "xxl" }), w("text", { text: "We design and build fast, beautiful websites that turn visitors into customers." }), w("button", { text: "Book a free call", variant: "gradient", size: "lg", icon: "rocket" })]),
    w("image", { src: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&q=80", alt: "Team working together", height: "420" }, { radius: "28", shadow: "xl" }),
  ])] },
  { name: "Three features", group: "Features", make: () => [box({ columns: "1", gap: "32" }, { padding: "64 24" }, [
    w("heading", { text: "Why teams choose us", align: "center" }),
    box({ columns: "3", columns_tablet: "2", columns_mobile: "1", gap: "24" }, {}, [
      w("iconBox", { icon: "zap", title: "Lightning fast", text: "Pages that load in under a second." }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md", hoverEffect: "lift" }),
      w("iconBox", { icon: "palette", title: "Beautiful design", text: "Pixel-perfect, on-brand interfaces." }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md", hoverEffect: "lift" }),
      w("iconBox", { icon: "shield", title: "Secure & reliable", text: "Built with best practices from day one." }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md", hoverEffect: "lift" }),
    ]),
  ])] },
  { name: "Stats counters", group: "Features", make: () => [box({ columns: "4", columns_tablet: "2", gap: "24" }, { padding: "48 24", bgGradient: "midnight", radius: "28", color: "#ffffff" }, [
    w("counter", { number: "250", suffix: "+", title: "Projects delivered" }), w("counter", { number: "98", suffix: "%", title: "Client satisfaction" }),
    w("counter", { number: "12", title: "Countries served" }), w("counter", { number: "24", suffix: "/7", title: "Support" }),
  ])] },
  { name: "About with checklist", group: "Content", make: () => [box({ columns: "2", columns_tablet: "1", gap: "48", valign: "center" }, { padding: "64 24" }, [
    w("image", { src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80", alt: "Our team", height: "380" }, { radius: "24" }),
    box({ columns: "1", gap: "16" }, {}, [w("heading", { text: "A team that cares about your success" }), w("text", { text: "We combine strategy, design and engineering to deliver results that matter." }), w("iconList", { items: "Dedicated project manager\nTransparent timelines\nSupport after launch" })]),
  ])] },
  { name: "Testimonials row", group: "Social proof", make: () => [box({ columns: "3", columns_tablet: "1", gap: "24" }, { padding: "56 24" }, [
    w("testimonial", { quote: "They delivered beyond expectations and on time.", name: "Sarah Johnson", role: "Founder, Bloom" }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md" }),
    w("testimonial", { quote: "Our sales doubled after the new website launched.", name: "Michael Lee", role: "CEO, Northwind" }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md" }),
    w("testimonial", { quote: "Professional, creative and super responsive.", name: "Amina Khan", role: "Marketing Lead, Vertex" }, { bg: "#ffffff", padding: "28", radius: "24", shadow: "md" }),
  ])] },
  { name: "FAQ accordion", group: "Content", make: () => [box({ columns: "1", gap: "24" }, { padding: "56 24", maxWidth: "820" }, [w("heading", { text: "Frequently asked questions", align: "center" }), w("accordion")])] },
  { name: "Latest blog posts", group: "Dynamic", make: () => [box({ columns: "1", gap: "24" }, { padding: "56 24" }, [w("heading", { text: "From the blog", align: "center" }), w("posts")])] },
  { name: "Contact section", group: "Contact", make: () => [box({ columns: "2", columns_tablet: "1", gap: "40" }, { padding: "64 24" }, [
    box({ columns: "1", gap: "16" }, {}, [w("heading", { text: "Let's talk about your project" }), w("text", { text: "Tell us what you need and we'll reply within one business day." }), w("iconList", { icon: "mail", items: "info@metaedgecreatives.com\n+1 (307) 310-7196" }), w("social")]),
    w("form", {}, { bg: "#ffffff", padding: "32", radius: "24", shadow: "lg" }),
  ])] },
  { name: "Call to action banner", group: "Contact", make: () => [w("cta", { tone: "dark" })] },
];
