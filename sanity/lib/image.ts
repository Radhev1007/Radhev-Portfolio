import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId: projectId || "unset", dataset });

/** A Sanity image's URL; next/image then sizes and compresses it like any other remote picture. */
export const urlFor = (source: SanityImageSource) => builder.image(source).auto("format");
