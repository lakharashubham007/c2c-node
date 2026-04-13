const { Category } = require("../models");
const { deleteFile } = require("../utils/fileHelper"); // optional if you plan to handle category images

// CREATE CATEGORY
const createCategory = async (data, userId) => {
  const category = await Category.create({
    ...data,
    createdBy: userId,
    updatedBy: userId,
  });

  return {
    success: true,
    message: "Category created successfully",
    data: category,
  };
};

// GET ALL CATEGORIES
const getAllCategories = async ({ page = 1, limit = 30, sort = "", search = "" }) => {
  const query = {};

  if (search) {
    query.$or = [
      { categoryName: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const categories = await Category.find(query)
    .sort(sort || { createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Category.countDocuments(query);

  return {
    success: true,
    message: "Categories fetched successfully",
    data: {
      categories,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalItems: total,
    },
  };
};

// GET CATEGORY BY ID
const getCategoryById = async (id) => {
  const category = await Category.findById(id);
  if (!category) {
    return { success: false, message: "Category not found", data: null };
  }
  return {
    success: true,
    message: "Category fetched successfully",
    data: category,
  };
};

// UPDATE CATEGORY
const updateCategory = async (id, userId, data) => {
  const category = await Category.findById(id);
  if (!category) {
    return { success: false, message: "Category not found", data: null };
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined && category[key] !== data[key]) {
      category[key] = data[key];
    }
  });

  category.updatedBy = userId;
  await category.save();

  return {
    success: true,
    message: "Category updated successfully",
    data: category,
  };
};

// DELETE CATEGORY
const deleteCategory = async (id) => {
  try {
    const category = await Category.findById(id);
    if (!category) {
      return { success: false, message: "Category not found" };
    }

    // delete image if exists
    if (category.image) deleteFile(category.image);

    await Category.findByIdAndDelete(id);

    return { success: true, message: "Category deleted successfully" };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// CHANGE CATEGORY STATUS (isActive)
const updateCategoryStatus = async (id, isActive) => {
  const statusBoolean = isActive === true || isActive === "true";

  const category = await Category.findByIdAndUpdate(
    id,
    { isActive: statusBoolean },
    { new: true }
  );

  if (!category) {
    return { success: false, message: "Category not found", data: null };
  }

  const statusText = statusBoolean ? "Active" : "Inactive";

  return {
    success: true,
    message: `Category ${statusText} successfully`,
    data: category,
  };
};

const updateCategoryDisplayStatus = async (id, isDisplay) => {
  const statusBoolean = isDisplay === true || isDisplay === "true";

  // 🔍 CHECK CATEGORY EXISTS
  const existingCategory = await Category.findById(id);

  if (!existingCategory) {
    return { success: false, message: "Category not found", data: null };
  }

  // 🚫 BLOCK DISPLAY IF CATEGORY IS NOT ACTIVE
  if (statusBoolean && existingCategory.isActive === false) {
    return {
      success: false,
      message: "This category is not active now",
      data: null,
    };
  }

  // 🔴 TURN OFF DISPLAY
  if (!statusBoolean) {
    const category = await Category.findByIdAndUpdate(
      id,
      { isDisplay: false },
      { new: true }
    );

    return {
      success: true,
      message: "Category Inactive successfully",
      data: category,
    };
  }

  // 🟢 TURN ON DISPLAY (MAX 5 LOGIC)
  const activeDisplayedCategories = await Category.find({
    isDisplay: true,
  }).sort({ createdAt: 1 }); // ⏳ oldest first

  // 🔥 IF 5 ALREADY DISPLAYED → REMOVE OLDEST
  if (activeDisplayedCategories.length >= 5) {
    const oldestCategory = activeDisplayedCategories[0];

    await Category.findByIdAndUpdate(oldestCategory._id, {
      isDisplay: false,
    });
  }

  // ✅ ACTIVATE DISPLAY FOR REQUESTED CATEGORY
  const category = await Category.findByIdAndUpdate(
    id,
    { isDisplay: true },
    { new: true }
  );

  return {
    success: true,
    message: "Category Active successfully (Max 5 maintained)",
    data: category,
  };
};



const loadPublicCategory = async () => {
  const category = await Category.find({isActive:true});
  if (!category) {
    return { success: false, message: "Category not found", data: null };
  }
   return {
    success: true,
    message: `Category fetch successfully`,
    data: category,
  };

}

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
