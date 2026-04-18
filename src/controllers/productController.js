const Product = require('../models/Product');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function toNumber(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function createProduct(req, res, next) {
  try {
    const {
      name,
      description,
      price,
      category,
      condition,
      stock,
      images,
      brand,
    } = req.body;

    if (!isNonEmptyString(name) || price == null || !isNonEmptyString(category)) {
      return res.status(400).json({ message: 'name, price, and category are required' });
    }

    const doc = {
      name: String(name).trim(),
      description,
      price,
      category: String(category).trim(),
      condition,
      stock,
      images,
      brand,
    };

    if (req.user?._id) {
      doc.createdBy = req.user._id;
    }

    const product = await Product.create(doc);
    return res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

async function getAllProducts(req, res, next) {
  try {
    const { category, minPrice, maxPrice, condition } = req.query;

    const filter = {};

    if (isNonEmptyString(category)) {
      filter.category = String(category).trim();
    }

    if (isNonEmptyString(condition) && ['new', 'used'].includes(condition)) {
      filter.condition = condition;
    }

    const min = toNumber(minPrice);
    const max = toNumber(maxPrice);
    if (min != null || max != null) {
      filter.price = {};
      if (min != null) filter.price.$gte = min;
      if (max != null) filter.price.$lte = max;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    next(err);
  }
}

async function getSingleProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json(product);
  } catch (err) {
    if (err?.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ message: 'Product deleted' });
  } catch (err) {
    if (err?.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json(updated);
  } catch (err) {
    if (err?.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    next(err);
  }
}

module.exports = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  deleteProduct,
  updateProduct,
};
