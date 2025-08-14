import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";
import { createPaymentToken, getPaymentRedirectUrl } from '../utils/dpoService.js';
import { DPO_CONFIG } from "../config/dpoConfig.js";

export const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user's cart
    const cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: "Cart is empty." });
    }

    // Calculate total
    const totalAmount = cart.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );

    const {
      province, district, sector, cell, village, street,
      paymentMethod, customerEmail, customerPhone, customerName,
    } = req.body;

    const shippingAddress = { province, district, sector, cell, village, street };

    // Create order (status pending until payment completes)
    const order = new Order({
      userId,
      items: cart.items.map(item => ({
        productId: item.productId._id,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount,
      shippingAddress,
      paymentMethod,
      customerEmail,
      customerPhone,
      customerName,
      status: "pending",
    });

    await order.save();

    // Clear the cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order created successfully and cart cleared.",
      orderId: order._id,   // <-- send orderId here
      order,
    });
  } catch (error) {
    console.error("Order creation failed:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};






export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).populate('items.productId', 'name price image');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve orders." });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'firstName lastName email')
      .populate('items.productId', 'name price image');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Failed to get all orders." });
  }
};
