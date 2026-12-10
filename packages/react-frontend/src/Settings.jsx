import React, { useState, useEffect, useMemo } from "react";
import { getCurrentUser, updateCurrentUser } from "./auth";
import { getUserById, updateUser, uploadProfilePhoto } from "./api";
import Avatar from "./Avatar";
import { USER_RESTRICTIONS } from "./dietaryRestrictions.js";
import "./Settings.css";

const MAX_BIO_LENGTH = 500;
// same limits as the backend (tables/user.js)
const MAX_LIST_ITEMS = 20;
const MAX_ITEM_LENGTH = 50;

// "peanuts, shellfish" -> ["peanuts", "shellfish"] (trimmed, blanks dropped)
function textToList(text) {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
}

// Returns an error message if the list is too long, or "" if it is fine
function checkList(list, label) {
  if (list.length > MAX_LIST_ITEMS) {
    return `${label}: add at most ${MAX_LIST_ITEMS} items`;
  }
  if (list.some((item) => item.length > MAX_ITEM_LENGTH)) {
    return `${label}: each item can be at most ${MAX_ITEM_LENGTH} characters`;
  }
  return "";
}

// Turns what the backend sent into the text shown in the form
function userToForm(saved) {
  return {
    fullName: saved.fullName || "",
    bio: saved.bio || "",
    dietaryRestrictions: (saved.dietaryRestrictions || []).filter((item) =>
      USER_RESTRICTIONS.includes(item)
    ),
    dislikedFoods: (saved.dislikedFoods || []).join(", "),
  };
}

function Settings() {
  const user = getCurrentUser();
  const [form, setForm] = useState({
    fullName: "",
    bio: "",
    dietaryRestrictions: [],
    dislikedFoods: "",
  });
  const [savedPhotoUrl, setSavedPhotoUrl] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(user));
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // { type: "success" | "error", text } shown above the Save button
  const [message, setMessage] = useState(null);

  // Show the picked photo in the circle before anything is uploaded
  const previewUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : ""), [photo]);
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Only logged in people can see this page. Sending everyone else to log in is
  // only for convenience, the backend still checks the token on every request.
  useEffect(() => {
    if (!user) {
      window.location.href = "/Login";
    }
  }, []);

  // Fill the form with what is saved on the server
  useEffect(() => {
    if (!user) {
      return undefined;
    }
    let isCancelled = false;
    getUserById(user._id)
      .then((saved) => {
        if (!isCancelled) {
          setForm(userToForm(saved));
          setSavedPhotoUrl(saved.profileImageUrl || null);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        if (!isCancelled) {
          setLoadError(error.message);
          setIsLoading(false);
        }
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  if (!user) {
    return null;
  }

  // If loading failed there is nothing to edit. Showing an empty form could let someone
  // save blanks over their real bio and dietary restrictions, so the form is not shown at all.
  if (loadError) {
    return (
      <div className="settings-page">
        <h1>Settings</h1>
        <p className="settings-message settings-message-error" role="alert">
          Could not load your settings: {loadError}
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="settings-page">
        <h1>Settings</h1>
        <p className="settings-hint">Loading your settings...</p>
      </div>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setMessage(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const fullName = form.fullName.trim();
    const dislikedFoods = textToList(form.dislikedFoods);

    const problem =
      (fullName === "" && "Enter your name") ||
      checkList(dislikedFoods, "Foods I don't eat");
    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    setIsSaving(true);
    setMessage(null);
    // email is not sent, so it can't be changed from this page
    const fields = {
      fullName,
      bio: form.bio,
      dietaryRestrictions: form.dietaryRestrictions,
      dislikedFoods,
    };

    // Upload a new photo first. If that fails nothing is saved, so the profile never half saves.
    const photoStep = photo
      ? uploadProfilePhoto(user._id, photo).then((url) => {
          fields.profileImageUrl = url;
        })
      : Promise.resolve();
    if (!photo && removePhoto) {
      fields.profileImageUrl = null;
    }

    photoStep
      .then(() => updateUser(user._id, fields))
      .then((saved) => {
        setForm(userToForm(saved));
        setSavedPhotoUrl(saved.profileImageUrl || null);
        setPhoto(null);
        setRemovePhoto(false);
        updateCurrentUser({
          fullName: saved.fullName,
          profileImageUrl: saved.profileImageUrl || null,
        });
        setMessage({ type: "success", text: "Saved" });
      })
      .catch((error) => setMessage({ type: "error", text: error.message }))
      .finally(() => setIsSaving(false));
  }

  function handleRestrictionChange(event) {
    const { value, checked } = event.target;
    const others = form.dietaryRestrictions.filter((item) => item !== value);
    setForm({ ...form, dietaryRestrictions: checked ? [...others, value] : others });
    setMessage(null);
  }

  function handlePhotoPick(event) {
    setPhoto(event.target.files[0] || null);
    setRemovePhoto(false);
    setMessage(null);
  }

  function handleRemovePhoto() {
    setPhoto(null);
    setRemovePhoto(true);
    setMessage(null);
  }

  // new pick first, then the saved photo (unless it is being removed)
  const shownPhoto = previewUrl || (removePhoto ? null : savedPhotoUrl);

  return (
    <div className="settings-page">
      <form className="settings-card" onSubmit={handleSubmit}>
        <h1>Settings</h1>

        <div className="settings-photo-row">
          <div className="settings-avatar">
            <Avatar url={shownPhoto} alt="Profile" />
          </div>
          <div>
            <label htmlFor="photo">Profile photo</label>
            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoPick}
            />
            <p className="settings-hint">JPG, PNG or WebP</p>
            {shownPhoto && (
              <button type="button" className="settings-remove-photo" onClick={handleRemovePhoto}>
                Remove photo
              </button>
            )}
          </div>
        </div>

        <label htmlFor="fullName">Name</label>
        <input
          type="text"
          id="fullName"
          name="fullName"
          maxLength={100}
          value={form.fullName}
          onChange={handleChange}
        />

        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          name="bio"
          rows="4"
          maxLength={MAX_BIO_LENGTH}
          placeholder="Tell people a little about yourself"
          value={form.bio}
          onChange={handleChange}
        />
        <p className="settings-hint">
          {form.bio.length}/{MAX_BIO_LENGTH}
        </p>

        <fieldset className="settings-restrictions">
          <legend>Dietary restrictions</legend>
          <div className="settings-checkboxes">
            {USER_RESTRICTIONS.map((restriction) => (
              <label key={restriction}>
                <input
                  type="checkbox"
                  value={restriction}
                  checked={form.dietaryRestrictions.includes(restriction)}
                  onChange={handleRestrictionChange}
                />
                {restriction}
              </label>
            ))}
          </div>
          <p className="settings-hint">Menus will only show items that fit these.</p>
        </fieldset>

        <label htmlFor="dislikedFoods">Foods I don&apos;t eat</label>
        <input
          type="text"
          id="dislikedFoods"
          name="dislikedFoods"
          placeholder="Separate with commas, e.g. pork, mushrooms"
          value={form.dislikedFoods}
          onChange={handleChange}
        />

        {message && (
          <p
            className={`settings-message settings-message-${message.type}`}
            role={message.type === "error" ? "alert" : "status"}
          >
            {message.text}
          </p>
        )}

        <button type="submit" className="settings-save" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}

export default Settings;
