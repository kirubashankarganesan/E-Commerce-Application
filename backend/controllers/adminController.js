
const db = require('../config/db');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [userResult] = await db.query(
      'SELECT COUNT(*) AS totalUsers FROM users'
    );

    const [productResult] = await db.query(
      'SELECT COUNT(*) AS totalProducts FROM products'
    );

    const [orderResult] = await db.query(
      'SELECT COUNT(*) AS totalOrders FROM orders'
    );

    const [revenueResult] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue
       FROM orders
       WHERE order_status != 'Cancelled'`
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: userResult[0].totalUsers,
        totalProducts: productResult[0].totalProducts,
        totalOrders: orderResult[0].totalOrders,
        totalRevenue: revenueResult[0].totalRevenue
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics.'
    });
  }
};

// Get all customer orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT
        o.id,
        o.user_id,
        o.customer_name,
        o.customer_email,
        o.phone,
        o.address,
        o.city,
        o.state,
        o.pincode,
        o.total_items,
        o.total_amount,
        o.payment_method,
        o.payment_status,
        o.order_status,
        o.created_at
      FROM orders o
      ORDER BY o.created_at DESC
    `);

    for (const order of orders) {
      const [items] = await db.query(
        `SELECT
          id,
          product_id,
          product_name,
          product_image,
          quantity,
          price,
          subtotal
         FROM order_items
         WHERE order_id = ?`,
        [order.id]
      );

      order.items = items;
    }

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders
    });

  } catch (error) {
    console.error('Fetch all orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch customer orders.'
    });
  }
};




const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;

    const allowedStatuses = [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    ];

    if (!allowedStatuses.includes(order_status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.'
      });
    }

    const [result] = await db.query(
      'UPDATE orders SET order_status = ? WHERE id = ?',
      [order_status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.'
    });

  } catch (error) {
    console.error('Update order status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update order status.'
    });
  }
};


module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus
};