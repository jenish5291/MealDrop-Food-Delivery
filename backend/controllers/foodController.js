import fs from 'fs'
import foodModel from '../models/foodModel.js'
import orderModel from '../models/orderModel.js'

//add food item

const addFood = async (req,res) =>{

    let image_filename = `${req.file.filename}`;

    const food = new foodModel({
        name:req.body.name,
        description:req.body.description,
        price:req.body.price,
        category:req.body.category,
        image:image_filename
    })

    try {
        await food.save();
        res.json({success:true,message:'Food Added'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// All food list

const listFood = async (req,res) =>{
    try {
        // Sort by newest first using _id in descending order
        // MongoDB ObjectIds contain timestamps, -1 gives newest first
        const foods = await foodModel.find({}).sort({ _id: -1 });
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// remove food item

const removeFood = async (req,res)=>{
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) {
            return res.json({success:false, message:'Food not found'});
        }
        
        const foodName = food.name;
        
        // Delete the image file
        fs.unlink(`uploads/${food.image}`,()=>{})
        
        // Find all orders containing this food item (case-insensitive)
        const orders = await orderModel.find({
            'items.name': { $regex: new RegExp('^' + foodName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') }
        });
        
        // Update each order to remove the specific food item
        for (const order of orders) {
            const originalItemCount = order.items.length;
            // Use case-insensitive comparison for filtering
            const updatedItems = order.items.filter(item => 
                item.name.toLowerCase() !== foodName.toLowerCase()
            );
            
            // If order becomes empty after removing the food, delete the order
            if (updatedItems.length === 0) {
                await orderModel.findByIdAndDelete(order._id);
                console.log(`Deleted order ${order._id} as it became empty after removing ${foodName}`);
            } else {
                // Recalculate the order amount
                let newAmount = 0;
                updatedItems.forEach(item => {
                    newAmount += (item.price * (item.quantity || 1));
                });
                
                // Add delivery charges
                newAmount += 2; // $2 delivery charge
                
                // Apply discount if there was one
                if (order.discountPercent > 0) {
                    const discountAmount = newAmount * (order.discountPercent / 100);
                    newAmount = newAmount - discountAmount;
                }
                
                await orderModel.findByIdAndUpdate(order._id, {
                    items: updatedItems,
                    amount: newAmount
                });
                console.log(`Removed ${foodName} from order ${order._id}`);
            }
        }
        
        // Finally delete the food item from food collection
        await foodModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:'Food Removed'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// Get food list with stats (total bookings and total earnings)

const getFoodStats = async (req,res) =>{
    try {
        // Sort by newest first using _id in descending order
        // MongoDB ObjectIds contain timestamps, -1 gives newest first
        const foods = await foodModel.find({}).sort({ _id: -1 });
        
        // Get only paid orders (matching dashboard logic)
        const orders = await orderModel.find({ payment: true });
        
        // Calculate stats for each food item
        const foodStats = foods.map(food => {
            let totalBookings = 0;
            let totalEarning = 0;
            
            orders.forEach(order => {
                if (order.items && Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        // Match by food name
                        if (item.name === food.name) {
                            totalBookings += item.quantity || 1;
                            totalEarning += (item.price * (item.quantity || 1));
                        }
                    });
                }
            });
            
            return {
                _id: food._id,
                name: food.name,
                category: food.category,
                price: food.price,
                image: food.image,
                totalBookings,
                totalEarning
            };
        });
        
        res.json({success:true,data:foodStats})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// Update food item
const updateFood = async (req, res) => {
    try {
        const { id, name, description, price, category } = req.body;
        
        // Find the food item first
        const food = await foodModel.findById(id);
        if (!food) {
            return res.json({success: false, message: 'Food not found'});
        }
        
        const oldName = food.name;
        
        // Update fields
        const updateData = {
            name,
            description,
            price,
            category
        };
        
        // If a new image is uploaded
        if (req.file) {
            // Delete old image
            fs.unlink(`uploads/${food.image}`, () => {});
            updateData.image = req.file.filename;
        }
        
        // Update the food item
        await foodModel.findByIdAndUpdate(id, updateData);
        
        // If name changed, update all orders containing this food
        if (oldName !== name) {
            const orders = await orderModel.find({
                'items.name': oldName
            });
            
            for (const order of orders) {
                const updatedItems = order.items.map(item => {
                    if (item.name === oldName) {
                        return { ...item, name };
                    }
                    return item;
                });
                
                await orderModel.findByIdAndUpdate(order._id, {
                    items: updatedItems
                });
            }
        }
        
        res.json({success: true, message: 'Food Updated'})
    } catch (error) {
        console.log(error)
        res.json({success: false, message: 'Error'})
    }
}

export {addFood, listFood, removeFood, getFoodStats, updateFood}
