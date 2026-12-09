import { adminClosed } from "@/lib/keystaticMode";
import KeystaticApp from "./keystatic";

/** The admin's own page frame: none of the site's header, footer, cursor or smooth scrolling. */
export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        {adminClosed ? (
          <p style={{ font: "16px system-ui, sans-serif", padding: 32 }}>The admin is not connected to this site yet (see CMS.md).</p>
        ) : (
          <KeystaticApp />
        )}
      </body>
    </html>
  );
}
