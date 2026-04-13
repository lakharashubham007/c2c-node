const express = require("express");
const router = express.Router();
const { subCategoryController } = require("../../../controllers");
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

// Create SubCategory
router.post("/create-subcategory", Authentication, Authorization, upload, subCategoryController.createSubCategory);

// Get all SubCategories
router.get("/subcategory-list",  subCategoryController.getAllSubCategories);

// Get SubCategory by ID
router.get("/get-subcategory/:id", Authentication, Authorization, subCategoryController.getSubCategoryById);

// Update SubCategory
router.put("/edit-subcategory/:id", Authentication, Authorization, upload, subCategoryController.updateSubCategory);

// Delete SubCategory
router.delete("/delete-subcategory/:id", Authentication, Authorization, subCategoryController.deleteSubCategory);

// Update SubCategory Status (isActive)
router.patch("/update-subcategory-status/:id", Authentication, Authorization, subCategoryController.updateSubCategoryStatus);

router.get("/subcategory/:slug", subCategoryController.getSubCategoriesBySlugController);
router.get("/subcategory-by-id/:id", subCategoryController.getSubCategoriesController);

// router.get("/:slug", subCategoryController.getSubCategoriesController);

module.exports = router;
