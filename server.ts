import express, { Request } from "express";
import { createServer as createViteServer } from "vite";
import { google } from "googleapis";
import session from "express-session";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";

dotenv.config();

// Extend Request type to include session
interface SessionRequest extends Request {
  session: session.Session & Partial<session.SessionData> & { tokens?: any };
}

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use(
  session({
    secret: "youtube-strategist-secret",
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: true,
      sameSite: "none",
      httpOnly: true,
    },
  })
);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.APP_URL}/auth/callback`
);

const SCOPES = [
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/yt-analytics.readonly",
  "https://www.googleapis.com/auth/userinfo.profile",
];

// Auth Routes
app.get("/api/auth/url", (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
  });
  res.json({ url });
});

app.get("/auth/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code as string);
    // In a real app, store this in a database. For this demo, we'll use session.
    (req as SessionRequest).session.tokens = tokens;
    
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful. This window should close automatically.</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Error getting tokens:", error);
    res.status(500).send("Authentication failed");
  }
});

app.get("/api/auth/status", (req, res) => {
  res.json({ isAuthenticated: !!(req as SessionRequest).session.tokens });
});

app.post("/api/auth/logout", (req, res) => {
  (req as SessionRequest).session.destroy(() => {
    res.json({ success: true });
  });
});

// YouTube Data API Routes
app.get("/api/youtube/channel", async (req, res) => {
  const tokens = (req as SessionRequest).session.tokens;
  if (!tokens) return res.status(401).json({ error: "Unauthorized" });

  oauth2Client.setCredentials(tokens);
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  try {
    const response = await youtube.channels.list({
      part: ["snippet", "statistics", "brandingSettings"],
      mine: true,
    });
    res.json(response.data.items?.[0] || {});
  } catch (error) {
    console.error("Error fetching channel:", error);
    res.status(500).json({ error: "Failed to fetch channel data" });
  }
});

app.get("/api/youtube/videos", async (req, res) => {
  const tokens = (req as SessionRequest).session.tokens;
  if (!tokens) return res.status(401).json({ error: "Unauthorized" });

  oauth2Client.setCredentials(tokens);
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  try {
    const response = await youtube.search.list({
      part: ["snippet"],
      forMine: true,
      type: ["video"],
      maxResults: 10,
      order: "viewCount",
    });
    
    const videoIds = response.data.items?.map(item => item.id?.videoId).filter(Boolean) as string[];
    
    const videoDetails = await youtube.videos.list({
      part: ["snippet", "statistics", "contentDetails"],
      id: videoIds,
    });

    res.json(videoDetails.data.items || []);
  } catch (error) {
    console.error("Error fetching videos:", error);
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

app.get("/api/youtube/analytics", async (req, res) => {
  const tokens = (req as SessionRequest).session.tokens;
  if (!tokens) return res.status(401).json({ error: "Unauthorized" });

  oauth2Client.setCredentials(tokens);
  const youtubeAnalytics = google.youtubeAnalytics({ version: "v2", auth: oauth2Client });

  try {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const response = await youtubeAnalytics.reports.query({
      ids: "channel==MINE",
      startDate,
      endDate,
      metrics: "views,estimatedMinutesWatched,averageViewDuration,subscribersGained,likes,comments,shares",
      dimensions: "day",
      sort: "day",
    });

    res.json(response.data);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
