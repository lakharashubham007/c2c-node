const { Article } = require("../models");
const fs = require("fs");
const path = require("path");

const statusEnum = ["draft", "review", "scheduled", "published", "archived"];

/* ---------------- CREATE ---------------- */
const createArticle = async (data) => {
  const article = await Article.create(data);

  return {
    success: true,
    message: "Article created successfully",
    data: article,
  };
};

/* ---------------- SEARCH BUILDER ---------------- */
const buildSearchQuery = async (search) => {
  if (!search) return {};

  const regex = { $regex: search, $options: "i" };

  return {
    $or: [{ title: regex }, { slug: regex }, { tags: regex }],
  };
};

/* ---------------- GET ALL ---------------- */
const getAllArticles = async ({ page = 1, limit = 10, search = "" }) => {
  const pageNumber = Math.max(1, parseInt(page));
  const limitNumber = Math.max(1, parseInt(limit));
  const skip = (pageNumber - 1) * limitNumber;

  const query = await buildSearchQuery(search);

  const [items, total] = await Promise.all([
    Article.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber)

      // ✅ Populate Author
      .populate({
        path: "authorId",
        select: "firstName lastName email",
      })

      // ✅ Populate Category
      .populate({
        path: "categoryId",
        select: "categoryName",
      }),

    Article.countDocuments(query),
  ]);

  return {
    items,
    total,
    page: pageNumber,
    limit: limitNumber,
    totalPages: Math.ceil(total / limitNumber) || 1,
  };
};

/* ---------------- GET BY ID ---------------- */
const getArticleById = async (id) => {
  return Article.findById(id)
    .populate("authorId", "firstName lastName email")
    .populate("categoryId", "categoryName")
    .populate("subCategoryId", "subCategoryName");
};

/* ---------------- UPDATE ---------------- */
const updateArticle = async (id, data) => {
  const currentArticle = await Article.findById(id);
  if (!currentArticle) {
    throw new Error("Article not found");
  }

  // Handle gallery images deletion
  if (data.gallery_images !== undefined) {
    const currentGallery = currentArticle.gallery_images || [];
    const newGallery = data.gallery_images || [];

    const removedImages = currentGallery.filter(
      (img) => !newGallery.includes(img)
    );

    for (const img of removedImages) {
      const fullPath = path.join(__dirname, "../images", img);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
  }

  return Article.findByIdAndUpdate(id, data, { new: true }).populate(
    "authorId",
    "firstName lastName email"
  );
};

/* ---------------- DELETE ---------------- */
const deleteArticle = async (id) => {
  return Article.findByIdAndDelete(id);
};

/* ---------------- CHANGE STATUS ---------------- */
const changeStatus = async (id, status) => {

  return Article.findByIdAndUpdate(
    id,
    {
      status: status,
    },
    { new: true }
  ).populate("authorId", "firstName lastName email");
};

const getPublicArticles = async () => {
  const now = new Date();

  const articles = await Article.find({
    status: true,

    // ✅ must be published already
    publishDate: { $lte: now },

    // ✅ expiry logic
    $or: [
      // Case 1: Always publish (never expires)
      { alwaysPublish: true },

      // Case 2: Has expiry date and not expired yet
      {
        alwaysPublish: false,
        expiryDate: { $gte: now },
      },
    ],
  })
    .sort({ createdAt: -1 })

    // Populate Author
    .populate({
      path: "authorId",
      select: "firstName lastName email",
    })

    // Populate Category
    .populate({
      path: "categoryId",
      select: "categoryName slug",
    })

    // Populate Sub Category
    .populate({
      path: "subCategoryId",
      select: "subCategoryName slug",
    });

  return articles;
};


/* ---------------- GET PUBLIC ARTICLE BY SLUG ---------------- */
const getPublicArticleBySlug = async (slug) => {
  const now = new Date();

  const article = await Article.findOne({
    slug: slug,
    status: true,
  })
    .populate({
      path: "authorId",
      select: "firstName lastName email",
    })
    .populate({
      path: "categoryId",
      select: "categoryName slug",
    })
    .populate({
      path: "subCategoryId",
      select: "subCategoryName slug",
    });

  const relatedArticle = await Article.find({
    _id: { $ne: article._id },              // ❌ exclude current news
    status: true,
  })
    .sort({ publishDate: -1 })       // latest first
    .limit(6)
    .populate({
      path: "authorId",
      select: "firstName lastName",
    })
    .populate({
      path: "categoryId",
      select: "categoryName slug",
    });

  return { article, relatedArticle };
};

/* ---------------- REMOVE THUMBNAIL IMAGE ---------------- */
const removeThumbnailImage = async (id) => {
  const article = await Article.findById(id);
  if (!article) {
    throw new Error("Article not found");
  }

  const imagePath = article.thumbnail;
  if (imagePath) {
    const fullPath = path.join(__dirname, "../../images", imagePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  article.thumbnail = null;
  await article.save();

  return article;
};

/* ---------------- REMOVE GALLERY IMAGE ---------------- */
const removeGalleryImage = async (id, imageName) => {
  const article = await Article.findById(id);
  if (!article) {
    throw new Error("Article not found");
  }

  const imagePath = imageName;
  if (imagePath) {
    const fullPath = path.join(__dirname, "../../images", imagePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  article.gallery_images = article.gallery_images.filter(
    (img) => img !== imageName
  );
  await article.save();

  return article;
};

module.exports = {
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
  changeStatus,
  getPublicArticles,
  getPublicArticleBySlug,
  removeThumbnailImage,
  removeGalleryImage,
};
