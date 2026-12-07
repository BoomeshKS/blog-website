import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import postsRoutes from "./routes/posts.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const currentFile = fileURLToPath(import.meta.url);
const currentFolder = path.dirname(currentFile);
const uploadsFolder = path.join(currentFolder, "uploads");

if (!fs.existsSync(uploadsFolder)) {
  fs.mkdirSync(uploadsFolder, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsFolder));

app.get("/", (req, res) => {
  res.json({ message: "Blog Management API is running" });
});

app.use("/api/posts", postsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ message: err.message || "Something went wrong" });
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
