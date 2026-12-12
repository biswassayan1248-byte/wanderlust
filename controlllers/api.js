const Listing = require("../models/lisiting");
const Review = require("../models/review");
const User = require("../models/user");
const ExpressError = require("../utils/ExpressError");

const publicUser = (user) => user && ({
    id: user._id,
    username: user.username,
    email: user.email
});

module.exports.listListings = async (req, res) => {
    const filter = {};
    if (req.query.q && String(req.query.q).trim()) {
        const search = String(req.query.q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const expression = new RegExp(search, "i");
        filter.$or = [
            { title: expression },
            { location: expression },
            { country: expression }
        ];
    }
    const listings = await Listing.find(filter).populate("owner", "username");
    res.json({ listings });
};

module.exports.getListing = async (req, res, next) => {
    const listing = await Listing.findById(req.params.id)
        .populate({ path: "reviews", populate: { path: "author", select: "username" } })
        .populate("owner", "username");
    if (!listing) {
        return next(new ExpressError(404, "Listing not found"));
    }
    res.json({ listing });
};

module.exports.createListing = async (req, res) => {
    const listing = new Listing(req.body.listing);
    listing.owner = req.user._id;
    await listing.save();
    res.status(201).json({ listing });
};

module.exports.updateListing = async (req, res) => {
    const listing = req.listing;
    Object.assign(listing, req.body.listing);
    await listing.save();
    res.json({ listing });
};

module.exports.deleteListing = async (req, res) => {
    await Listing.findByIdAndDelete(req.params.id);
    res.json({ message: "Listing deleted" });
};

module.exports.createReview = async (req, res, next) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        return next(new ExpressError(404, "Listing not found"));
    }
    const review = new Review(req.body.review);
    review.author = req.user._id;
    await review.save();
    listing.reviews.push(review);
    await listing.save();
    res.status(201).json({ review });
};

module.exports.deleteReview = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: req.params.reviewId } });
    await Review.findByIdAndDelete(req.params.reviewId);
    res.json({ message: "Review deleted" });
};

module.exports.signup = async (req, res, next) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return next(new ExpressError(400, "Username, email, and password are required"));
    }
    const user = new User({ username, email });
    const registeredUser = await User.register(user, password);
    req.logIn(registeredUser, (error) => {
        if (error) {
            return next(error);
        }
        res.status(201).json({ user: publicUser(registeredUser) });
    });
};

module.exports.login = (req, res) => {
    res.json({ user: publicUser(req.user) });
};

module.exports.logout = (req, res, next) => {
    req.logout((error) => {
        if (error) {
            return next(error);
        }
        res.json({ message: "Logged out" });
    });
};

module.exports.currentUser = (req, res) => {
    res.json({ user: publicUser(req.user) || null });
};
