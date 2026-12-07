"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await fetch(`${API_URL}/api/posts`);
        if (!res.ok) {
          throw new Error("Failed to load posts");
        }
        const data = await res.json();
        setPosts(data);
      } catch (error) {
        console.error(error);
        setErrorMessage("Error loading posts. Please make sure the backend server is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  async function deletePost(id) {
    const confirmBox = window.confirm("Are you sure you want to delete this post?");
    if (!confirmBox) return;

    try {
      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete post");
      }

      const updatedPosts = posts.filter((post) => post.id !== id);
      setPosts(updatedPosts);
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
          <Link href="/create" className="btn">
            Create Post
          </Link>
        </div>
        <hr className="header-line" />
      </header>

      <main className="container">
        {loading && <p>Loading posts...</p>}

        {!loading && errorMessage && <p className="error-text">{errorMessage}</p>}

        {!loading && !errorMessage && posts.length === 0 && (
          <p>No posts found. Click Create Post to add one!</p>
        )}

        {!loading &&
          posts.map((post) => (
            <div key={post.id} className="card">
              <h2>{post.title}</h2>
              <p className="post-date">
                Published: {new Date(post.publish_date).toLocaleDateString()}
              </p>

              {post.image && (
                <img src={`${API_URL}/uploads/${post.image}`} alt={post.title} />
              )}

              <p>
                {post.description.length > 120
                  ? post.description.slice(0, 120) + "..."
                  : post.description}
              </p>

              <div className="actions">
                <Link href={`/posts/${post.id}`} className="btn">
                  Read More
                </Link>
                <Link href={`/edit/${post.id}`} className="btn btn-grey">
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => deletePost(post.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </main>
    </div>
  );
}
