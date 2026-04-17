const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderItems: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                requires: true
            },
            name : String,
            image: String,
            price: Number,
            quantity: {
                type: Number,
                required: true,
                min: [1, 'Quantity must be at least 1']
            }
        }
    ],
    shippingAddress: {
        HouseNo: {
            type: String,
            required: true
        },
        street: {
            type: String,
            required: true
        },
        city: {
            tyep: String,
            required: true
        },
        state: {
            tyep: String,
            required: true
        },
        pincode: {
            tyep: String,
            required: true
        },
        phone: {
            tyep: String,
            required: true
        }
    },
    paymentMethod: {
        tyep: String,
        enum: ['COD','Razorpay'],
        default: 'COD'
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed'],
        default: 'Pending'
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    itemsPrice: {
        type: Number,
        required: true,
        default: 0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0
    },
    orderStatus: {
        type: String,
        enum: [
            'Processing',
            'Shipped',
            'Delivered',
            'Cancelled'
        ],
        default: 'Processing'
    },
    deliveredAt: Date
},{ timestamps: true});

module.exports = mongoose.model('Order', orderSchema);