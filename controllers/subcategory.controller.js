const { subCategoryService } = require("../services");

/**
 * Create SubCategory
 */
const createSubCategory = async (req, res) => {
  try {
    const image = req.file ? req.file.filename : null;

    const data = {
      ...req.body,
      image,
      createdAt: new Date(),
    };

    const result = await subCategoryService.createSubCategory(data);
    res.status(201).json(result);
  } catch (error) {
    console.error("Error creating subCategory:", error);
    res.status(error.status || 500).json({ message: error.message || "Internal server error" });
  }
};

/**
 * Get all SubCategories
 */
const getAllSubCategories = async (req, res) => {
  try {
    
    const { page, limit, sort, search  } = req.query;
    const result = await subCategoryService.getAllSubCategories({
      page,
      limit,
      sort,
      search,
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching subCategories:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Get SubCategory by ID
 */
const getSubCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await subCategoryService.getSubCategoryById(id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching subCategory:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Update SubCategory
 */
const updateSubCategory = async (req, res) => {
  try {
    const image = req.file ? req.file.filename : req.body.image;

    const rawId = req.params.id || req.body._id;
    const data = {
      ...req.body,
      image,
    };

    const result = await subCategoryService.updateSubCategory(rawId, data);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error updating subCategory:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Delete SubCategory
 */
const deleteSubCategory = async (req, res) => {
  try {
    const result = await subCategoryService.deleteSubCategory(req.params.id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error deleting subCategory:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Update SubCategory Status (isActive)
 */
const updateSubCategoryStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const { id } = req.params;

    const result = await subCategoryService.updateSubCategoryStatus(id, isActive);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error changing subCategory status:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const getSubCategoriesController = async (req, res) => {
  try {
    const categoryId = req.params.id; // match the route param

    if (!categoryId) {
      return res.status(400).json({ success: false, message: "Category Id is required" });
    }

    const result = await subCategoryService.getSubCategoriesByCategoryId(categoryId);

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getSubCategoriesBySlugController = async (req, res) => {
  try {
    const categorySlug = req.params.slug; // match the route param

    if (!categorySlug) {
      return res.status(400).json({ success: false, message: "Category Slug is required" });
    }

    const result = await subCategoryService.getSubCategoriesByCategorySlug(categorySlug);

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Get all ACTIVE SubCategories (Public / Admin)
 */
const getAllActiveSubCategories = async (req, res) => {
  try {
    const result = await subCategoryService.getAllActiveSubCategories();

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching active subCategories:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


module.exports = {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory,
  updateSubCategoryStatus,
  getSubCategoriesController,
  getSubCategoriesBySlugController,
  getAllActiveSubCategories,
};
