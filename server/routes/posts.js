import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "../db.js";

const router = express.Router();

const currentFile = fileURLToPath(import.meta.url);
const currentFolder = path.dirname(currentFile);
const uploadsFolder = path.join(currentFolder, "..", "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsFolder);
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.split(" ").join("-");
    cb(null, Date.now() + "-" + cleanName);
  },
});

function fileFilter(req, file, cb) {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, WEBP, or GIF images are allowed"));
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

function deleteImageFile(filename) {
  if (!filename) return;
  const filePath = path.join(uploadsFolder, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM posts ORDER BY publish_date DESC, id DESC"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load blog posts" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM posts WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load blog post" });
  }
});

router.post("/", upload.single("image"), async (req, res) => {
  const title = req.body.title ? req.body.title.trim() : "";
  const description = req.body.description ? req.body.description.trim() : "";
  const publishDate = req.body.publish_date ? req.body.publish_date.trim() : "";
  const image = req.file ? req.file.filename : "";

  if (!title || title.length < 3) {
    deleteImageFile(image);
    return res.status(400).json({ message: "Title must be at least 3 characters" });
  }

  if (!description || description.length < 10) {
    deleteImageFile(image);
    return res.status(400).json({ message: "Description must be at least 10 characters" });
  }

  if (!publishDate) {
    deleteImageFile(image);
    return res.status(400).json({ message: "Publish date is required" });
  }

  if (!image) {
    return res.status(400).json({ message: "Image is required" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO posts (title, description, image, publish_date) VALUES (?, ?, ?, ?)",
      [title, description, image, publishDate]
    );

    const [createdRows] = await db.query("SELECT * FROM posts WHERE id = ?", [
      result.insertId,
    ]);
    res.status(201).json(createdRows[0]);
  } catch (error) {
    deleteImageFile(image);
    console.error(error);
    res.status(500).json({ message: "Failed to create blog post" });
  }
});

router.put("/:id", upload.single("image"), async (req, res) => {
  const newUploadedImage = req.file ? req.file.filename : "";

  try {
    const [existingRows] = await db.query("SELECT * FROM posts WHERE id = ?", [
      req.params.id,
    ]);

    if (existingRows.length === 0) {
      deleteImageFile(newUploadedImage);
      return res.status(404).json({ message: "Blog post not found" });
    }

    const existingPost = existingRows[0];
    const title = req.body.title ? req.body.title.trim() : "";
    const description = req.body.description ? req.body.description.trim() : "";
    const publishDate = req.body.publish_date ? req.body.publish_date.trim() : "";

    if (!title || title.length < 3) {
      deleteImageFile(newUploadedImage);
      return res.status(400).json({ message: "Title must be at least 3 characters" });
    }

    if (!description || description.length < 10) {
      deleteImageFile(newUploadedImage);
      return res.status(400).json({ message: "Description must be at least 10 characters" });
    }

    if (!publishDate) {
      deleteImageFile(newUploadedImage);
      return res.status(400).json({ message: "Publish date is required" });
    }

    const finalImage = newUploadedImage || existingPost.image;

    await db.query(
      "UPDATE posts SET title = ?, description = ?, image = ?, publish_date = ? WHERE id = ?",
      [title, description, finalImage, publishDate, req.params.id]
    );

    if (newUploadedImage && existingPost.image) {
      deleteImageFile(existingPost.image);
    }

    const [updatedRows] = await db.query("SELECT * FROM posts WHERE id = ?", [
      req.params.id,
    ]);
    res.json(updatedRows[0]);
  } catch (error) {
    deleteImageFile(newUploadedImage);
    console.error(error);
    res.status(500).json({ message: "Failed to update blog post" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const [existingRows] = await db.query("SELECT * FROM posts WHERE id = ?", [
      req.params.id,
    ]);

    if (existingRows.length === 0) {
      return res.status(404).json({ message: "Blog post not found" });
    }

    await db.query("DELETE FROM posts WHERE id = ?", [req.params.id]);
    deleteImageFile(existingRows[0].image);

    res.json({ message: "Blog post deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete blog post" });
  }
});

export default router;
