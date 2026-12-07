# Blog Management Application

A full-stack Blog Management Application built with Next.js (frontend), Node.js with Express.js (backend), and MySQL (database).

## Features

- Display all blog posts on the homepage
- View individual blog post details
- Create new blog posts with image upload and form validation
- Edit existing blog posts (including optional image replacement)
- Delete blog posts (removes database record and uploaded image)

## Project Structure

- `client/` - Next.js frontend
- `server/` - Node.js & Express.js REST API
- `database.sql` - MySQL database and table schema

## Prerequisites

- Node.js (v18 or higher)
- MySQL Server (or XAMPP / Laragon / MySQL Workbench)

## Setup Instructions

### 1. Database Setup

1. Start your MySQL server.
2. Run the SQL script in `database.sql` using MySQL Workbench, phpMyAdmin, or the MySQL terminal:
   ```sql
   CREATE DATABASE IF NOT EXISTS blog_db;
   USE blog_db;
   ```
   (Import or execute the full `database.sql` file to create the `posts` table.)

### 2. Backend Setup (`server/`)

1. Open a terminal in the `server` folder:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to `.env` and update your MySQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=blog_db
   DB_PORT=3306
   ```
3. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000`.

### 3. Frontend Setup (`client/`)

1. Open a second terminal in the `client` folder:
   ```bash
   cd client
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## REST API Endpoints

- `GET /api/posts` - Get all blog posts
- `GET /api/posts/:id` - Get a single blog post by ID
- `POST /api/posts` - Create a new blog post (`multipart/form-data`)
- `PUT /api/posts/:id` - Update an existing blog post (`multipart/form-data`)
- `DELETE /api/posts/:id` - Delete a blog post by ID
