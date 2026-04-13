const { SubCategory, Category } = require("../models");
const { deleteFile } = require("../utils/fileHelper");

// CREATE SUBCATEGORY
const createSubCategory = async (data) => {
  const subCategory = await SubCategory.create(data);
  return {
    success: true,
    message: "SubCategory created successfully",
    data: subCategory,
  };
};

// GET ALL SUBCATEGORIES
const getAllSubCategories = async ({  page = 1, limit = 10, sort = "", search = ""  }) => {
  const query = {};

  // Filter by subcategory name if search is provided
  if (search) {
    query.subCategoryName = { $regex: search, $options: "i" };
  }

  const skip = (page - 1) * limit;

  const subCategories = await SubCategory.find(query)
    .sort(sort || { createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("categoryId", "categoryName"); // populate category name

  const total = await SubCategory.countDocuments(query);

  return {
    success: true,
    message: "SubCategories fetched successfully",
    data: {
      subCategories,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalItems: total,
    },
  };
};


// GET SUBCATEGORY BY ID
const getSubCategoryById = async (id) => {
  const subCategory = await SubCategory.findById(id).populate("categoryId", "categoryName totalVote");
  if (!subCategory) {
    return { success: false, message: "SubCategory not found", data: null };
  }
  return {
    success: true,
    message: "SubCategory fetched successfully",
    data: subCategory,
  };
};

// UPDATE SUBCATEGORY
const updateSubCategory = async (id, data) => {
  const subCategory = await SubCategory.findById(id);

  if (!subCategory) {
    return { success: false, message: "SubCategory not found", data: null };
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined && subCategory[key] !== data[key]) {
      subCategory[key] = data[key];
    }
  });

  await subCategory.save();

  return {
    success: true,
    message: "SubCategory updated successfully",
    data: subCategory,
  };
};

// DELETE SUBCATEGORY
const deleteSubCategory = async (id) => {
  try {
    const subCategory = await SubCategory.findById(id);
    if (!subCategory) {
      return { success: false, message: "SubCategory not found" };
    }

    // delete image
    if (subCategory.image) deleteFile(subCategory.image);

    await SubCategory.findByIdAndDelete(id);

    return { success: true, message: "SubCategory deleted successfully" };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// CHANGE STATUS
const updateSubCategoryStatus = async (id, isActive) => {
  const statusBoolean = isActive === true || isActive === "true";

  const subCategory = await SubCategory.findByIdAndUpdate(
    id,
    { isActive: statusBoolean },
    { new: true }
  );

  if (!subCategory) {
    return { success: false, message: "SubCategory not found", data: null };
  }

  const status = statusBoolean ? "Active" : "Inactive";

  return {
    success: true,
    message: `SubCategory ${status} successfully`,
    data: subCategory,
  };
};

const getSubCategoriesByCategoryId = async (categoryId) => {
  
  if (!categoryId) throw new Error("Category ID is required");

  const subCategories = await SubCategory.find({ categoryId });

  return {
    success: true,
    message: "Subcategories fetched successfully",
    data: subCategories,
  };
};

const getSubCategoriesByCategorySlug = async (categorySlug) => {
  const categoryId = await Category.find({ categorySlug })
  
  if (!categoryId) throw new Error("Category ID is required");

  const subCategories = await SubCategory.find({ categoryId });

  return {
    success: true,
    message: "Subcategories fetched successfully",
    data: subCategories,
  };
};

// GET ALL ACTIVE SUBCATEGORIES
const getAllActiveSubCategories = async () => {
  const subCategories = await SubCategory.find({ isActive: true })
    .sort({ createdAt: -1 })
    .populate("categoryId", "categoryName categorySlug");

  return {
    success: true,
    message: "Active subcategories fetched successfully",
    data: subCategories,
  };
};


module.exports = {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory,
  updateSubCategoryStatus,
  getSubCategoriesByCategoryId,
  getSubCategoriesByCategorySlug,
  getAllActiveSubCategories,
};
