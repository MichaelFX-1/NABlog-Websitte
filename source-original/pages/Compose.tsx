import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, ImagePlus, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { articleSchema, checkRateLimit, safeErrorMessage } from "@/lib/security";

const CATEGORIES = [
  "Arbitration Law",
  "International Arbitration",
  "ISDS",
  "ADR",
  "Employment Law",
  "Maritime Arbitration",
  "Construction Arbitration",
  "Oil & Gas Arbitration",
  "Sports Arbitration",
  "Technology",
  "Commercial Arbitration",
  "Investment Arbitration",
];

const TEMPLATES: Record<string, string> = {
  "Arbitration Law": `## Introduction\n\nProvide a brief overview of the arbitration law topic.\n\n## Legal Framework\n\nDiscuss the relevant statutes, regulations, and legal principles.\n\n## Key Issues\n\nIdentify and analyze the main legal issues.\n\n## Analysis\n\nProvide in-depth legal analysis with references to case law and scholarly works.\n\n## Conclusion\n\nSummarize your findings and provide recommendations.`,
  "International Arbitration": `## Introduction\n\nBrief overview of the international arbitration matter.\n\n## Jurisdictional Framework\n\nDiscuss applicable rules (UNCITRAL, ICC, ICSID, etc.).\n\n## Procedural Considerations\n\nAnalyze procedural aspects and their implications.\n\n## Substantive Analysis\n\nProvide detailed legal reasoning and comparative analysis.\n\n## Enforcement Considerations\n\nDiscuss enforcement under the New York Convention.\n\n## Conclusion`,
  default: `## Introduction\n\nProvide context and background for this article.\n\n## Background\n\nDiscuss relevant history and legal framework.\n\n## Analysis\n\nPresent your in-depth analysis with supporting references.\n\n## Implications\n\nDiscuss practical implications and future outlook.\n\n## Conclusion\n\nSummarize key takeaways and recommendations.`,
};

const Compose = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [content, setContent] = useState(TEMPLATES["Arbitration Law"]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-heading font-bold mb-4">Sign in required</h1>
          <p className="text-muted-foreground mb-4">Please sign in to publish an article.</p>
          <Link to="/auth" className="text-primary hover:underline">Go to sign in →</Link>
        </div>
      </Layout>
    );
  }

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setContent(TEMPLATES[cat] || TEMPLATES.default);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handlePublish = async () => {
    // Client-side schema validation (server enforces too)
    const parsed = articleSchema.safeParse({ title, content, subject, category });
    if (!parsed.success) {
      toast({ title: "Invalid input", description: parsed.error.issues[0]?.message ?? "Check the form", variant: "destructive" });
      return;
    }
    if (!imageFile) {
      toast({ title: "Image required", description: "Please add a cover image for your article.", variant: "destructive" });
      return;
    }
    // Validate image: type + size
    if (!imageFile.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Cover must be an image.", variant: "destructive" });
      return;
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      toast({ title: "Image too large", description: "Max 5MB.", variant: "destructive" });
      return;
    }

    // Server-side rate limit (5 articles/hour)
    const gate = await checkRateLimit("article");
    if (!gate.allowed) {
      toast({ title: "Slow down", description: "You've posted too many articles recently. Try again later.", variant: "destructive" });
      return;
    }

    setPublishing(true);
    try {
      const ext = (imageFile.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "");
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("article-images")
        .upload(path, imageFile, { contentType: imageFile.type });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("article-images").getPublicUrl(path);

      const slug = parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 80) + "-" + Date.now().toString(36);

      // Server enforces user_id = auth.uid() via trigger; we still set it explicitly
      const { error } = await supabase.from("articles").insert({
        title: parsed.data.title,
        slug,
        excerpt: parsed.data.content.split("\n").find((l) => l.trim() && !l.startsWith("#"))?.slice(0, 200) || parsed.data.title,
        content: parsed.data.content,
        subject: parsed.data.subject || null,
        author: profile?.display_name || "Anonymous",
        category: parsed.data.category,
        image: urlData.publicUrl,
        user_id: user.id,
        published: true,
        featured: false,
      });
      if (error) throw error;

      toast({ title: "Published!", description: "Your article is now live." });
      navigate("/articles");
    } catch (err: unknown) {
      toast({ title: "Error", description: safeErrorMessage(err, "Could not publish."), variant: "destructive" });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Layout>
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-1 text-primary text-sm mb-6 hover:gap-2 transition-all">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>

          <h1 className="text-3xl font-heading font-bold mb-8">Compose Article</h1>

          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-2">Article Title *</label>
              <Input
                placeholder="Enter a compelling title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <Input
                placeholder="e.g., Enforcement of Arbitral Awards in Nigeria"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">Category *</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      category === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Cover Image */}
            <div>
              <label className="block text-sm font-medium mb-2">Cover Image * (mandatory)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              {imagePreview ? (
                <div className="relative rounded-xl overflow-hidden border border-border">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  <button
                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                    className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full p-1.5 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-48 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <ImagePlus className="h-8 w-8" />
                  <span className="text-sm font-medium">Click to upload cover image</span>
                </button>
              )}
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-2">Article Content *</label>
              <p className="text-xs text-muted-foreground mb-2">
                Use ## for headings, ### for subheadings. The template is pre-filled based on your category.
              </p>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={20}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background text-sm font-mono focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
              />
            </div>

            {/* Publish */}
            <div className="flex gap-3">
              <Button onClick={handlePublish} disabled={publishing} className="px-8">
                {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Article"}
              </Button>
              <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Compose;
