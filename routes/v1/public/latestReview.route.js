

const express = require("express");
const router = express.Router();
const { latestReviewController } = require("../../../controllers");

/* 🌍 Public Published Reviews */
router.get(
    "/published-latest-reviews",
    latestReviewController.loadPublishedLatestReviews
);

router.get("/review-by-slug/:slug", latestReviewController.getPublicReviewBySlug);


module.exports = router;