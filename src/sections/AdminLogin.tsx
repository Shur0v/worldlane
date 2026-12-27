"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  return (
    <main className="admin-login">
      <div className="admin-login-brand">
        <Link href="/" className="admin-logo" aria-label="WORLDLANE home" />
        <div>
          <p className="admin-eyebrow">WORLDLANE EDITORIAL</p>
          <h1>
            Stories start
            <br />
            with a point of view.
          </h1>
          <p>Fashion. Culture. Creativity.</p>
        </div>
        <span>THE WORLDLANE CONTENT STUDIO</span>
      </div>
      <div className="admin-login-panel">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            router.push("/admin");
          }}
        >
          <p className="admin-eyebrow">WELCOME BACK</p>
          <h2>Admin Login</h2>
          <p>Preview the WORLDLANE content studio with sample credentials.</p>
          <label className="admin-field">
            Admin ID
            <input
              autoComplete="off"
              placeholder="Sample admin ID"
              required
            />
          </label>
          <label className="admin-field">
            Password
            <input
              type="password"
              autoComplete="off"
              placeholder="Sample password"
              required
            />
          </label>
          <button className="admin-button admin-button-red">
            Open Studio
          </button>
          <small>Any sample values will open the preview.</small>
          <Link href="/">Back to WORLDLANE</Link>
        </form>
      </div>
    </main>
  );
}
