const express = require("express");
const cors = require("cors");
const Parser = require("rss-parser");

const app = express();
const parser = new Parser();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const feeds = [
  { category: "Defence", url: "https://news.google.com/rss/search?q=India+defence+OR+Indian+Air+Force+OR+DRDO+OR+military+exercise&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "National", url: "https://news.google.com/rss/search?q=India+national+current+affairs+government+scheme&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "International", url: "https://news.google.com/rss/search?q=international+current+affairs+India+relations&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "Science", url: "https://news.google.com/rss/search?q=ISRO+science+technology+India+current+affairs&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "Economy", url: "https://news.google.com/rss/search?q=India+economy+RBI+budget+current+affairs&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "Sports", url: "https://news.google.com/rss/search?q=India+sports+awards+current+affairs&hl=en-IN&gl=IN&ceid=IN:en" }
];

function cleanTitle(title = "") {
  return title.replace(/ - .+$/, "").trim();
}

function makeSummary(title, category) {
  return `${title}. ACC focus: remember the organisation, place, date, person involved and why this was in news.`;
}

function makeMCQ(title, category) {
  return {
    question: `This headline mainly belongs to which ACC category: "${cleanTitle(title)}"?`,
    options: ["Defence", "National", "International", "Science", "Economy", "Sports"],
    answer: category
  };
}

app.get("/api/current-affairs", async (req, res) => {
  try {
    const allNews = [];

    for (const feed of feeds) {
      const data = await parser.parseURL(feed.url);
      data.items.slice(0, 6).forEach(item => {
        allNews.push({
          category: feed.category,
          title: cleanTitle(item.title),
          link: item.link,
          source: item.source?.title || "Google News",
          publishedAt: item.pubDate || "",
          summary: makeSummary(cleanTitle(item.title), feed.category),
          accImportance: feed.category === "Defence" ? "Very High" : "High",
          revisionNote: `One-line revision: ${cleanTitle(item.title)}.`,
          mcq: makeMCQ(item.title, feed.category)
        });
      });
    }

    allNews.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    res.json({
      success: true,
      updatedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      total: allNews.length,
      news: allNews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch live current affairs. Check internet connection.",
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Gift ACC Live Tracker running on http://localhost:${PORT}`);
});
