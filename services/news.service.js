const { News } = require("../models");
const { deleteFile } = require("../utils/fileHelper");

const statusEnum = ["draft", "review", "scheduled", "published", "archived"];

/* ---------------- CREATE ---------------- */
const createNews = async (data) => {
  const news = await News.create(data);

  return {
    success: true,
    message: "News created successfully",
    data: news,
  };
};

/* ---------------- SEARCH BUILDER ---------------- */
const buildSearchQuery = async (search) => {
  if (!search) return {};

  const regex = { $regex: search, $options: "i" };

  return {
    $or: [
      { title: regex },
      { slug: regex },
      { tags: regex },
    ],
  };
};

/* ---------------- GET ALL ---------------- */
const getAllNews = async ({ page = 1, limit = 10, search = "" }) => {
  const pageNumber = Math.max(1, parseInt(page));
  const limitNumber = Math.max(1, parseInt(limit));
  const skip = (pageNumber - 1) * limitNumber;

  const query = await buildSearchQuery(search);

  const [items, total] = await Promise.all([
    News.find(query)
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

    News.countDocuments(query),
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
const getNewsById = async (id) => {
  return News.findById(id).populate(
    "authorId",
    "firstName lastName email"
  );
};

/* ---------------- UPDATE ---------------- */
const updateNews = async (id, data) => {
  const existingNews = await News.findById(id);
  if (!existingNews) return null;

  /* ================= COVER IMAGE ================= */
  if (
    data.cover_image &&
    existingNews.cover_image &&
    data.cover_image !== existingNews.cover_image
  ) {
    deleteFile(existingNews.cover_image);
  }

  /* ================= THUMBNAIL IMAGE ================= */
  if (
    data.thumbnail &&
    existingNews.thumbnail &&
    data.thumbnail !== existingNews.thumbnail
  ) {
    deleteFile(existingNews.thumbnail);
  }

  /* ================= GALLERY IMAGES ================= */
  if (Array.isArray(data.gallery_images)) {
    const oldImages = existingNews.gallery_images || [];
    const newImages = data.gallery_images || [];

    const removedImages = oldImages.filter(
      (img) => !newImages.includes(img)
    );

    removedImages.forEach(deleteFile);
  }

  /* ================= UPDATE DOCUMENT ================= */
  Object.assign(existingNews, data);
  await existingNews.save();

  return existingNews.populate(
    "authorId",
    "firstName lastName email"
  );
};


/* ---------------- DELETE ---------------- */
const deleteNews = async (id) => {
  const news = await News.findById(id);
  if (!news) return null;

  // 🧹 Delete cover image
  if (news.cover_image) {
    deleteFile(news.cover_image);
  }

  // 🧹 Delete thumbnail
  if (news.thumbnail) {
    deleteFile(news.thumbnail);
  }

  // 🧹 Delete gallery images
  if (Array.isArray(news.gallery_images)) {
    news.gallery_images.forEach(deleteFile);
  }

  await news.deleteOne();
  return news;
};


/* ---------------- CHANGE STATUS ---------------- */
const changeStatus = async (id, status) => {
  // Normalize status
  const normalizedStatus = statusEnum.includes(status)
    ? status
    : "draft";

  // Business rule
  const isPublished = normalizedStatus !== "draft";

  return News.findByIdAndUpdate(
    id,
    {
      status: normalizedStatus,
      isPublished: isPublished,
    },
    { new: true }
  ).populate("authorId", "firstName lastName email");
};

const getPublicNews = async (categoryId) => {
  const now = new Date();

  // Build query
  const query = {
    isPublished: true,
    publishDateTime: { $lte: now },
    $or: [
      { expireDateTime: null },
      { expireDateTime: { $gte: now } },
    ],
  };

  // Add category filter if provided
  if (categoryId) {
    query.categoryId = categoryId;
  }

  const news = await News.find(query)
    .sort({ createdAt: -1 })
    .populate({
      path: "authorId",
      select: "firstName lastName email",
    })
    .populate({
      path: "categoryId",
      select: "categoryName categorySlug",
    })
    .populate({
      path: "subCategoryId",
      select: "subCategoryName slug",
    });

  return news;
};


const getPublicNewsByCategorySlug = async (categorySlug) => {
  const now = new Date();

  const news = await News.find({
    isPublished: true,
    publishDateTime: { $lte: now },

    $or: [
      { expireDateTime: null },
      { expireDateTime: { $gte: now } },
    ],
  })
    .populate({
      path: "categoryId",
      match: { categorySlug },
      select: "categoryName categorySlug",
    })
    .populate({
      path: "authorId",
      select: "firstName lastName",
    })
    .sort({ createdAt: -1 });

  // ❗ remove unmatched categories
  return news.filter(item => item.categoryId !== null);
};

/* ---------------- GET PUBLIC NEWS BY SLUG ---------------- */
const getPublicNewsBySlug = async (slug) => {
  const now = new Date();

  /* ===============================
     1️⃣ FETCH MAIN NEWS BY SLUG
  ================================ */
  const news = await News.findOne({
    slug,
    isPublished: true,
    $or: [
      { expireDateTime: null },
      { expireDateTime: { $gt: now } },
    ],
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

  if (!news) return null;

  /* ===============================
     2️⃣ FETCH RELATED NEWS
  ================================ */
  const relatedNews = await News.find({
    _id: { $ne: news._id },              // ❌ exclude current news
    categoryId: news.categoryId._id,     // ✅ same category
    isPublished: true,
    $or: [
      { expireDateTime: { $exists: false } },
      { expireDateTime: null },
      { expireDateTime: { $gt: now } },
    ],
  })
    .sort({ publishDateTime: -1 })       // latest first
    .limit(6)
    .populate({
      path: "authorId",
      select: "firstName lastName",
    })
    .populate({
      path: "categoryId",
      select: "categoryName slug",
    });

  /* ===============================
     3️⃣ RETURN BOTH
  ================================ */
  return {
    news,
    relatedNews,
  };
};



module.exports = {
  createNews,
  getAllNews,
  getNewsById,
  updateNews,
  deleteNews,
  changeStatus,
  getPublicNews,
  getPublicNewsBySlug,
  getPublicNewsByCategorySlug,
};
