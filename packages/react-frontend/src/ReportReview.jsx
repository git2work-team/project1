import React, { useState } from "react";
import { reportReview } from "./api.js";
import { getCurrentUser } from "./auth.js";

// Same values the backend accepts (REPORT_REASONS in review-report.js)
const REASONS = [
  { value: "spam", label: "Spam" },
  { value: "rude", label: "Rude or offensive" },
  { value: "off-topic", label: "Not about this restaurant" },
  { value: "other", label: "Other" },
];

// A Report button under a review. Clicking it opens a small form to pick a reason.
function ReportReview(props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [reported, setReported] = useState(false);

  function handleOpen() {
    if (!getCurrentUser()) {
      setMessage("Please sign in to report a review");
      return;
    }
    setMessage("");
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    try {
      await reportReview(props.reviewId, reason, details);
      setReported(true);
      setOpen(false);
    } catch (error) {
      // e.g. "You already reported this review" from the backend
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  }

  if (reported) {
    return <p className="reportMessage">Thanks, this review was reported.</p>;
  }

  if (!open) {
    return (
      <div className="reportReview">
        <button type="button" className="reportButton" onClick={handleOpen}>
          Report
        </button>
        {message && <p className="reportMessage">{message}</p>}
      </div>
    );
  }

  return (
    <form className="reportReview reportForm" onSubmit={handleSubmit}>
      <label>
        Why are you reporting this review?
        <select value={reason} onChange={(event) => setReason(event.target.value)}>
          {REASONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        More details (optional)
        <textarea
          value={details}
          maxLength={500}
          rows={2}
          onChange={(event) => setDetails(event.target.value)}
        />
      </label>
      {message && <p className="reportMessage">{message}</p>}
      <div className="reportFormButtons">
        <button type="submit" disabled={sending}>
          {sending ? "Sending..." : "Send report"}
        </button>
        <button type="button" className="reportButton" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ReportReview;
