const express = require("express");
const roles = require("./role.route");
const employee = require("./employee.route");
const news = require("./news.route");
const author = require("./author.route");
const categoryRoute = require('./category.route')
const subCategoryRoute = require('./subCategory.route')
const shortRoute = require('./shortNews.route')
const latestReviewRoute = require('./latestReview.route')
const articleRoute = require('./article.route')
const videoNewsRoute = require('./videoNews.routes')
const analyticsRoute = require('./analytics.route')

const router = express.Router();

router.use("/role", roles);
router.use("/employee", employee);
router.use("/news", news);
router.use("/author", author);
router.use("/category", categoryRoute);
router.use("/sub-category", subCategoryRoute);
router.use("/shortNews", shortRoute);
router.use("/latestReview", latestReviewRoute);
router.use("/article", articleRoute);
router.use("/videoNews", videoNewsRoute);
router.use("/analytics", analyticsRoute);


module.exports = router;