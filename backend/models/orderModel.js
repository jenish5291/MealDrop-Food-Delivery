import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    userId:{type:String, required: true},
    userEmail:{type:String, required: true}, // Store email to retrieve orders even after user is deleted
    items:{type:Array, required: true},
    amount:{type:Number, required: true},
    address:{type:Object, required: true},
    status:{type:String, default:"Food Processing"},
    date:{type:Date, default:Date.now()},
    payment:{type:Boolean, default:false},
    discountPercent:{type:Number, default:0},
    discountCode:{type:String, default:''},
    orderAmountBeforeDiscount:{type:Number, default:0},
    discountAmount:{type:Number, default:0},
    orderAmountAfterDiscount:{type:Number, default:0}
})

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema)

export default orderModel;
