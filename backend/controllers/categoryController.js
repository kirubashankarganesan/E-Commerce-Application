
const db = require('../config/db');

const getCategories = async (req, res) => {
  try {
    const [categories] = await db.query(
      'SELECT id, name, description FROM categories ORDER BY id ASC'
    );

    return res.status(200).json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Category fetch error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch categories.'
    });
  }
};

module.exports = { getCategories };
