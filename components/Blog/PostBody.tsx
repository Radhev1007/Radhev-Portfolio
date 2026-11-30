import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/sanity/lib/image";

type ImageValue = { asset?: { _ref?: string }; alt?: string; caption?: string };

/** A post's text from the Studio, set in the site's type: paragraphs, headings, lists, quotes, links and images. */
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-6 text-[length:var(--text-ui)] leading-[1.8] text-soft">{children}</p>,
    h2: ({ children }) => <h2 className="mb-4 mt-12 text-[length:var(--text-h1)] leading-[1.15] tracking-[-0.03em] text-bone">{children}</h2>,
    h3: ({ children }) => <h3 className="mb-3 mt-10 text-[1.25rem] leading-[1.3] tracking-[-0.02em] text-bone">{children}</h3>,
    h4: ({ children }) => <h4 className="mb-3 mt-8 text-[length:var(--text-ui)] font-medium text-bone">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="mb-6 border-l border-line-strong pl-5 text-[1.125rem] leading-[1.6] text-bone">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mb-6 list-disc space-y-2 pl-5 text-[length:var(--text-ui)] leading-[1.8] text-soft marker:text-mute">{children}</ul>,
    number: ({ children }) => <ol className="mb-6 list-decimal space-y-2 pl-5 text-[length:var(--text-ui)] leading-[1.8] text-soft marker:text-mute">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-medium text-bone">{children}</strong>,
    link: ({ value, children }) => {
      const href = String(value?.href ?? "");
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
  types: {
    image: ({ value }: { value: ImageValue }) => {
      if (!value?.asset) return null;
      return (
        <figure className="my-10">
          <Image
            src={urlFor(value).width(1600).fit("max").url()}
            alt={value.alt || ""}
            width={1600}
            height={1000}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="h-auto w-full rounded-card bg-ink-2"
          />
          {value.caption && <figcaption className="mt-3 text-[length:var(--text-ui)] text-mute">{value.caption}</figcaption>}
        </figure>
      );
    },
  },
};

export function PostBody({ value }: { value: unknown[] }) {
  return <PortableText value={value as never} components={components} />;
}
