import { NextResponse } from "next/server";

export async function GET() {
  try {
    const baseUrl = "https://demoai-ai-learning.com";

    const pages = [
      "",
      "/courses",
      "/articles",
      "/login",
      "/signup",
    ];

    const xmlItems = pages
      .map(
        (page) => `
  <url>
    <loc>${baseUrl}${page}</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${page === "" ? "1.0" : "0.8"}</priority>
  </url>`
      )
      .join("");

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>`;

    return new NextResponse(sitemapXml, {
      headers: {
        "Content-Type": "application/xml",
      },
    });
  } catch (error) {
    console.error("Sitemap XML generation error:", error);

    return new NextResponse("Error generating sitemap", {
      status: 500,
    });
  }
}