

const express = require("express");
const { categoryController } = require("../../../controllers");
const router = express.Router();

router.get("/category-list", categoryController.loadPublicCategory );


module.exports = router;