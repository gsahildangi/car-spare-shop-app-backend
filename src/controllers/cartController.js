const mongoose = require('mongoose');
const Cart = require('../models/Cart');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function toPositiveInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const i = Math.floor(n);
  return i >= 1 ? i : null;
}

async function addToCart(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { productId, quantity } = req.body;
    const qty = toPositiveInt(quantity);

    if (!productId || !isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }
    if (!qty) {
      return res.status(400).json({ message: 'quantity must be a number >= 1' });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ product: productId, quantity: qty }],
      });
      const populated = await cart.populate('items.product');
      return res.status(201).json(populated);
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += qty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    const populated = await cart.populate('items.product');
    return res.json(populated);
  } catch (err) {
    next(err);
  }
}

async function getCart(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart) {
      return res.json({ user: userId, items: [] });
    }
    return res.json(cart);
  } catch (err) {
    next(err);
  }
}

async function removeFromCart(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { productId } = req.params;
    if (!productId || !isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const before = cart.items.length;
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);

    if (cart.items.length === before) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    await cart.save();
    const populated = await cart.populate('items.product');
    return res.json(populated);
  } catch (err) {
    next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const productId = req.body?.productId || req.params?.productId;
    const { quantity } = req.body;
    const qty = toPositiveInt(quantity);
   // console.log("BODY:", req.body);  // debugging the body parsing issue
    if (!productId || !isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }
    if (!qty) {
      return res.status(400).json({ message: 'quantity must be a number >= 1' });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const idx = cart.items.findIndex((item) => item.product.toString() === productId);
    if (idx < 0) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    cart.items[idx].quantity = qty;
    await cart.save();

    const populated = await cart.populate('items.product');
    return res.json(populated);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  addToCart,
  getCart,
  removeFromCart,
  updateCartItem,
};
