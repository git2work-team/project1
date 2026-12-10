import React, { useState } from "react";

// A person's profile photo, or the default person icon if they have none (or the photo
// can't be loaded). It has no size of its own: the parent decides the size and crops it
// into a circle with CSS (see Navbar.css, Settings.css and RestaurantPage.css).
function Avatar({ url, alt = "" }) {
  // remembers which url failed to load, so a different url is still tried
  const [failedUrl, setFailedUrl] = useState(null);

  if (url && url !== failedUrl) {
    return <img className="avatar-img" src={url} alt={alt} onError={() => setFailedUrl(url)} />;
  }

  return (
    <svg
      className="avatar-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="12" cy="6" r="4" />
      <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
    </svg>
  );
}

export default Avatar;
