"use client";

/**
 * Sanity Studio, served at /studio (app/studio/[[...tool]]/page.tsx). Sign in with the account that owns the
 * project; what you publish shows on the site within a few seconds once the webhook is set up (see SANITY.md).
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";

const SINGLETONS = new Set(["siteSettings"]);

export default defineConfig({
  name: "radhev",
  title: "Radhev R — Portfolio",
  basePath: "/studio",
  projectId: projectId || "unset",
  dataset,
  schema: {
    types: schemaTypes,
    // site settings is one document: no "new" or "duplicate" for it
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType) ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : actions,
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.divider(),
            S.documentTypeListItem("project").title("Projects"),
            S.documentTypeListItem("role").title("Experience"),
            S.documentTypeListItem("post").title("Posts"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
