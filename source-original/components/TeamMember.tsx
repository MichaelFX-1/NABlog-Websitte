interface TeamMemberProps {
  name: string;
  role: string;
  description?: string;
  initials: string;
  image?: string;
}

const TeamMember = ({ name, role, description, initials, image }: TeamMemberProps) => (
  <div className="glass-card hover-lift p-6 text-center group">
    {image ? (
      <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden ring-2 ring-primary/20 group-hover:ring-primary transition-all duration-300">
        <img
          src={image}
          alt={`${name}, ${role}`}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
    ) : (
      <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
        {initials}
      </div>
    )}
    <h4 className="font-heading font-semibold text-base">{name}</h4>
    <p className="text-primary text-sm font-medium mt-1">{role}</p>
    {description && <p className="text-muted-foreground text-xs mt-2 leading-relaxed">{description}</p>}
  </div>
);

export default TeamMember;
