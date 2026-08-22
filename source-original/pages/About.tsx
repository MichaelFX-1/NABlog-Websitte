import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import TeamMember from "@/components/TeamMember";
import { Target, Eye, Lightbulb, Users, BookOpen, Globe } from "lucide-react";
import jeremiahImg from "@/assets/team/jeremiah.jpg";
import rolandImg from "@/assets/team/roland.jpg";
import salamiImg from "@/assets/team/salami.jpg";
import edenImg from "@/assets/team/eden.jpg";
import gloriaImg from "@/assets/team/gloria.jpg";
import julianaImg from "@/assets/team/juliana.jpg";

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

const About = () => (
  <Layout>
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <SectionHeader
          badge="About Us"
          title="About NABlog"
          subtitle="A structured arbitration intelligence and legal research platform redefining how arbitration knowledge is organized."
        />

        <div className="glass-card p-8 md:p-12 mb-16">
          <p className="text-muted-foreground leading-relaxed text-lg">
            NABlog — the <strong className="text-foreground">Nigerian Arbitration Blog</strong> — operates as a legal knowledge
            architecture system focused on arbitration law, dispute resolution mechanisms, arbitral awards,
            and institutional legal frameworks. It is designed to transform fragmented legal content into
            structured, searchable, and interconnected intelligence nodes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {values.map((v) => (
            <div key={v.title} className="glass-card hover-lift p-6 group">
              <v.icon className="h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="font-heading font-semibold text-lg mb-2">{v.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{v.text}</p>
            </div>
          ))}
        </div>

        <SectionHeader badge="Our Team" title="Executive Board" />

        {/* Editor-in-Chief Feature */}
        <div className="glass-card p-8 md:p-12 mb-10">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-32 h-32 rounded-full overflow-hidden ring-2 ring-primary/30 bg-primary/10 flex-shrink-0">
              <img
                src={jeremiahImg}
                alt="Jeremiah K. Anabuike, Editor-in-Chief"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-heading font-bold text-2xl mb-1">Jeremiah K. Anabuike</h3>
              <p className="text-primary font-medium mb-4">Editor-in-Chief / Legal Coordinator</p>
              <p className="text-muted-foreground leading-relaxed">
                A passionate advocate for arbitration in Nigeria and Africa, currently studying Law at the
                <strong className="text-foreground"> University of Nigeria, Nsukka (UNN)</strong>. He leads
                NABlog's mission to bridge the gap between fragmented arbitration knowledge and practical
                legal intelligence. His notable achievements include founding NABlog as a structured legal
                research platform and building a network of dedicated arbitration scholars and practitioners
                committed to advancing dispute resolution across the continent.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {team.map((m) => (
            <TeamMember key={m.name} {...m} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Users, title: "Target Users", items: ["Arbitration practitioners", "Law students & researchers", "Judicial institutions", "Corporate legal departments"] },
            { icon: BookOpen, title: "Platform Structure", items: ["Articles Layer", "Cases Layer", "Awards Layer", "Categories Layer"] },
            { icon: Globe, title: "Long-term Goals", items: ["Semantic legal search", "AI-assisted research", "Cross-border networks", "Data standardization"] },
          ].map((s) => (
            <div key={s.title} className="glass-card p-6">
              <s.icon className="h-8 w-8 text-primary mb-3" />
              <h4 className="font-heading font-semibold mb-3">{s.title}</h4>
              <ul className="space-y-2">
                {s.items.map((item) => (
                  <li key={item} className="text-muted-foreground text-sm flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  </Layout>
);

export default About;
