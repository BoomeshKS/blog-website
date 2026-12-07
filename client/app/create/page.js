"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CreatePost() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleImageChange(e) {
    const file = e.target.files[0];

    if (!file) {
      setImage(null);
      setPreview("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setErrors({ ...errors, image: "Only JPG, PNG, WEBP, or GIF images are allowed" });
      setImage(null);
      setPreview("");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, image: "Image size must be less than 5MB" });
      setImage(null);
      setPreview("");
      e.target.value = "";
      return;
    }

    setErrors({ ...errors, image: "" });
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function validateForm() {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    } else if (description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!publishDate) {
      newErrors.publishDate = "Publish date is required";
    }

    if (!image) {
      newErrors.image = "Please select an image";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return false;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("publish_date", publishDate);
      formData.append("image", image);

      const res = await fetch(`${API_URL}/api/posts`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to create post");
        return;
      }

      router.push("/");
    } catch (error) {
      console.error(error);
      alert("Error connecting to the server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <header className="top-header">
        <div className="top-header-row">
          <Link href="/" className="brand-title">
            My Blogs
          </Link>
        </div>
        <hr className="header-line" />
      </header>

      <main className="container">
        <h2 className="page-title">Create New Blog Post</h2>

        <form onSubmit={handleSubmit} className="card">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter blog title"
            />
            {errors.title && <p className="error-text">{errors.title}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows="6"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write your blog content here"
            />
            {errors.description && <p className="error-text">{errors.description}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="publishDate">Publish Date</label>
            <input
              id="publishDate"
              type="date"
              value={publishDate}
              onChange={(e) => setPublishDate(e.target.value)}
            />
            {errors.publishDate && <p className="error-text">{errors.publishDate}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="image">Image</label>
            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {errors.image && <p className="error-text">{errors.image}</p>}

            {preview && (
              <img src={preview} alt="Selected preview" className="preview-image" />
            )}
          </div>

          <div className="actions">
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Saving..." : "Create Post"}
            </button>
            <Link href="/" className="btn btn-grey">
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
