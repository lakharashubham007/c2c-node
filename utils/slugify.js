const { transliterate } = require("transliteration");

const slugify = (text = "") => {
  // 1️⃣ Transliterate Hindi → English letters
  const transliterated = transliterate(text);

  // 2️⃣ Slugify
  return transliterated
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

module.exports = slugify;
