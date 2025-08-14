
import Cart from "../models/cartModel.js"
import Product from "../models/productModel.js"
import mongoose from "mongoose";
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    // 1. Auth check
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated." });
    }
    const userId = req.user._id;

    // 2. Validate inputs
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid or missing product ID." });
    }
    if (!quantity || typeof quantity !== "number" || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be greater than 0." });
    }

    // 3. Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    // 4. Find or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    if (!Array.isArray(cart.items)) {
      cart.items = [];
    }

    // 5. Check if product already in cart
    const existingItem = cart.items.find(item => 
      item.productId && item.productId.equals(product._id)
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = product.price;
    } else {
      cart.items.push({
        productId: product._id,
        quantity,
        price: product.price,
      });
    }

    // 6. Save and populate
    await cart.save();
    await cart.populate('items.productId');

    res.status(200).json({
      message: "Product added to cart successfully.",
      cart,
    });

  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Internal server error while adding to cart." });
  }
};



export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required.' });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0) {
      return res.status(404).json({ message: 'Cart is empty or not found.' });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.equals(productId));

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Product not found in cart.' });
    }

    // Decrement quantity or remove item
    if (cart.items[itemIndex].quantity > 1) {
      cart.items[itemIndex].quantity -= 1;
    } else {
      // Remove item if quantity is 1
      cart.items.splice(itemIndex, 1);
    }

    await cart.save();

    res.status(200).json({
      message: 'Product quantity updated in cart.',
      cart
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Internal server error while updating cart.' });
  }
};


export const getCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await Cart.findOne({ userId }).populate({
      path: 'items.productId',
      select: 'name price image category stockType' // Adjust as needed
    });

    if (!cart || cart.items.length === 0) {
      return res.status(200).json({ message: 'Cart is empty.', cart: { items: [] } });
    }

    res.status(200).json({ message: 'Cart retrieved successfully.', cart });

  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Internal server error while fetching cart.' });
  }
};

export const reduceFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = 1; // always reduce by 1
    
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated." });
    }
    const userId = req.user._id;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found." });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.equals(productId));
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Product not in cart." });
    }

    if (cart.items[itemIndex].quantity > quantity) {
      cart.items[itemIndex].quantity -= quantity;
    } else {
      cart.items.splice(itemIndex, 1);
    }

    await cart.save();
    await cart.populate('items.productId');

    res.status(200).json({
      message: "Product quantity reduced in cart.",
      cart,
    });
  } catch (error) {
    console.error("Reduce from cart error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};


export const IncreaseToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body; // default add 1 if quantity not specified

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated." });
    }
    const userId = req.user._id;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const existingItem = cart.items.find(item => item.productId.equals(productId));
    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = product.price; // update price just in case
    } else {
      cart.items.push({
        productId: product._id,
        quantity,
        price: product.price,
      });
    }

    await cart.save();
    await cart.populate('items.productId');

    res.status(200).json({
      message: "Product quantity increased in cart.",
      cart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
