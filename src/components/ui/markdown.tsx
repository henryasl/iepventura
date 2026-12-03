import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import { cn, safeHttpUrl } from "@/lib/utils";

/** Solo http(s), mailto, anclas y rutas internas. */
function safeHref(href: string | undefined): string | undefined {
  if (!href) return undefined;
  if (href.startsWith("/") || href.startsWith("#")) return href;
  if (href.startsWith("mailto:")) return href;
  return safeHttpUrl(href);
}

export function Markdown({ content, className }: { content: string; className?: string }) {
  return (
    <div className={cn("prose-ventura", className)}>
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize]}
        components={{
          a: ({ href, children }) => {
            const safe = safeHref(href);
            if (!safe) return <span>{children}</span>;
            const external = safe.startsWith("http");
            return (
              <a
                href={safe}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
                {external ? <span className="sr-only"> (se abre en otra pestaña)</span> : null}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
