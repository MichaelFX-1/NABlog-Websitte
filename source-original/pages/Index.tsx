import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import NewsletterSection from "@/components/NewsletterSection";
import { useArticles } from "@/hooks/useArticles";
import { usePostsFeed } from "@/hooks/usePosts";
import PostList from "@/components/PostList";
import { useCategories } from "@/hooks/useCategories";
import { useArbitrators } from "@/hooks/useArbitrators";
import { useScrollReveal, useParallax } from "@/hooks/useScrollReveal";
import { ArrowRight, Scale, BookOpen, Gavel, FileText, Users, Calendar, User, Loader2, Eye, Clock, Tags, Star } from "lucide-react";
import StorageImage from "@/components/StorageImage";
import UserAvatar from "@/components/UserAvatar";
import heroBg from "@/assets/hero-bg.jpg";
import jeremiahImg from "@/assets/team/jeremiah.jpg";
import julianaImg from "@/assets/team/juliana.jpg";
import gloriaImg from "@/assets/team/gloria.jpg";
import edenImg from "@/assets/team/eden.jpg";
import salamiImg from "@/assets/team/salami.jpg";
import rolandImg from "@/assets/team/roland.jpg";

const stats = [
  { icon: BookOpen, label: "Articles Published", value: "150+" },
  { icon: Gavel, label: "Cases Analyzed", value: "80+" },
  { icon: FileText, label: "Awards Documented", value: "60+" },
  { icon: Users, label: "Contributors", value: "25+" },
];

const team = [
  { name: "Jeremiah K. Anabuike", role: "Editor-in-Chief / Legal Coordinator", initials: "JA", image: jeremiahImg },
  { name: "Juliana C. Eze", role: "Editor-in-Chief / Legal Coordinator 2", initials: "JE", image: julianaImg },
  { name: "Gloria C. Irogbuisi", role: "Managing Editor", initials: "GI", image: gloriaImg },
  { name: "Eden Udoh", role: "Managing Editor 2", initials: "EU", image: edenImg },
  { name: "Salami O. Olamide", role: "Section Editor", initials: "SO", image: salamiImg },
  { name: "Roland Godsent", role: "Section Editor 2", initials: "RG", image: rolandImg },
];

const formatTimeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const Index = () => {
  const { data: articles, isLoading } = useArticles();
  const { data: posts } = usePostsFeed({ limit: 30 });
  const { data: categories, isLoading: catsLoading } = useCategories();
  const { data: arbitrators, isLoading: arbsLoading } = useArbitrators(6);
  const articlePosts = (posts ?? []).filter((p) => p.type === "article");
  const featured = articles?.filter((a) => a.featured).slice(0, 3) ?? [];
  const displayArticles = featured.length > 0 ? featured : articles?.slice(0, 3) ?? [];
  const recentArticles = articles?.slice(0, 6) ?? [];
  const revealRef = useScrollReveal<HTMLDivElement>();
  const parallaxRef = useParallax<HTMLImageElement>(0.18);

  return (
    <Layout>
      <div ref={revealRef}>
      {/* Hero Section — parallax bg + animated entrance */}
      <section className="relative overflow-hidden" style={{ background: "var(--hero-gradient)" }}>
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img ref={parallaxRef} src={heroBg} alt="" className="w-full h-[140%] object-cover parallax-slow" />
        </div>
        <div className="relative container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary-foreground/20 text-primary-foreground text-sm font-medium mb-6 animate-fade-up">
              Nigerian Arbitration Blog
            </span>
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-primary-foreground leading-tight animate-fade-up">
              Structuring Arbitration
              <br />
              <span className="opacity-90">Knowledge for Africa</span>
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/85 leading-relaxed max-w-2xl animate-fade-up-delay">
              NABlog is a structured arbitration intelligence and legal research platform designed to
              systematize dispute resolution knowledge across Nigerian and international frameworks.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 animate-fade-up-delay-2">
              <Link
                to="/articles"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-foreground text-primary font-semibold hover:bg-primary-foreground/90 transition-colors"
              >
                Explore Articles <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-primary-foreground/40 text-primary-foreground font-semibold hover:bg-primary-foreground/10 transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute top-20 right-10 opacity-10 animate-float hidden md:block">
          <Scale className="h-32 w-32 text-primary-foreground" />
        </div>
        <div className="absolute bottom-10 right-1/4 opacity-10 animate-float hidden md:block" style={{ animationDelay: "2s" }}>
          <Gavel className="h-20 w-20 text-primary-foreground" />
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center group hover-lift p-4">
                <stat.icon className="h-8 w-8 mx-auto text-primary mb-2 group-hover:scale-110 transition-transform" />
                <div className="text-2xl font-heading font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Articles from DB */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader badge="Latest Research" title="Featured Articles" subtitle="In-depth legal commentary and arbitration research from our editorial team." />
          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayArticles.map((article) => {
                const excerptLimit = 160;
                const excerpt = article.excerpt ?? "";
                const longExcerpt = excerpt.length > excerptLimit;
                return (
                  <article key={article.id} className="glass-card hover-lift group overflow-hidden flex flex-col">
                    {article.image && (
                      <Link to={`/articles/${article.slug}`} className="block bg-muted/30 flex justify-center overflow-hidden">
                        <StorageImage
                          src={article.image}
                          bucketHint="article-images"
                          alt={article.title}
                          loading="lazy"
                          className="max-h-[420px] w-auto max-w-full h-auto object-contain"
                        />
                      </Link>
                    )}
                    <div className="p-6 flex flex-col flex-1">
                      <span className="inline-block self-start px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
                        {article.category}
                      </span>
                      <h2 className="font-heading font-bold text-xl leading-snug mb-2 group-hover:text-primary transition-colors">
                        <Link to={`/articles/${article.slug}`} className="hover:underline">
                          {article.title}
                        </Link>
                      </h2>
                      <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                        {longExcerpt ? excerpt.slice(0, excerptLimit).trimEnd() + "… " : excerpt + " "}
                        <Link to={`/articles/${article.slug}`} className="text-primary font-medium hover:underline">
                          Read more
                        </Link>
                      </p>
                      <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><User className="h-3 w-3" /> {article.author}</div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {article.views_count}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(article.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/articles" className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all">
              View All Articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recently Posted */}
      <section className="py-16 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <SectionHeader badge="Fresh Content" title="Recently Posted" subtitle="The latest articles from our community of arbitrators." />
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : (
            <div className="space-y-4">
              {recentArticles.map((article) => (
                <Link key={article.id} to={`/articles/${article.slug}`} className="glass-card hover-lift p-4 flex gap-4 items-start group block">
                  {article.image && (
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden flex-shrink-0 bg-muted/30 flex items-center justify-center">
                      <StorageImage
                        src={article.image}
                        bucketHint="article-images"
                        alt=""
                        loading="lazy"
                        className="!w-full !h-full !object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">{article.category}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(article.created_at)}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{article.excerpt}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-0.5"><User className="h-2.5 w-2.5" /> {article.author}</span>
                      <span className="flex items-center gap-0.5"><Eye className="h-2.5 w-2.5" /> {article.views_count}</span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
                </Link>
              ))}
            </div>
          )}
          <div className="text-center mt-8">
            <Link to="/feed" className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all">
              View Your Feed <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Community Posts — visible to all visitors */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader
            badge="Live Feed"
            title="Community Posts"
            subtitle="Real-time posts and articles from members. Visible to everyone — no sign-in required."
          />
          {(posts?.length ?? 0) === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              No posts yet. Be the first to share something!
            </p>
          ) : (
            <div className="max-w-2xl mx-auto">
              <PostList />
            </div>
          )}
          {articlePosts.length > 0 && (
            <div className="mt-12">
              <SectionHeader
                badge="From the community"
                title="Member Articles"
                subtitle="Long-form posts published by readers and arbitrators."
              />
              <div className="max-w-2xl mx-auto">
                <PostList typeFilter="article" />
              </div>
            </div>
          )}
        </div>
      </section>


      {/* Categories — animated marquee + grid */}
      <section className="py-20 bg-secondary/50 overflow-hidden">
        <div className="container mx-auto px-4">
          <SectionHeader badge="Knowledge Domains" title="Arbitration Categories" subtitle="Explore structured legal intelligence across key arbitration domains." />
        </div>
        {catsLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (categories?.length ?? 0) === 0 ? (
          <p className="text-center text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <>
            {/* Marquee ticker (decorative) */}
            <div className="relative mb-10 mask-fade">
              <div className="flex gap-3 animate-marquee whitespace-nowrap w-max">
                {[...categories!, ...categories!].map((cat, i) => (
                  <span
                    key={`${cat.id}-${i}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border text-sm text-foreground"
                  >
                    <Tags className="h-3.5 w-3.5 text-primary" />
                    {cat.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories!.map((cat) => (
                  <Link to={`/categories/${cat.slug}`} key={cat.id} className="reveal glass-card hover-lift p-6 group cursor-pointer block">
                    <Tags className="h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="font-heading font-semibold text-lg mb-1">{cat.name}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-2">{cat.description ?? "Curated arbitration content."}</p>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Arbitrator team preview */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader badge="Verified Arbitrators" title="Meet our Arbitrators" subtitle="Practitioners and researchers contributing to NABlog." />
          {arbsLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : (arbitrators?.length ?? 0) === 0 ? (
            <p className="text-center text-sm text-muted-foreground">No arbitrators yet — admins can grant the role from the admin console.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {arbitrators!.map((a) => (
                <Link key={a.user_id} to={`/profile/${a.username}`} className="reveal glass-card hover-lift p-4 text-center block group">
                  <div className="w-16 h-16 mx-auto mb-2 ring-2 ring-amber-400/40 rounded-full">
                    <UserAvatar src={a.avatar_url} alt={a.display_name} size="lg" />
                  </div>
                  <div className="font-medium text-sm group-hover:text-primary transition-colors line-clamp-1 inline-flex items-center gap-1">
                    {a.display_name}
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  </div>
                  <div className="text-[10px] text-muted-foreground line-clamp-2 mt-1">{a.bio || "Arbitrator"}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Executive Board — magazine layout */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <SectionHeader badge="Leadership" title="Our Executive Board" subtitle="The minds behind NABlog's arbitration intelligence." />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-10">
            {/* Featured: Jeremiah */}
            <article className="reveal lg:col-span-7 glass-card overflow-hidden group">
              <div className="relative h-72 md:h-96 overflow-hidden">
                <img
                  src={jeremiahImg}
                  alt="Jeremiah K. Anabuike — Editor-in-Chief"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-background">
                  <span className="inline-block px-3 py-1 rounded-full bg-amber-500/90 text-white text-[11px] font-semibold mb-2">
                    EDITOR-IN-CHIEF
                  </span>
                  <h3 className="font-heading font-bold text-2xl md:text-3xl">Jeremiah K. Anabuike</h3>
                  <p className="text-sm opacity-90">Legal Coordinator · University of Nigeria, Nsukka</p>
                </div>
              </div>
              <div className="p-6 md:p-8">
                <p className="text-muted-foreground leading-relaxed">
                  A passionate advocate for arbitration in Nigeria and across Africa. Through NABlog, Jeremiah
                  leads a team of dedicated legal minds in building a structured, accessible, and scalable
                  arbitration knowledge ecosystem.
                </p>
              </div>
            </article>

            {/* Right column: stacked board */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {team.slice(1).map((m) => (
                <article key={m.name} className="reveal glass-card hover-lift p-5 text-center group">
                  <div className="w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden ring-2 ring-primary/20 group-hover:ring-primary transition-all">
                    <img src={m.image} alt={`${m.name}, ${m.role}`} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="font-heading font-semibold text-sm leading-tight">{m.name}</h4>
                  <p className="text-primary text-xs font-medium mt-1">{m.role}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <NewsletterSection />

      {/* CTA */}
      <section className="py-20" style={{ background: "var(--hero-gradient)" }}>
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground mb-4">
            Contribute to NABlog
          </h2>
          <p className="text-primary-foreground/80 max-w-xl mx-auto mb-8">
            Are you a legal practitioner, researcher, or student? Join our platform and contribute
            articles, case analyses, and arbitration research.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary-foreground text-primary font-semibold hover:bg-primary-foreground/90 transition-colors"
          >
            Get in Touch <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      </div>
    </Layout>
  );
};

export default Index;
