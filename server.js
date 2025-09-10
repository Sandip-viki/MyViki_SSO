require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const BACKEND_URL =
  process.env.VITE_BACKEND_URL || "http://localhost:5000";
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const bookmarksFile = path.join(__dirname, "news", "bookmarks.json");

app.get("/api/bookmarks", (req, res) => {
  try {
    const data = fs.readFileSync(bookmarksFile, "utf8");
    res.json(JSON.parse(data));
  } catch (error) {
    res.json([]);
  }
});

app.post("/api/bookmarks", (req, res) => {
  try {
    fs.writeFileSync(bookmarksFile, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save bookmarks" });
  }
});

app.post("/api/user", async (req, res) => {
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

app.post("/api/session", async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/session`, {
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

app.get("/api/session/:userId", async (req, res) => {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/session/${req.params.userId}`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Backend connection failed" });
  }
});

app.post("/api/session/:sessionId/history", async (req, res) => {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/session/${req.params.sessionId}/history`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      }
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Backend connection failed" });
  }
});

app.get("/api/session/:sessionId/history", async (req, res) => {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/session/${req.params.sessionId}/history`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Backend connection failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});