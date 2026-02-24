import userModel from './../models/userModel.js';

// add items to user cart
const addToCart = async (req,res) =>{
    try {
        const userId = req.body.userId;
        const itemId = req.body.itemId;
        
        let userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({success:false,message:'User not found'});
        }
        
        let cartData = userData.cartData || {};
        
        if(!cartData[itemId]){
            cartData[itemId] = 1;
        }
        else{
            cartData[itemId] += 1;
        }

        await userModel.findByIdAndUpdate(userId, { cartData }, { new: true });
        res.json({success:true,message:'Added to cart'});
    } catch (error) {
       console.log('Error adding to cart:', error) ;
       res.json({success:false,message:'Error'});
    }
}

// remove items to user cart
const removeFromCart = async (req, res) =>{
    try {
        const userId = req.body.userId;
        const itemId = req.body.itemId;
        
        let userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({success:false,message:'User not found'});
        }
        
        let cartData = userData.cartData || {};
        
        // Completely remove the item from cart (delete the key entirely)
        if (cartData[itemId]) {
            delete cartData[itemId];
        }

        // Use findByIdAndUpdate with the modified cartData
        await userModel.findByIdAndUpdate(userId, { cartData }, { new: true });
        
        res.json({success:true,message:'Removed from cart'});
    } catch (error) {
        console.log('Error removing from cart:', error) ;
       res.json({success:false,message:'Error'});
    }
}

// fetch user cart data
const getCart = async (req,res) =>{
    try {
        const userId = req.body.userId;
        
        let userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({success:false,message:'User not found'});
        }
        
        let cartData = userData.cartData || {};
        res.json({success:true,cartData});
    } catch (error) {
        console.log('Error fetching cart:', error) ;
       res.json({success:false,message:'Error'});
    }
}

// update cart item quantity
const updateCart = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { itemId, quantity } = req.body;
        
        let userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({success:false,message:'User not found'});
        }
        
        let cartData = userData.cartData || {};
        
        if (quantity < 1) {
            // Remove the item entirely from cart
            if (cartData[itemId]) {
                delete cartData[itemId];
            }
        } else {
            cartData[itemId] = quantity;
        }

        await userModel.findByIdAndUpdate(userId, { cartData }, { new: true });
        res.json({success:true,message:'Cart updated'});
    } catch (error) {
        console.log('Error updating cart:', error) ;
       res.json({success:false,message:'Error'});
    }
}

export {addToCart, removeFromCart, getCart, updateCart}
