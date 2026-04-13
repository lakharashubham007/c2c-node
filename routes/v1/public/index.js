const express = require("express");
const authRoute = require("./auth.route");
const sideBarMenu = require("./sidebarMenu.route")
const imageRoute = require('./images.route')
const permission = require('./permission.route')
const newsRoute = require('./news.route')
const categoryRoute = require('./category.route')
const videoRoute = require('./videos.route');
const shortNewsRoute = require('./shortNews.route');
const subCategoryRoute = require('./subCategory.route');
const latestReviewRoute = require('./latestReview.route');
const articleRoute = require('./article.route');
const videoNewsRoute = require('./longVideo.route');


const router = express.Router();



router.use("/auth", authRoute);
router.use("/menus", sideBarMenu);
router.use("/permission",permission)
router.use("/get-Images", imageRoute);
router.use("/get-Videos", videoRoute);
router.use("/news", newsRoute);
router.use("/category", categoryRoute);
router.use("/shortNews", shortNewsRoute);
router.use("/sub-category", subCategoryRoute);
router.use("/latestReview", latestReviewRoute);
router.use("/article", articleRoute);
router.use("/videoNews", videoNewsRoute);


module.exports = router;