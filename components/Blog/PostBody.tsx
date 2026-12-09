import Image from "next/image";
import { DocumentRenderer } from "@keystatic/core/renderer";

/** A post's text from the admin, set in the site's type: paragraphs, headings, lists, quotes, links and images. */
export function PostBody({ value }: { value: unknown[] }) {
  return (
    <DocumentRenderer
      document={value as never}
      renderers={{
        inline: {
          bold: ({ children }) => <strong className="font-medium text-bone">{children}</strong>,
          link: ({ href, children }) => {
            const external = /^https?:\/\//.test(href);
            return (
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="text-bone underline decoration-line-strong underline-offset-4 transition-colors duration-300 hover:decoration-bone"
              >
                {children}
              </a>
            );
          },
        },
        block: {
          paragraph: ({ children }) => <p className="mb-6 text-ui leading-[1.8] text-soft">{children}</p>,
          heading: ({ level, children }) =>
            level === 2 ? (
              <h2 className="mb-4 mt-12 text-h1 leading-[1.15] tracking-[-0.03em] text-bone">{children}</h2>
            ) : level === 3 ? (
              <h3 className="mb-3 mt-10 text-[1.25rem] leading-[1.3] tracking-[-0.02em] text-bone">{children}</h3>
            ) : (
              <h4 className="mb-3 mt-8 text-ui font-medium text-bone">{children}</h4>
            ),
          blockquote: ({ children }) => (
            <blockquote className="mb-6 border-l border-line-strong pl-5 text-[1.125rem] leading-[1.6] text-bone">{children}</blockquote>
          ),
          list: ({ type, children }) =>
            type === "ordered" ? (
              <ol className="mb-6 list-decimal space-y-2 pl-5 text-ui leading-[1.8] text-soft marker:text-mute">
                {children.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ol>
            ) : (
              <ul className="mb-6 list-disc space-y-2 pl-5 text-ui leading-[1.8] text-soft marker:text-mute">
                {children.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            ),
          image: ({ src, alt }) => (
            <figure className="my-10">
              <Image
                src={src}
                alt={alt || ""}
                width={1600}
                height={1000}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="h-auto w-full rounded-card bg-ink-2"
              />
            </figure>
          ),
        },
      }}
    />
  );
}
