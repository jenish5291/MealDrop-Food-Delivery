import express from "express"
import authMiddleware from './../middleware/auth.js';
import { placeOrder, verifyOrder, userOrders,listOrders,updateStatus, getFrequentlyOrderedItems, retryPayment, getOrderStatistics, cancelOrder, getOrdersByUser } from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place",authMiddleware,placeOrder);
orderRouter.post("/verify", verifyOrder)
orderRouter.post("/userorders",authMiddleware,userOrders)
orderRouter.get('/list',listOrders)
orderRouter.get('/list-by-user', getOrdersByUser)
orderRouter.post('/status', updateStatus)
orderRouter.get('/frequently-ordered', authMiddleware, getFrequentlyOrderedItems)
orderRouter.post('/retry-payment', authMiddleware, retryPayment)
orderRouter.get('/statistics', getOrderStatistics)
orderRouter.post('/cancel', authMiddleware, cancelOrder)

export default orderRouter;

