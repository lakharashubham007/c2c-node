

const express = require("express");
const { subCategoryController } = require("../../../controllers");
const router = express.Router();

router.get("/sub-category-list", subCategoryController.getAllActiveSubCategories );


module.exports = router;