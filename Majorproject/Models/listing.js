const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require('./review.js');

const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
    },
    image: {
    filename: {
        type: String,
        default: "listingimage"
    },
    url: {
        type: String,
        default: "https://images.unsplash.com/photo-1789980635138-0a3f1882c70f?q=80&w=687&auto=format&fit=crop"
    }
},
    location: {
        type: String,
    },
    country: { 
        type: String,
    },
    reviews:[
        {
            type: Schema.Types.ObjectId,
            ref: 'Review',
        },
    ],
});

listingSchema.post('findOneAndDelete', async (listing) => {
    if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing; 