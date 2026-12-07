import "./globals.css";

export const metadata = {
  title: "Blog App",
  description: "Simple Blog Management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}