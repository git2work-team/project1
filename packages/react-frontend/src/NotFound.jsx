import React from "react";

// Shown when the URL does not match any page in MyApp
function NotFound() {
  return (
    <main className="small-container content-section text-center">
      <h1>Page not found</h1>
      <p>We could not find that page.</p>
      <p>
        <a href="/Browse">Browse restaurants</a> or go back <a href="/">home</a>.
      </p>
    </main>
  );
}

export default NotFound;
