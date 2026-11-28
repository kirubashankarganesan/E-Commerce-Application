
const db = require('../config/db');

// ==========================================
// 1. CREATE A NEW ORDER
// ==========================================
const createOrder = async (req, res) => {
  let connection;

  try {
    const userId = req.user.id;

    const {
      items,
      deliveryDetails,
      paymentMethod
    } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.'
      });
    }

    // Validate delivery details
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      pincode
    } = deliveryDetails || {};

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complete delivery details.'
      });
    }

    // Validate payment method
    const allowedPaymentMethods = [
      'UPI',
      'COD',
      'Net Banking',
      'Card'
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.'
      });
    }

    // Validate products and calculate totals
    let totalItems = 0;
    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.price);

      if (
        !item.id ||
        !item.name ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product information.'
        });
      }

      totalItems += quantity;
      totalAmount += price * quantity;
    }

    totalAmount = Number(totalAmount.toFixed(2));

    // Demo payment status
    const paymentStatus =
      paymentMethod === 'COD'
        ? 'Payment on Delivery'
        : 'Demo Payment Successful';

    const orderStatus = 'Confirmed';

    // Get database connection
    connection = await db.getConnection();

    // Start transaction
    await connection.beginTransaction();

    // Insert main order details
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id,
        customer_name,
        customer_email,
        phone,
        address,
        city,
        state,
        pincode,
        total_items,
        total_amount,
        payment_method,
        payment_status,
        order_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        name.trim(),
        email.trim(),
        phone.trim(),
        address.trim(),
        city.trim(),
        state.trim(),
        pincode.trim(),
        totalItems,
        totalAmount,
        paymentMethod,
        paymentStatus,
        orderStatus
      ]
    );

    const orderId = orderResult.insertId;

    // Insert purchased products
    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      const subtotal = Number((price * quantity).toFixed(2));

      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          product_image,
          quantity,
          price,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.id,
          item.name,
          item.image || null,
          quantity,
          price,
          subtotal
        ]
      );
    }

    // Generate demo transaction reference
    const transactionReference =
      `DEMO-${Date.now()}-${orderId}`;

    // Insert payment details
    await connection.execute(
      `INSERT INTO payments (
        order_id,
        payment_method,
        transaction_reference,
        amount,
        payment_status
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        orderId,
        paymentMethod,
        transactionReference,
        totalAmount,
        paymentStatus
      ]
    );

    // Commit all database changes
    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: {
        orderId,
        userId,
        totalItems,
        totalAmount,
        paymentMethod,
        paymentStatus,
        orderStatus,
        transactionReference
      }
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('Create order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to place your order.'
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// ==========================================
// 2. GET LOGGED-IN USER'S ORDER HISTORY
// ==========================================
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all orders for the logged-in user
    const [orders] = await db.execute(
      `SELECT *
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No orders found.',
        orders: []
      });
    }

    // Get all purchased products
    const orderIds = orders.map(order => order.id);

    const placeholders = orderIds.map(() => '?').join(',');

    const [items] = await db.execute(
      `SELECT *
       FROM order_items
       WHERE order_id IN (${placeholders})
       ORDER BY id ASC`,
      orderIds
    );

    // Get payment information
    const [payments] = await db.execute(
      `SELECT *
       FROM payments
       WHERE order_id IN (${placeholders})
       ORDER BY id ASC`,
      orderIds
    );

    // Combine order, products and payment information
    const orderHistory = orders.map(order => ({
      ...order,

      items: items.filter(
        item => item.order_id === order.id
      ),

      payments: payments.filter(
        payment => payment.order_id === order.id
      )
    }));

    return res.status(200).json({
      success: true,
      message: 'Order history retrieved successfully.',
      orders: orderHistory
    });

  } catch (error) {
    console.error('Get order history error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve order history.'
    });
  }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
  createOrder,
  getMyOrders
};
