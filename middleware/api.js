const Listing = require("../models/lisiting");
const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError");
const { listingSchema, reviewSchema } = require("../schema");

module.exports.requireLogin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return next(new ExpressError(401, "You must be logged in"));
    }
    next();
};

module.exports.requireListingOwner = async (req, res, next) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        return next(new ExpressError(404, "Listing not found"));
    }
    if (!listing.owner || !listing.owner.equals(req.user._id)) {
        return next(new ExpressError(403, "You are not the owner of this listing"));
    }
    req.listing = listing;
    next();
};

module.exports.requireReviewAuthor = async (req, res, next) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        return next(new ExpressError(404, "Listing not found"));
    }
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
        return next(new ExpressError(404, "Review not found"));
    }
    if (!listing.reviews.some((id) => id.equals(review._id))) {
        return next(new ExpressError(404, "Review not found"));
    }
    if (!review.author || !review.author.equals(req.user._id)) {
        return next(new ExpressError(403, "You are not the author of this review"));
    }
    req.review = review;
    next();
};

module.exports.validateApiListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        return next(new ExpressError(400, error.details.map((detail) => detail.message).join(",")));
    }
    next();
};

module.exports.validateApiReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        return next(new ExpressError(400, error.details.map((detail) => detail.message).join(",")));
    }
    next();
};
