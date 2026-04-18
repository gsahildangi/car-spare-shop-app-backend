const express = require('express');

const {
   createOrder,
   getUserOrders,
   getSingleOrder   
} = require('../controllers/orderController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/', protect, getUserOrders);
router.get('/:id', protect, getSingleOrder);

//Why protect on every route: the JWT middleware runs first, sets req.user, 
// so controllers can trust the logged-in user 
// and scope orders to that user.


module.exports = router;