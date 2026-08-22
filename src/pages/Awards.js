import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import { FileText, CheckCircle, XCircle, Clock } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const awards = [
    { title: "Award No. ARB/2024/001 — Commercial Dispute", status: "Enforced", amount: "$2.4M", date: "Jan 2024" },
    { title: "Award No. ARB/2024/012 — Investment Treaty", status: "Pending", amount: "$15.8M", date: "Mar 2024" },
    { title: "Award No. ARB/2023/045 — Construction Claim", status: "Enforced", amount: "$890K", date: "Nov 2023" },
    { title: "Award No. ARB/2024/023 — Maritime Dispute", status: "Set Aside", amount: "$3.2M", date: "Jun 2024" },
    { title: "Award No. ARB/2025/003 — Energy Sector", status: "Enforced", amount: "$7.1M", date: "Feb 2025" },
];
const statusIcon = (s) => {
    if (s === "Enforced")
        return _jsx(CheckCircle, { className: "h-4 w-4 text-primary" });
    if (s === "Pending")
        return _jsx(Clock, { className: "h-4 w-4 text-accent" });
    return _jsx(XCircle, { className: "h-4 w-4 text-destructive" });
};
const Awards = () => (_jsx(Layout, { children: _jsx("section", { className: "py-20 bg-background", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsx(SectionHeader, { badge: "Award Tracker", title: "Arbitral Awards", subtitle: "Tribunal decisions, enforcement outcomes, and award documentation across jurisdictions." }), _jsx("div", { className: "glass-card overflow-hidden", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border bg-secondary/50", children: [_jsx("th", { className: "text-left p-4 font-heading font-semibold", children: "Award" }), _jsx("th", { className: "text-left p-4 font-heading font-semibold", children: "Status" }), _jsx("th", { className: "text-left p-4 font-heading font-semibold", children: "Amount" }), _jsx("th", { className: "text-left p-4 font-heading font-semibold", children: "Date" })] }) }), _jsx("tbody", { children: awards.map((a) => (_jsxs("tr", { className: "border-b border-border last:border-0 hover:bg-secondary/30 transition-colors", children: [_jsxs("td", { className: "p-4 flex items-center gap-2", children: [_jsx(FileText, { className: "h-4 w-4 text-primary flex-shrink-0" }), a.title] }), _jsx("td", { className: "p-4", children: _jsxs("span", { className: "flex items-center gap-1", children: [statusIcon(a.status), " ", a.status] }) }), _jsx("td", { className: "p-4 font-medium", children: a.amount }), _jsx("td", { className: "p-4 text-muted-foreground", children: a.date })] }, a.title))) })] }) }) })] }) }) }));
export default Awards;
