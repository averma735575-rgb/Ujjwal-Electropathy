import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="page section">
      <div className="container notfound-card">
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist. Return to the homepage to continue.</p>
        <Link className="btn primary" to="/">Go Home</Link>
      </div>
    </section>
  );
}
