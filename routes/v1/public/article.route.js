

const express = require("express");
const {  articleController } = require("../../../controllers");
const router = express.Router();

router.get("/article-list", articleController.getPublicArticles );

router.get("/article-by-slug/:slug", articleController.getPublicArticleBySlug);


module.exports = router;