"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function EditPostContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchPost() {
      try {
        const res = await fetch(`${API_URL}/api/posts/${id}`);
        if (!res.ok) {
          throw new Error("Post not found");
        }
        const data = await res.json();
        setTitle(data.title || "");
        setDescription(data.description || "");
        setPublishDate(data.publish_date ? data.publish_date.slice(0, 10) : "");
        setExistingImage(data.image || "");
      } catch (error) {
        console.error(error);
        setLoadError("Could not load the blog post.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchPost();
    }
  }, [id]);

  function handleImageChange(e) {
    const file = e.target.files[0];

    if (!file) {
      setImage(null);
      setPreview("");
      setErrors({ ...errors, image: "" });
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
      if (image) {
        formData.append("image", image);
      }

      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to update post");
        return;
      }

      router.push(`/posts/${id}`);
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
        <h2 className="page-title">Edit Blog Post</h2>

        {loading && <p>Loading post...</p>}

        {!loading && loadError && (
          <div className="card">
            <p className="error-text">{loadError}</p>
            <div className="actions">
              <Link href="/" className="btn">
                Back to Home
              </Link>
            </div>
          </div>
        )}

        {!loading && !loadError && (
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
              <label htmlFor="image">Image (leave empty to keep current image)</label>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {errors.image && <p className="error-text">{errors.image}</p>}

              {preview ? (
                <img src={preview} alt="New selected preview" className="preview-image" />
              ) : (
                existingImage && (
                  <img
                    src={`${API_URL}/uploads/${existingImage}`}
                    alt="Current blog image"
                    className="preview-image"
                  />
                )
              )}
            </div>

            <div className="actions">
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? "Updating..." : "Update Post"}
              </button>
              <Link href="/" className="btn btn-grey">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default function EditPost() {
  return (
    <Suspense
      fallback={
        <div>
          <header className="top-header">
            <div className="top-header-row">
              <span className="brand-title">My Blogs</span>
            </div>
            <hr className="header-line" />
          </header>
          <main className="container">
            <p>Loading post...</p>
          </main>
        </div>
      }
    >
      <EditPostContent />
    </Suspense>
  );
}
