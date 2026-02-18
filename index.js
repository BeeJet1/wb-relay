import express from "express";

const app = express();
app.use(express.json());

/*
  Универсальный прокси для Supabase
  body: { url: "https://..." }
*/
app.post("/forward", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "url is required" });
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json"
      }
    });

    const text = await response.text();

    if (!response.ok) {
      return res.status(response.status).send(text);
    }

    // WB всегда возвращает JSON
    res.setHeader("content-type", "application/json");
    res.send(text);

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "internal error" });
  }
});


/*
  Твой старый метод можно оставить – он не мешает
*/
app.post("/wb-search", async (req, res) => {
  try {
    const { query, limit = 20 } = req.body;

    if (!query) {
      return res.status(400).json({ error: "query is required" });
    }

    const url =
      "https://search.wb.ru/exactmatch/ru/common/v5/search" +
      "?appType=1" +
      "&curr=rub" +
      "&dest=-1257786" +
      "&query=" +
      encodeURIComponent(query) +
      "&page=1" +
      "&resultset=catalog" +
      "&sort=popular";

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({
        error: "WB request failed",
        status: response.status,
        body: text
      });
    }

    const data = await response.json();
    const products = data?.data?.products?.slice(0, limit) ?? [];

    res.json({
      meta: {
        marketplace: "wildberries",
        query,
        fetched_at: new Date().toISOString()
      },
      products
    });

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "internal error" });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("WB relay started on", port);
});

