import React, { useState, useEffect } from "react";

import "./Navbar.css";
import { getCurrentUser, logOut, USER_CHANGED_EVENT } from "./auth";
import { getUserById } from "./api";
import Avatar from "./Avatar";

function Navbar() {
  const [user, setUser] = useState(getCurrentUser);
  const [isOpen, setIsOpen] = useState(false);

  // Show the new name right away when it is changed on the settings page
  useEffect(() => {
    function refreshUser() {
      setUser(getCurrentUser());
    }
    window.addEventListener(USER_CHANGED_EVENT, refreshUser);
    return () => window.removeEventListener(USER_CHANGED_EVENT, refreshUser);
  }, []);

  // Check the saved user still exists. If they were deleted, api.js logs them out.
  useEffect(() => {
    if (user) {
      getUserById(user._id).catch((error) => console.log(error.message));
    }
  }, []);

  function handleLogOut(event) {
    event.preventDefault();
    logOut();
    window.location.href = "/";
  }

  return (
    <nav className="navbar">
      <a href="/" className="site-title">
        SLOFoods
      </a>

      <ul>
        <li>
          <a href="/Browse">Browse</a>
        </li>
        <li>
          <a href="/WantToTry">Saved</a>
        </li>
        <li className="profile-dropdown">
          <button
            className="profile-trigger"
            type="button"
            aria-label="Account options"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((current) => !current)}
          >
            <Avatar url={user?.profileImageUrl} />
          </button>

          {/* Only display the panel while open. */}
          {isOpen && (
            <div className="profile-panel">
              {user ? (
                <>
                  <a href="/" onClick={handleLogOut}>
                    Log out ({user.fullName})
                  </a>
                  <a href="/Settings">Settings</a>
                </>
              ) : (
                <a href="/Login">Log in</a>
              )}
            </div>
          )}
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
