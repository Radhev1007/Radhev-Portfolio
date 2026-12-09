"use client";

// Draws the Keystatic admin from the forms defined in keystatic.config.tsx.
import { makePage } from "@keystatic/next/ui/app";
import config from "@/keystatic.config";

export default makePage(config);
