import orderModel from './../models/orderModel.js';
import userModel from './../models/userModel.js';
import foodModel from './../models/foodModel.js';
import Stripe from "stripe"
import jwt from 'jsonwebtoken'

const stripe =  new Stripe(process.env.STRIPE_SECRET_KEY)

// Placing user order for frontend
const placeOrder = async (req, res) =>{

    const frontend_url = 'http://localhost:4200';
    try {
        // Get user email from the request (added by auth middleware)
        const userEmail = req.body.userEmail || '';
        
        const newOrder = new orderModel({
            userId: req.body.userId,
            userEmail: userEmail, // Store email to retrieve orders even after user is deleted
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
            discountPercent: req.body.discountPercent || 0,
            discountCode: req.body.discountCode || '',
            orderAmountBeforeDiscount: req.body.orderAmountBeforeDiscount || 0,
            discountAmount: req.body.discountAmount || 0,
            orderAmountAfterDiscount: req.body.orderAmountAfterDiscount || req.body.amount
        })

        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId,{cartData:{}});

        // Get discount percent from request
        const discountPercent = req.body.discountPercent || 0;
        console.log('Discount percent:', discountPercent);

        const line_items = req.body.items.map((item)=>{
            // Ensure price is a valid number - use unit price (not total)
            let unitAmount = (item.price && !isNaN(item.price)) ? Math.round(item.price * 100) : 100; // Convert to cents
            
            console.log('Item:', item.name, 'Original price (cents):', unitAmount);
            
            // Apply discount to each item price
            if (discountPercent > 0) {
                const discountedAmount = Math.round(unitAmount * (1 - discountPercent / 100));
                console.log('After discount:', discountedAmount);
                unitAmount = discountedAmount;
            }
            
            return {
                price_data :{
                    currency: "usd",
                    product_data:{
                        name: item.name
                    },
                    unit_amount: unitAmount
                },
                quantity: item.quantity
            };
        })

        line_items.push({
            price_data :{
                currency:"usd",
                product_data:{
                    name:"Delivery Charges"
                },
                unit_amount:200 // $2.00 in cents
            },
            quantity:1
        })

        const session = await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:'payment',
            success_url:`${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url:`${frontend_url}/verify?success=false&orderId=${newOrder._id}`
        })

        res.json({success:true, session_url:session.url})
    } catch (error) {
        console.error("=== ORDER CONTROLLER ERROR ===");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        console.error("Full error object:", error);
        res.json({success:false, message:"Error: " + error.message})
    }
}

const verifyOrder = async (req, res) =>{
    const {orderId, success} = req.body;
    try {
        if(success=='true'){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true, message:"Paid"})
        }else{
            // Don't delete the order - keep it with payment: false and set status to "Payment Pending"
            await orderModel.findByIdAndUpdate(orderId,{payment:false, status:"Payment Pending"});
            res.json({success:false, message:"Not Paid"})
        }
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

// Retry payment for an unpaid order
const retryPayment = async (req, res) =>{
    const frontend_url = 'http://localhost:4200';
    const { orderId } = req.body;
    
    try {
        // Find the order
        const order = await orderModel.findById(orderId);
        
        if (!order) {
            return res.json({success:false, message:"Order not found"});
        }
        
        // Check if order is already paid
        if (order.payment) {
            return res.json({success:false, message:"Order is already paid"});
        }
        
        // Get discount percent from the order
        const discountPercent = order.discountPercent || 0;
        
        // Create new Stripe session for the order
        const line_items = order.items.map((item)=>{
            let unitAmount = (item.price && !isNaN(item.price)) ? Math.round(item.price * 100) : 100;
            
            // Apply discount to each item price
            if (discountPercent > 0) {
                const discountedAmount = Math.round(unitAmount * (1 - discountPercent / 100));
                unitAmount = discountedAmount;
            }
            
            return {
                price_data :{
                    currency: "usd",
                    product_data:{
                        name: item.name
                    },
                    unit_amount: unitAmount
                },
                quantity: item.quantity
            };
        })

        line_items.push({
            price_data :{
                currency:"usd",
                product_data:{
                    name:"Delivery Charges"
                },
                unit_amount:200
            },
            quantity:1
        })

        const session = await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:'payment',
            success_url:`${frontend_url}/verify?success=true&orderId=${order._id}`,
            cancel_url:`${frontend_url}/verify?success=false&orderId=${order._id}`
        })

        res.json({success:true, session_url:session.url})
    } catch (error) {
        console.error("=== RETRY PAYMENT ERROR ===");
        console.error("Error:", error);
        res.json({success:false, message:"Error: " + error.message})
    }
}

// user orders for frontend
const userOrders = async (req,res) => {
    try {
        const userId = req.body.userId;
        const userEmail = req.body.userEmail;
        
        // First try to find orders by userId
        let orders = await orderModel.find({userId: userId});
        
        // If no orders found by userId and email is provided, try to find by email
        // This handles the case where user was deleted but orders should remain
        if ((!orders || orders.length === 0) && userEmail) {
            const emailOrders = await orderModel.find({userEmail: userEmail});
            orders = emailOrders;
        }
        
        // Also include legacy orders (orders without userEmail field)
        // These are orders created before the userEmail feature was added
        if (userEmail) {
            const legacyOrders = await orderModel.find({ 
                userId: userId, 
                $or: [
                    { userEmail: { $exists: false } },
                    { userEmail: null },
                    { userEmail: '' }
                ]
            });
            
            // Merge legacy orders with existing orders
            const existingOrderIds = new Set(orders.map(o => o._id.toString()));
            const uniqueLegacyOrders = legacyOrders.filter(o => !existingOrderIds.has(o._id.toString()));
            orders = [...orders, ...uniqueLegacyOrders];
        }
        
        res.json({success:true, data:orders})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

// listing orders for admin panel
const listOrders = async (req,res) =>{
   try {
    const orders = await orderModel.find({}).sort({ date: -1 }); // Sort by date descending (newest first)
    res.json({success:true, data:orders})
   } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})  
   } 
}

// api for updating order status
const updateStatus = async (req, res) =>{
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:req.body.status})
        res.json({success:true, message:"Status Updated"})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})  
    }
}

// Get frequently ordered items for a user
const getFrequentlyOrderedItems = async (req, res) => {
    const { token } = req.headers;
    
    try {
        if (!token) {
            return res.json({ success: false, message: 'No token provided' });
        }
        
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET not configured on server');
        }
        
        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Convert to string to match the stored userId format
        const userId = decoded.id.toString();
        
        // Get user email for fallback
        const user = await userModel.findById(decoded.id);
        const userEmail = user ? user.email : null;
        
        // First try to get orders by userId
        let orders = await orderModel.find({ userId: userId, payment: true });
        
        // If no orders found by userId and email is provided, try to find by email
        // This handles the case where user was deleted but orders should remain
        if ((!orders || orders.length === 0) && userEmail) {
            orders = await orderModel.find({ userEmail: userEmail, payment: true });
        }
        
        console.log('Found orders:', orders.length, 'for userId:', userId, 'email:', userEmail);
        
        // Also check for legacy orders (orders without userEmail field)
        if (userEmail) {
            const legacyOrders = await orderModel.find({ 
                userId: userId, 
                payment: true,
                $or: [
                    { userEmail: { $exists: false } },
                    { userEmail: null },
                    { userEmail: '' }
                ]
            });
            
            // Merge legacy orders with existing orders
            const existingOrderIds = new Set(orders.map(o => o._id.toString()));
            legacyOrders.forEach(o => {
                if (!existingOrderIds.has(o._id.toString())) {
                    orders.push(o);
                }
            });
        }
        
        if (!orders || orders.length === 0) {
            return res.json({ success: true, frequentlyOrdered: [] });
        }
        
        // Track items by how many orders they appear in (not by quantity)
        const itemOrders = {};
        orders.forEach(order => {
            if (order.items && Array.isArray(order.items)) {
                // Use a Set to track unique items in this order
                const orderItems = new Set();
                order.items.forEach(item => {
                    // Use item name as key since _id might not be consistent
                    const key = item.name || item._id;
                    if (key && !orderItems.has(key)) {
                        orderItems.add(key);
                        if (itemOrders[key]) {
                            itemOrders[key].count += 1; // Count 1 for each order containing this item
                        } else {
                            itemOrders[key] = {
                                _id: item._id || key,
                                name: item.name,
                                image: item.image,
                                price: item.price,
                                count: 1 // Each order with this item adds 1
                            };
                        }
                    }
                });
            }
        });
        
        const itemCount = itemOrders;
        
        // Get unique item names to fetch from food collection
        const itemNames = Object.keys(itemCount);
        
        // Fetch actual food items from the database to get correct images (case-insensitive)
        // Use $regex with $options for case-insensitive matching
        const foodItems = await foodModel.find({ 
            name: { $regex: new RegExp('^(' + itemNames.join('|') + ')$', 'i') } 
        });
        
        // Create a map of food name to food document
        const foodMap = {};
        foodItems.forEach(food => {
            foodMap[food.name.toLowerCase()] = food;
        });
        
        // Update itemCount with actual food images
        const frequentlyOrdered = Object.values(itemCount).map(item => {
            const foodName = item.name.toLowerCase();
            const foodDoc = foodMap[foodName];
            
            return {
                _id: item._id,
                name: item.name,
                // Use actual food image if available, otherwise use the stored image or fallback
                image: foodDoc && foodDoc.image ? foodDoc.image : (item.image || 'food_1.png'),
                price: item.price,
                count: item.count
            };
        });
        
        // Sort by count (number of orders containing the item) and get top items (only items ordered in more than 5 orders)
        const sortedFrequentlyOrdered = frequentlyOrdered
            .sort((a, b) => b.count - a.count)
            .filter(item => item.count > 5)
            .slice(0, 10);
        
        console.log('Frequently ordered:', sortedFrequentlyOrdered);
        
        res.json({ 
            success: true, 
            frequentlyOrdered: sortedFrequentlyOrdered
        });
        
    } catch (error) {
        console.error('Get frequently ordered items error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token expired, please login again' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token' });
        }
        
        res.json({ success: false, message: 'Failed to get frequently ordered items: ' + error.message });
    }
}

// Get all order statistics (for admin)
const getOrderStatistics = async (req, res) => {
    try {
        // Get all paid orders
        const orders = await orderModel.find({ payment: true });
        
        if (!orders || orders.length === 0) {
            return res.json({ 
                success: true, 
                totalOrders: 0,
                totalRevenue: 0,
                itemStats: []
            });
        }
        
        // Count item occurrences and calculate revenue
        const itemCount = {};
        let totalRevenue = 0;
        
        orders.forEach(order => {
            totalRevenue += order.amount || 0;
            
            if (order.items && Array.isArray(order.items)) {
                order.items.forEach(item => {
                    const key = item.name || item._id;
                    if (key) {
                        const quantity = item.quantity || 1;
                        if (itemCount[key]) {
                            itemCount[key].count += quantity;
                            itemCount[key].revenue += (item.price || 0) * quantity;
                        } else {
                            itemCount[key] = {
                                _id: item._id || key,
                                name: item.name,
                                image: item.image,
                                price: item.price,
                                count: quantity,
                                revenue: (item.price || 0) * quantity
                            };
                        }
                    }
                });
            }
        });
        
        // Sort by count and get all items
        const itemStats = Object.values(itemCount).sort((a, b) => b.count - a.count);
        
        res.json({ 
            success: true, 
            totalOrders: orders.length,
            totalRevenue: totalRevenue,
            itemStats: itemStats
        });
        
    } catch (error) {
        console.error('Get order statistics error:', error.message);
        res.json({ success: false, message: 'Failed to get order statistics: ' + error.message });
    }
}

// Get orders grouped by user (for admin list orders page) - includes ALL users even without orders
const getOrdersByUser = async (req, res) => {
    try {
        // First, get all users from userModel
        const allUsers = await userModel.find({});
        
        // Get all orders
        const orders = await orderModel.find({}).sort({ date: -1 });
        
        // Create a map of users with their order data
        const userOrdersMap = {};
        
        // Initialize with all users (they will have 0 orders initially)
        allUsers.forEach(user => {
            const userEmail = user.email ? user.email.toLowerCase() : '';
            userOrdersMap[userEmail] = {
                userId: user._id.toString(),
                userEmail: user.email,
                userName: user.name,
                orders: [],
                completedOrders: 0,
                totalAmount: 0,
                latestOrderDate: null
            };
        });
        
        // If there are orders, process them and add to the map
        if (orders && orders.length > 0) {
            orders.forEach(order => {
                // Use userEmail as the key (normalized to lowercase)
                const orderEmail = order.userEmail ? order.userEmail.toLowerCase() : '';
                const orderUserId = order.userId;
                
                // Try to find the user by email first, then by userId
                let userKey = orderEmail;
                
                // If no email, try to find by userId in the map
                if (!userKey && orderUserId) {
                    // Check if any user has this _id
                    const userById = allUsers.find(u => u._id.toString() === orderUserId);
                    if (userById) {
                        userKey = userById.email ? userById.email.toLowerCase() : '';
                    }
                }
                
                if (userKey && userOrdersMap[userKey]) {
                    // Add order to user's orders
                    userOrdersMap[userKey].orders.push(order);
                    
                    // Only count completed/paid orders for total amount
                    if (order.payment) {
                        userOrdersMap[userKey].completedOrders++;
                        userOrdersMap[userKey].totalAmount += order.amount || 0;
                    }
                    
                    // Update latest order date
                    const orderDate = new Date(order.date);
                    if (!userOrdersMap[userKey].latestOrderDate || orderDate > userOrdersMap[userKey].latestOrderDate) {
                        userOrdersMap[userKey].latestOrderDate = orderDate;
                    }
                }
            });
        }
        
        // Convert map to array
        const result = Object.values(userOrdersMap).map((userData) => {
            return {
                userId: userData.userId,
                userEmail: userData.userEmail,
                userName: userData.userName || 'Unknown User',
                date: userData.latestOrderDate,
                noOfOrders: userData.orders.length,
                completedOrders: userData.completedOrders,
                totalAmount: userData.totalAmount
            };
        });
        
        // Sort by latest order date (most recent first), users without orders at the end
        result.sort((a, b) => {
            if (!a.date) return 1;  // Put null dates at the end
            if (!b.date) return -1; // Put null dates at the end
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return dateB.getTime() - dateA.getTime();
        });
        
        res.json({ 
            success: true, 
            data: result
        });
        
    } catch (error) {
        console.error('Get orders by user error:', error.message);
        res.json({ success: false, message: 'Failed to get orders by user: ' + error.message });
    }
}

// Cancel an order
const cancelOrder = async (req, res) => {
    const { orderId } = req.body;
    
    try {
        if (!orderId) {
            return res.json({ success: false, message: 'Order ID is required' });
        }
        
        const order = await orderModel.findById(orderId);
        
        if (!order) {
            return res.json({ success: false, message: 'Order not found' });
        }
        
        // Check if order can be cancelled (only if not delivered)
        if (order.status === 'Delivered') {
            return res.json({ success: false, message: 'Cannot cancel a delivered order' });
        }
        
        // Check if order can be cancelled within 3 minutes of placement
        if (order.date) {
            const orderDate = new Date(order.date).getTime();
            const currentTimeUTC = Date.now();
            const timeDiff = currentTimeUTC - orderDate;
            const threeMinutes = 3 * 60 * 1000; // 3 minutes in milliseconds
            
            if (timeDiff > threeMinutes) {
                return res.json({ success: false, message: 'Cannot cancel order after 3 minutes of placement' });
            }
        }
        
        // Delete the order from the database
        await orderModel.findByIdAndDelete(orderId);
        
        res.json({ success: true, message: 'Order cancelled successfully' });
        
    } catch (error) {
        console.error('Cancel order error:', error.message);
        res.json({ success: false, message: 'Failed to cancel order: ' + error.message });
    }
}

export {placeOrder, verifyOrder, userOrders,listOrders, updateStatus, getFrequentlyOrderedItems, retryPayment, getOrderStatistics, cancelOrder, getOrdersByUser}
