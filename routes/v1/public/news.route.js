

const express = require("express");
const router = express.Router();
const { newsController } = require("../../../controllers");

router.get("/news-list", newsController.getPublicNews);
router.get("/news-by-slug/:slug", newsController.getPublicNewsBySlug);
router.get("/news-by-category/:slug", newsController.getPublicNewsByCategory);

module.exports = router;