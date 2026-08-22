import { useState, type ReactNode } from "react";

interface Props {
  text: string;
  limit?: number;
  className?: string;
  /** When provided, "Read more" links to this URL instead of expanding inline. */
  href?: string;
  onNavigate?: () => void;
}

/**
 * Twitter/X-style truncation: shows up to `limit` chars, then a "Read more"
 * action that either expands inline or navigates to a detail page.
 */
const TruncatedText = ({ text, limit = 280, className, href, onNavigate }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > limit;
  const display = !isLong || expanded ? text : text.slice(0, limit).trimEnd() + "…";

  let trigger: ReactNode = null;
  if (isLong && !expanded) {
    trigger = href ? (
      <a
        href={href}
        onClick={onNavigate}
        className="ml-1 text-primary text-sm font-medium hover:underline"
      >
        Read more
      </a>
    ) : (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="ml-1 text-primary text-sm font-medium hover:underline"
      >
        Read more
      </button>
    );
  }

  return (
    <span className={className}>
      <span className="whitespace-pre-wrap break-words">{display}</span>
      {trigger}
    </span>
  );
};

export default TruncatedText;
