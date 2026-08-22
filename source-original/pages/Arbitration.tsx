import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { Scale, Globe, Shield, BookOpen, FileText, Gavel } from "lucide-react";

const frameworks = [
  { icon: Scale, title: "UNCITRAL Arbitration Rules", desc: "The foundational framework for international commercial arbitration procedures." },
  { icon: Globe, title: "ICC Arbitration", desc: "International Chamber of Commerce rules governing cross-border commercial disputes." },
  { icon: Shield, title: "LCIA Rules", desc: "London Court of International Arbitration procedural framework." },
  { icon: Gavel, title: "Nigerian Arbitration Act", desc: "The Arbitration and Mediation Act 2023 — Nigeria's modern arbitration framework." },
  { icon: FileText, title: "ICSID Convention", desc: "Investment dispute settlement between states and nationals of other states." },
  { icon: BookOpen, title: "AfCFTA Dispute Resolution", desc: "The African Continental Free Trade Area dispute resolution mechanism." },
];

const Arbitration = () => (
  <Layout>
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <SectionHeader
          badge="Knowledge Framework"
          title="Arbitration Intelligence"
          subtitle="A structured legal intelligence layer dedicated to arbitration principles, institutional frameworks, and dispute resolution architecture."
        />

        <div className="glass-card p-8 mb-12">
          <h3 className="font-heading font-semibold text-xl mb-3">What is Arbitration?</h3>
          <p className="text-muted-foreground leading-relaxed">
            Arbitration is a private dispute resolution mechanism where parties agree to submit
            conflicts to a neutral tribunal whose decision is binding and enforceable under law.
            It is a consent-based, contract-driven mechanism that provides an alternative to
            traditional court litigation, offering confidentiality, flexibility, and specialized expertise.
          </p>
        </div>

        <h3 className="section-heading text-2xl mb-8">Institutional Frameworks</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {frameworks.map((f) => (
            <div key={f.title} className="glass-card hover-lift p-6 group">
              <f.icon className="h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
              <h4 className="font-heading font-semibold text-lg mb-2">{f.title}</h4>
              <p className="text-muted-foreground text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </Layout>
);

export default Arbitration;
