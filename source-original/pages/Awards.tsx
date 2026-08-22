import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { FileText, CheckCircle, XCircle, Clock } from "lucide-react";

const awards = [
  { title: "Award No. ARB/2024/001 — Commercial Dispute", status: "Enforced", amount: "$2.4M", date: "Jan 2024" },
  { title: "Award No. ARB/2024/012 — Investment Treaty", status: "Pending", amount: "$15.8M", date: "Mar 2024" },
  { title: "Award No. ARB/2023/045 — Construction Claim", status: "Enforced", amount: "$890K", date: "Nov 2023" },
  { title: "Award No. ARB/2024/023 — Maritime Dispute", status: "Set Aside", amount: "$3.2M", date: "Jun 2024" },
  { title: "Award No. ARB/2025/003 — Energy Sector", status: "Enforced", amount: "$7.1M", date: "Feb 2025" },
];

const statusIcon = (s: string) => {
  if (s === "Enforced") return <CheckCircle className="h-4 w-4 text-primary" />;
  if (s === "Pending") return <Clock className="h-4 w-4 text-accent" />;
  return <XCircle className="h-4 w-4 text-destructive" />;
};

const Awards = () => (
  <Layout>
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <SectionHeader
          badge="Award Tracker"
          title="Arbitral Awards"
          subtitle="Tribunal decisions, enforcement outcomes, and award documentation across jurisdictions."
        />
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-heading font-semibold">Award</th>
                  <th className="text-left p-4 font-heading font-semibold">Status</th>
                  <th className="text-left p-4 font-heading font-semibold">Amount</th>
                  <th className="text-left p-4 font-heading font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {awards.map((a) => (
                  <tr key={a.title} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                      {a.title}
                    </td>
                    <td className="p-4">
                      <span className="flex items-center gap-1">{statusIcon(a.status)} {a.status}</span>
                    </td>
                    <td className="p-4 font-medium">{a.amount}</td>
                    <td className="p-4 text-muted-foreground">{a.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </Layout>
);

export default Awards;
