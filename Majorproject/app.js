const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./Models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { error } = require('console'); 
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require('./Models/review.js');


const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';
async function main() {
    await mongoose.connect(MONGO_URL);
}

main().then(() => { 
    console.log('MongoDB connected');
}).catch((err) => {
   console.error('MongoDB connection error:', err);
});

app.get('/', (req, res) => {
    res.send('Hi, I am root');
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname, '/public')));


const validateListing = (req, res, next)=>{
    let {error} = listingSchema.validate(req.body);
    if (error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }else{
        next();
    }
}

const validateReview= (req, res, next)=>{
    let {error} = reviewSchema.validate(req.body);
    if (error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }else{
        next();
    }
}



//INDEX ROUTE
app.get('/listings', wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
}));
    
//New route
app.get('/listings/new',wrapAsync(async (req, res) => {
    res.render("listings/new.ejs");
})); 

//Show route
app.get('/listings/:id', wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate('reviews');
    res.render("listings/show.ejs", { listing });
}));

//Create route
app.post(
    '/listings', 
    validateListing,
    wrapAsync(async (req, res, next) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect('/listings'); 
    })   
); 


//Edit route
app.get('/listings/:id/edit',wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    res.render('listings/edit.ejs', { listing });
}));

//Update route
app.put('/listings/:id', 
    validateListing,
    wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { runValidators: true }
    );
    res.redirect(`/listings/${id}`);
}));


//Delete route
app.delete('/listings/:id',wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect('/listings');
}));

// Reviews

// post route for creating a new review
app.post('/listings/:id/reviews',validateReview, wrapAsync(async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    res.redirect(`/listings/${listing._id}`);
}));

// delete route for deleting a review
app.delete('/listings/:id/reviews/:reviewId', wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listings/${id}`);
}));

// app.get('/testListing', async (req, res) => {
//     let sampleListing = new Listing({
//         title: 'My new Villa',
//         description: 'This is a beachfront villa with stunning views of the ocean.',
//          price: 1000,
//          location: 'Goa',
//         country: 'India',
//     });

//     await sampleListing.save();
//     console.log('Sample listing saved to the database');
//     res.send('Successfully tested.');
// });

app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page not Found!"));
});


app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render ("error.ejs", {message});
    // res.status(statusCode).send(message);
});

app.listen(8080, () => {
    console.log('Server is running on port 8080');
});