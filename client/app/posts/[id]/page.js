"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function PostDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchPost() {
      try {
        const res = await fetch(`${API_URL}/api/posts/${id}`);
        if (!res.ok) {
          throw new Error("Post not found");
        }
        const data = await res.json();
        setPost(data);
      } catch (error) {
        console.error(error);
        setErrorMessage("Blog post not found or server error.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchPost();
    }
  }, [id]);

  async function deletePost() {
    const confirmBox = window.confirm("Are you sure you want to delete this post?");
    if (!confirmBox) return;

    try {
      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete post");
      }

      router.push("/");
    } catch (error) {
      console.error(error);
      alert("Failed to delete post");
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
        {loading && <p>Loading post...</p>}

        {!loading && (errorMessage || !post) && (
          <div className="card">
            <p className="error-text">{errorMessage || "Post not found."}</p>
            <div className="actions">
              <Link href="/" className="btn">
                Back to Home
              </Link>
            </div>
          </div>
        )}

        {!loading && post && (
          <div className="card">
            <h1>{post.title}</h1>
            <p className="post-date">
              Published: {new Date(post.publish_date).toLocaleDateString()}
            </p>

            {post.image && (
              <img src={`${API_URL}/uploads/${post.image}`} alt={post.title} />
            )}

            <p className="post-description">{post.description}</p>

            <div className="actions">
              <Link href="/" className="btn btn-grey">
                Back to Home
              </Link>
              <Link href={`/edit/${post.id}`} className="btn">
                Edit
              </Link>
              <button type="button" onClick={deletePost} className="btn btn-danger">
                Delete
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function PostDetails() {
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
      <PostDetailsContent />
    </Suspense>
  );
}
