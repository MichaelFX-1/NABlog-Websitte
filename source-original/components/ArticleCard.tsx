import { Link } from "react-router-dom";
import { Calendar, Eye, User } from "lucide-react";
import StorageImage from "@/components/StorageImage";

interface ArticleCardProps {
  title: string;
  excerpt: string;
  author: string;
  date: string;
  category: string;
  image?: string;
  views?: number;
  href?: string;
}

const ArticleCard = ({
  title,
  excerpt,
  author,
  date,
  category,
  image,
  views,
  href = "#",
}: ArticleCardProps) => {
  const excerptLimit = 160;
  const long = excerpt.length > excerptLimit;
  const display = long ? excerpt.slice(0, excerptLimit).trimEnd() + "… " : excerpt + " ";
  return (
    <article className="glass-card hover-lift group overflow-hidden flex flex-col">
      {image && (
        <Link to={href} className="block bg-muted/30 flex justify-center overflow-hidden">
          <StorageImage
            src={image}
            bucketHint="article-images"
            alt={title}
            loading="lazy"
            className="max-h-[420px] w-auto max-w-full h-auto object-contain"
          />
        </Link>
      )}
      <div className="p-6 flex flex-col flex-1">
        <span className="inline-block self-start px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
          {category}
        </span>
        <h2 className="font-heading font-bold text-xl leading-snug mb-2 group-hover:text-primary transition-colors">
          <Link to={href} className="hover:underline">
            {title}
          </Link>
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed mb-4">
          {display}
          <Link to={href} className="text-primary font-medium hover:underline">
            Read more
          </Link>
        </p>
        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3" /> {author}
          </div>
          <div className="flex items-center gap-3">
            {typeof views === "number" && (
              <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {views}</span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {date}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
