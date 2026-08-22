import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { Mail, MapPin, Phone, Send, Loader2, Linkedin } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSubmitContact } from "@/hooks/useContactForm";

const LINKEDIN_URL = "https://www.linkedin.com/posts/nablog-researchers-2026-ugcPost-7450119056793178112-iAaS";

const Contact = () => {
  const { toast } = useToast();
  const submitContact = useSubmitContact();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact.mutate(form, {
      onSuccess: () => {
        toast({ title: "Message Sent!", description: "Thank you for reaching out. We'll get back to you shortly." });
        setForm({ name: "", email: "", subject: "", message: "" });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
      },
    });
  };

  return (
    <Layout>
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader
            badge="Reach Out"
            title="Contact Us"
            subtitle="Have questions, contributions, or partnership inquiries? We'd love to hear from you."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
              <div className="glass-card p-6 flex items-start gap-4 hover-lift">
                <Mail className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-heading font-semibold">Email</h4>
                  <a
                    href="mailto:nigerianarbitrationblog@gmail.com"
                    className="text-muted-foreground text-sm hover:text-primary transition-colors break-all"
                  >
                    nigerianarbitrationblog@gmail.com
                  </a>
                </div>
              </div>

              <div className="glass-card p-6 flex items-start gap-4 hover-lift">
                <MapPin className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-heading font-semibold">Location</h4>
                  <p className="text-muted-foreground text-sm">Lagos, Nigeria</p>
                </div>
              </div>

              <div className="glass-card p-6 flex items-start gap-4 hover-lift">
                <Phone className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-heading font-semibold">Phone</h4>
                  <div className="flex flex-col gap-1">
                    <a href="tel:+2349054761827" className="text-muted-foreground text-sm hover:text-primary transition-colors">
                      +234 905 476 1827
                    </a>
                    <a href="tel:+2349034387213" className="text-muted-foreground text-sm hover:text-primary transition-colors">
                      +234 903 438 7213
                    </a>
                  </div>
                </div>
              </div>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 flex items-start gap-4 hover-lift block"
              >
                <Linkedin className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-heading font-semibold">LinkedIn</h4>
                  <p className="text-muted-foreground text-sm">Follow NABlog Researchers</p>
                </div>
              </a>
            </div>

            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Subject</label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="Article submission, Partnership inquiry, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                    placeholder="Your message..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitContact.isPending}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {submitContact.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
