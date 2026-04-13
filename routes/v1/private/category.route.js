const express = require("express");
const router = express.Router();
const { categoryController } = require("../../../controllers");
const { Authentication, Authorization } = require("../../../middleware");
const multer = require("multer");
const path = require("path");

// Multer config for single image upload
const upload = multer({
    storage: multer.diskStorage({
      destination: function (req, file, cb) {
        cb(null, "images"); // Save images in 'images' folder
      },
      filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const trimmedName = file.originalname.trim().replace(/\s+/g, '_');
        cb(null, uniqueSuffix + '_' + trimmedName);
      },
    }),
  }).single("image"); // single image for subcategory
  
// CREATE CATEGORY
router.post("/create-category", Authentication, Authorization, upload, categoryController.createCategory);
// GET ALL CATEGORIES
router.get("/category-list",  categoryController.getAllCategories);
// GET CATEGORY BY ID
router.get("/get-category/:id", Authentication, Authorization, categoryController.getCategoryById);
// UPDATE CATEGORY
router.put("/edit-category/:id", Authentication, Authorization, upload, categoryController.updateCategory);
// DELETE CATEGORY
router.delete("/delete-category/:id", Authentication, Authorization, categoryController.deleteCategory);
// UPDATE CATEGORY STATUS (Active/Inactive)
router.patch("/update-category-status/:id", Authentication, Authorization, categoryController.updateCategoryStatus);

router.patch("/update-category-display-status/:id", Authentication, Authorization, categoryController.updateCategoryDisplayStatus);

module.exports = router;
