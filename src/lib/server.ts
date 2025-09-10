import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;
const BACKEND_URL = process.env.VITE_BACKEND_URL || "http://localhost:5000";

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const bookmarksFile = path.join(__dirname, "bookmarks.json");

app.get("/api/bookmarks", (req: Request, res: Response) => {
  try {
    const data = fs.readFileSync(bookmarksFile, "utf8");
    res.json(JSON.parse(data));
  } catch (error) {
    res.json([]);
  }
});

app.post("/api/bookmarks", (req: Request, res: Response) => {
  try {
    fs.writeFileSync(bookmarksFile, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save bookmarks" });
  }
});

app.post("/api/user", async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Backend connection failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});