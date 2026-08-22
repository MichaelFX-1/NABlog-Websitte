interface SectionHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}

const SectionHeader = ({ badge, title, subtitle, center = true }: SectionHeaderProps) => (
  <div className={`mb-12 ${center ? "text-center" : ""}`}>
    {badge && (
      <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4 animate-fade-up">
        {badge}
      </span>
    )}
    <h2 className="section-heading animate-fade-up">{title}</h2>
    {subtitle && <p className="section-subheading mt-4 animate-fade-up-delay mx-auto">{subtitle}</p>}
  </div>
);

export default SectionHeader;
