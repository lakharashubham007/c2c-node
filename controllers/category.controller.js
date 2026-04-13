const { categoryService } = require("../services");
const slugify = require("slugify"); // to generate slug from categoryName

/**
 * Create Category
 */
const createCategory = async (req, res) => {
  try {
    const userId = req.user?.sub || null;
    const image = req.file ? req.file.filename : null;

    const data = {
      ...req.body,
      image,
      createdBy: userId,
      updatedBy: userId,
    };
    

    const result = await categoryService.createCategory(data, userId);
    res.status(201).json(result);
  } catch (error) {
    console.error("Error creating category:", error);
    res
      .status(error.status || 500)
      .json({ message: error.message || "Internal server error" });
  }
};

/**
 * Get All Categories
 */
const getAllCategories = async (req, res) => {
  try {
    const { page, limit, sort, search } = req.query;

    const result = await categoryService.getAllCategories({
      page,
      limit,
      sort,
      search,
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Get Category by ID
 */
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await categoryService.getCategoryById(id);

    if (!result.success) {
      return res.status(204).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Update Category
 */
const updateCategory = async (req, res) => {
  try {
    
    const rawId = req.params.id || req.body._id;
    const image = req.file ? req.file.filename : req.body.image;

    const userId = req.user?.sub;
    const data = {
      ...req.body,
      image,
      slug: req.body.categoryName
        ? slugify(req.body.categoryName, { lower: true, strict: true })
        : undefined,
    };

    const result = await categoryService.updateCategory(rawId, userId, data);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Delete Category
 */
const deleteCategory = async (req, res) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

/**
 * Update Category Status (Active/Inactive)
 */
const updateCategoryStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const { id } = req.params;

    const result = await categoryService.updateCategoryStatus(id, isActive);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error changing category status:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const updateCategoryDisplayStatus = async (req, res) => {
  try {
    const { isDisplay } = req.body;
    const { id } = req.params;

    const result = await categoryService.updateCategoryDisplayStatus(id, isDisplay);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("Error changing category status:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const loadPublicCategory = async (req, res) => {
  try {
    const result = await categoryService.loadPublicCategory();

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  updateCategoryStatus,
  loadPublicCategory,
  updateCategoryDisplayStatus,
};
