const express = require("express");
const { videoNewsController } = require("../../../controllers");
const router = express.Router();


/* ================= PUBLIC VIDEO NEWS ================= */

/**
 * GET /public/video-news
 * Fetch all published video news
 */
router.get(
    "/video-news",
    videoNewsController.getPublishedVideoNews
);
router.get(
    "/video-news-by-slug/:slug",
    videoNewsController.getPublicVideoNewsBySlug
);
module.exports = router;
