const express = require("express");
const multer = require("multer");
const passport = require("passport");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const wrapAsync = require("../utils/warpAsync");
const {
    requireLogin,
    requireListingOwner,
    requireReviewAuthor,
    validateApiListing,
    validateApiReview
} = require("../middleware/api");
const apiController = require("../controlllers/api");

const router = express.Router();
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});
const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "wanderlust_Dev",
        allowedFormats: ["jpg", "png", "jpeg"]
    }
});
const upload = multer({ storage });
const listingImage = upload.single("listing[image]");

const prepareListingImage = (req, res, next) => {
    if (req.file) {
        req.body.listing = req.body.listing || {};
        req.body.listing.image = {
            filename: req.file.filename,
            url: req.file.path
        };
    }
    next();
};

router.get("/listings", wrapAsync(apiController.listListings));
router.get("/listings/:id", wrapAsync(apiController.getListing));
router.post(
    "/listings",
    requireLogin,
    listingImage,
    prepareListingImage,
    validateApiListing,
    wrapAsync(apiController.createListing)
);
router.put(
    "/listings/:id",
    requireLogin,
    wrapAsync(requireListingOwner),
    listingImage,
    prepareListingImage,
    validateApiListing,
    wrapAsync(apiController.updateListing)
);
router.delete(
    "/listings/:id",
    requireLogin,
    wrapAsync(requireListingOwner),
    wrapAsync(apiController.deleteListing)
);

router.post(
    "/listings/:id/reviews",
    requireLogin,
    validateApiReview,
    wrapAsync(apiController.createReview)
);
router.delete(
    "/listings/:id/reviews/:reviewId",
    requireLogin,
    wrapAsync(requireReviewAuthor),
    wrapAsync(apiController.deleteReview)
);

router.post("/users/signup", wrapAsync(apiController.signup));
router.post(
    "/users/login",
    (req, res, next) => {
        passport.authenticate("local", (error, user) => {
            if (error) {
                return next(error);
            }
            if (!user) {
                return res.status(401).json({ error: "Invalid username or password" });
            }
            req.logIn(user, (loginError) => {
                if (loginError) {
                    return next(loginError);
                }
                apiController.login(req, res);
            });
        })(req, res, next);
    }
);
router.post("/users/logout", apiController.logout);
router.get("/users/me", apiController.currentUser);

module.exports = router;
