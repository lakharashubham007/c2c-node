

const express = require("express");
const router = express.Router();
const { shortNewsController } = require("../../../controllers");

router.get("/short-news-list",  shortNewsController.loadPublishedShortNews);


module.exports = router;