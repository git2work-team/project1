import mongoose from "mongoose";

// The reasons a user can pick when they report a review
export const REPORT_REASONS = ["spam", "rude", "off-topic", "other"];

const ReviewReportSchema = new mongoose.Schema(
  {
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      required: true,
    },
    // the user who reported the review (not the review's author)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: REPORT_REASONS,
    },
    details: {
      type: String,
      trim: true,
      maxlength: [500, "Details are too long"],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// One report per user per review
ReviewReportSchema.index({ reviewId: 1, userId: 1 }, { unique: true });

const ReviewReport = mongoose.model("ReviewReport", ReviewReportSchema);

export default ReviewReport;
