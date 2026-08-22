import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import TeamMember from "../components/TeamMember.js";
import { Target, Eye, Lightbulb, Users, BookOpen, Globe } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const jeremiahImg = "/assets/team/jeremiah.jpg";
const rolandImg = "/assets/team/roland.jpg";
const salamiImg = "/assets/team/salami.jpg";
const edenImg = "/assets/team/eden.jpg";
const gloriaImg = "/assets/team/gloria.jpg";
const julianaImg = "/assets/team/juliana.jpg";
// Order matches the Editorial Board hierarchy (top → bottom).
const team = [
    { name: "Jeremiah K. Anabuike", role: "Editor-in-Chief / Legal Coordinator", initials: "JA", image: jeremiahImg },
    { name: "Juliana Chisom Eze", role: "Editor-in-Chief / Legal Coordinator 2", initials: "JE", image: julianaImg },
    { name: "Gloria Chinwe Irogbuisi, ACArb.", role: "Managing Editor", initials: "GI", image: gloriaImg },
    { name: "Eden Udoh", role: "Managing Editor 2", initials: "EU", image: edenImg },
    { name: "Salami Olamide Odunayo, FMVA", role: "Sections Editor", initials: "SO", image: salamiImg },
    { name: "Roland Godsent", role: "Sections Editor 2", initials: "RG", image: rolandImg },
];
const values = [
    { icon: Target, title: "Mission", text: "Build a structured, accessible, and scalable arbitration knowledge ecosystem supporting legal practitioners, researchers, and policymakers." },
    { icon: Eye, title: "Vision", text: "To become a leading arbitration intelligence platform in Africa and globally, providing structured legal data systems." },
    { icon: Lightbulb, title: "What We Do", text: "Index articles, document case summaries, track arbitral awards, and classify arbitration domains across jurisdictions." },
];
const About = () => (_jsx(Layout, { children: _jsx("section", { className: "py-20 bg-background", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsx(SectionHeader, { badge: "About Us", title: "About NABlog", subtitle: "A structured arbitration intelligence and legal research platform redefining how arbitration knowledge is organized." }), _jsx("div", { className: "glass-card p-8 md:p-12 mb-16", children: _jsxs("p", { className: "text-muted-foreground leading-relaxed text-lg", children: ["NABlog \u2014 the ", _jsx("strong", { className: "text-foreground", children: "Nigerian Arbitration Blog" }), " \u2014 operates as a legal knowledge architecture system focused on arbitration law, dispute resolution mechanisms, arbitral awards, and institutional legal frameworks. It is designed to transform fragmented legal content into structured, searchable, and interconnected intelligence nodes."] }) }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6 mb-16", children: values.map((v) => (_jsxs("div", { className: "glass-card hover-lift p-6 group", children: [_jsx(v.icon, { className: "h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" }), _jsx("h3", { className: "font-heading font-semibold text-lg mb-2", children: v.title }), _jsx("p", { className: "text-muted-foreground text-sm leading-relaxed", children: v.text })] }, v.title))) }), _jsx(SectionHeader, { badge: "Our Team", title: "Executive Board" }), _jsx("div", { className: "glass-card p-8 md:p-12 mb-10", children: _jsxs("div", { className: "flex flex-col md:flex-row gap-8 items-center", children: [_jsx("div", { className: "w-32 h-32 rounded-full overflow-hidden ring-2 ring-primary/30 bg-primary/10 flex-shrink-0", children: _jsx("img", { src: jeremiahImg, alt: "Jeremiah K. Anabuike, Editor-in-Chief", loading: "lazy", className: "w-full h-full object-cover" }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-heading font-bold text-2xl mb-1", children: "Jeremiah K. Anabuike" }), _jsx("p", { className: "text-primary font-medium mb-4", children: "Editor-in-Chief / Legal Coordinator" }), _jsxs("p", { className: "text-muted-foreground leading-relaxed", children: ["A passionate advocate for arbitration in Nigeria and Africa, currently studying Law at the", _jsx("strong", { className: "text-foreground", children: " University of Nigeria, Nsukka (UNN)" }), ". He leads NABlog's mission to bridge the gap between fragmented arbitration knowledge and practical legal intelligence. His notable achievements include founding NABlog as a structured legal research platform and building a network of dedicated arbitration scholars and practitioners committed to advancing dispute resolution across the continent."] })] })] }) }), _jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16", children: team.map((m) => (_jsx(TeamMember, { ...m }, m.name))) }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
                        { icon: Users, title: "Target Users", items: ["Arbitration practitioners", "Law students & researchers", "Judicial institutions", "Corporate legal departments"] },
                        { icon: BookOpen, title: "Platform Structure", items: ["Articles Layer", "Cases Layer", "Awards Layer", "Categories Layer"] },
                        { icon: Globe, title: "Long-term Goals", items: ["Semantic legal search", "AI-assisted research", "Cross-border networks", "Data standardization"] },
                    ].map((s) => (_jsxs("div", { className: "glass-card p-6", children: [_jsx(s.icon, { className: "h-8 w-8 text-primary mb-3" }), _jsx("h4", { className: "font-heading font-semibold mb-3", children: s.title }), _jsx("ul", { className: "space-y-2", children: s.items.map((item) => (_jsxs("li", { className: "text-muted-foreground text-sm flex items-start gap-2", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" }), item] }, item))) })] }, s.title))) })] }) }) }));
export default About;
