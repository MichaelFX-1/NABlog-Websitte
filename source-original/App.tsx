import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import FloatingPostButton from "@/components/FloatingPostButton";
import Index from "./pages/Index";
import Articles from "./pages/Articles";
import ArticleDetail from "./pages/ArticleDetail";
import Arbitration from "./pages/Arbitration";
import Cases from "./pages/Cases";
import CaseDetail from "./pages/CaseDetail";
import NewCase from "./pages/NewCase";
import Awards from "./pages/Awards";
import Categories from "./pages/Categories";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Auth from "./pages/Auth";
import Verify from "./pages/Verify";
import Compose from "./pages/Compose";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import Messages from "./pages/Messages";
import NotFound from "./pages/NotFound";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminArticles from "./pages/admin/AdminArticles";
import AdminMaterials from "./pages/admin/AdminMaterials";
import AdminRoles from "./pages/admin/AdminRoles";
import AdminAudit from "./pages/admin/AdminAudit";
import CategoryDetail from "./pages/CategoryDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/verify" element={<ProtectedRoute><Verify /></ProtectedRoute>} />
            <Route path="/feed" element={<ProtectedRoute requireVerified><Feed /></ProtectedRoute>} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/arbitration" element={<Arbitration />} />
            <Route path="/cases" element={<ProtectedRoute requireVerified><Cases /></ProtectedRoute>} />
            <Route path="/cases/new" element={<ProtectedRoute requireVerified><NewCase /></ProtectedRoute>} />
            <Route path="/cases/:id" element={<ProtectedRoute requireVerified><CaseDetail /></ProtectedRoute>} />
            <Route path="/awards" element={<Awards />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/categories/:slug" element={<CategoryDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/compose" element={<ProtectedRoute requireVerified><Compose /></ProtectedRoute>} />
            <Route path="/profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/messages" element={<ProtectedRoute requireVerified><Messages /></ProtectedRoute>} />
            <Route path="/messages/:username" element={<ProtectedRoute requireVerified><Messages /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requireVerified requireRole="admin"><AdminOverview /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute requireVerified requireRole="admin"><AdminCategories /></ProtectedRoute>} />
            <Route path="/admin/articles" element={<ProtectedRoute requireVerified requireRole="admin"><AdminArticles /></ProtectedRoute>} />
            <Route path="/admin/materials" element={<ProtectedRoute requireVerified requireRole="admin"><AdminMaterials /></ProtectedRoute>} />
            <Route path="/admin/roles" element={<ProtectedRoute requireVerified requireRole="admin"><AdminRoles /></ProtectedRoute>} />
            <Route path="/admin/audit" element={<ProtectedRoute requireVerified requireRole="admin"><AdminAudit /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FloatingPostButton />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
