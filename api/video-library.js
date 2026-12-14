const CATEGORIES = {
  nature: "nature landscape",
  city: "city street",
  animals: "animals wildlife",
  technology: "technology computer",
  sport: "sports",
  cooking: "cooking food",
  travel: "travel",
  science: "science",
  space: "space astronomy",
  animation: "animation"
};
const clean = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\\s+/g, " ").trim();
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  if (req.method !== "GET") return res.status(405).json({ error: "Méthode non autorisée." });
  const category = String(req.query?.category || "nature").toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, category)) return res.status(400).json({ error: "Catégorie inconnue." });
  try {
    const params = new URLSearchParams({
      action: "query", generator: "search",
      gsrsearch: "filemime:video " + CATEGORIES[category],
      gsrnamespace: "6", gsrlimit: "100",
      prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "640",
      format: "json", origin: "*"
    });
    const response = await fetch("https://commons.wikimedia.org/w/api.php?" + params.toString(), {
      headers: { "User-Agent": "KingProShop/1.0 (video library; contact via site)" }
    });
    if (!response.ok) throw new Error("Commons API unavailable");
    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});
    const allowed = /^(CC0\\b|CC BY \\d|CC BY-SA \\d|Public domain)/i;
    const items = pages.map(page => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const license = clean(meta.LicenseShortName?.value);
      const author = clean(meta.Artist?.value || meta.Credit?.value || "Auteur non indiqué");
      if (!info?.url || !String(info.mime || "").startsWith("video/") || !allowed.test(license)) return null;
      return {
        title: page.title.replace(/^File:/, ""),
        url: info.url,
        thumbnail: info.thumburl || "",
        source: info.descriptionurl || ("https://commons.wikimedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_"))),
        author, license,
        licenseUrl: meta.LicenseUrl?.value || "https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia"
      };
    }).filter(Boolean);
    return res.status(200).json({ category, count: items.length, items });
  } catch (error) {
    console.error("King Pro Shop video library:", error?.message || error);
    return res.status(502).json({ error: "La bibliothèque est momentanément indisponible. Réessaie dans un instant." });
  }
};
