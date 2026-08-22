import { Link } from "react-router-dom";
import { Scale, Mail, Linkedin, Phone, MapPin } from "lucide-react";

const LINKEDIN_URL = "https://www.linkedin.com/posts/nablog-researchers-2026-ugcPost-7450119056793178112-iAaS";

const Footer = () => (
  <footer className="bg-foreground text-primary-foreground">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Scale className="h-5 w-5 text-primary" />
            <span className="text-lg font-heading font-bold">NABlog.</span>
          </div>
          <p className="text-sm text-primary-foreground/70 leading-relaxed">
            Nigerian Arbitration Blog — A structured arbitration intelligence and legal research platform.
          </p>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-3 text-primary">Explore</h4>
          <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
            <Link to="/articles" className="hover:text-primary transition-colors">Articles</Link>
            <Link to="/arbitration" className="hover:text-primary transition-colors">Arbitration</Link>
            <Link to="/cases" className="hover:text-primary transition-colors">Cases</Link>
            <Link to="/awards" className="hover:text-primary transition-colors">Awards</Link>
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-3 text-primary">Platform</h4>
          <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
            <Link to="/categories" className="hover:text-primary transition-colors">Categories</Link>
            <Link to="/about" className="hover:text-primary transition-colors">About</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-3 text-primary">Connect</h4>
          <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
            <a href="mailto:nigerianarbitrationblog@gmail.com" className="flex items-center gap-2 hover:text-primary transition-colors break-all">
              <Mail className="h-4 w-4 shrink-0" /> nigerianarbitrationblog@gmail.com
            </a>
            <a href="tel:+2349054761827" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Phone className="h-4 w-4 shrink-0" /> +234 905 476 1827
            </a>
            <a href="tel:+2349034387213" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Phone className="h-4 w-4 shrink-0" /> +234 903 438 7213
            </a>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" /> Lagos, Nigeria
            </span>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
              <Linkedin className="h-4 w-4 shrink-0" /> LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/50">
        © {new Date().getFullYear()} NABlog — Nigerian Arbitration Blog. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
