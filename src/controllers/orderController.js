const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

async function createOrder(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { shippingAddress } = req.body;
    if (!isNonEmptyString(shippingAddress)) {
      return res.status(400).json({ message: 'shippingAddress is required' });
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }
    if (!cart.items?.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalPrice = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const productDoc = item.product;
      if (!productDoc?._id) {
        return res.status(400).json({ message: 'A product in your cart no longer exists' });
      }

      const price = Number(productDoc.price);
      if (!Number.isFinite(price)) {
        return res.status(400).json({ message: 'A product in your cart has an invalid price' });
      }

      totalPrice += price * item.quantity;
      orderItems.push({ product: productDoc._id, quantity: item.quantity });
    }

    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalPrice,
      shippingAddress: String(shippingAddress).trim(),
    });

    cart.items = [];
    await cart.save();

    const populated = await Order.findById(order._id).populate('items.product');
    return res.status(201).json(populated || order);
  } catch (err) {
    next(err);
  }
}

async function getUserOrders(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('items.product');

    return res.json(orders);
  } catch (err) {
    next(err);
  }
}

async function getSingleOrder(req, res, next) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { id } = req.params;
    if (!id || !isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order id' });
    }

    const order = await Order.findOne({ _id: id, user: userId }).populate('items.product');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.json(order);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getUserOrders,
  getSingleOrder,
};
