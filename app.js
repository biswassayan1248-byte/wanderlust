const express = require("express");
const app = express();
const mongoose = require("mongoose");
const { randomBytes } = require("crypto");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const cors = require("cors");
const { MongoStore } = require("connect-mongo");

if(process.env.NODE_ENV !== "production"){
    require('dotenv').config();
}

const isProduction = process.env.NODE_ENV === "production";
const clientUrl = (process.env.CLIENT_URL || "").trim().replace(/\/+$/, "");
const corsOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(clientUrl ? [clientUrl] : [])
];
const localMongoUrl = `mongodb://${process.env.LOCAL_MONGODB_HOST || "127.0.0.1"}:${process.env.LOCAL_MONGODB_PORT || "27017"}/${process.env.LOCAL_MONGODB_DATABASE || "wanderlust"}`;
const databaseUrl = process.env.ATLASDB_URL === undefined
    ? localMongoUrl
    : process.env.ATLASDB_URL;
const sessionSecret = process.env.SESSION_SECRET?.trim() || (
    isProduction ? null : randomBytes(32).toString("hex")
);

if (isProduction && !process.env.ATLASDB_URL?.trim()) {
    throw new Error("ATLASDB_URL must be configured in production");
}
if (isProduction && !clientUrl) {
    throw new Error("CLIENT_URL must be configured in production");
}
if (!sessionSecret) {
    throw new Error("SESSION_SECRET must be configured in production");
}

// const wrapAsync = require("./utils/warpAsync.js");
// const ExpressError = require("./utils/ExpressError.js");
// const {listingSchema, reviewSchema} =require("./schema.js")

// const Listing = require("./models/lisiting.js");
// const Review = require("./models/reviews.js");
app.use(cors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));

const listingRoute = require("./Routes/listings.js");
const reviewRoute = require("./Routes/reviews.js");
const userRoute = require("./Routes/user.js");
const apiRoute = require("./Routes/api.js");
const Session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


app.set("view engine" , "ejs");
app.engine("ejs", ejsMate);
app.set("views", path.join(__dirname, "views"));

app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, "/public")));



const sessionStore = MongoStore.create({
    mongoUrl: databaseUrl,
    collectionName: "sessions",
    ttl: 60 * 60 * 24 * 7
});

app.set("trust proxy", 1);
const sessionOption ={
    secret: sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax"
    }
};

async function main() {
    await mongoose.connect(databaseUrl);

};
app.get("/", (req, res)=>{
    res.redirect("/listings");
});

app.use(Session(sessionOption));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// app.get("/demo", async(req, res)=>{
//     let fakeUser = new User({
//         email:"sample@me.com",
//         username:"sample"
//     });
//          let newRegisteredUser = await User.register(fakeUser, "password");
//            res.send(newRegisteredUser);
//     });
 
app.use("/listings", listingRoute);
app.use("/listings/:id/reviews", reviewRoute);
app.use("/user", userRoute);
app.use("/api", apiRoute);
app.use("/api", (req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
});



    
// app.get("/testlisting", async(req, res)=>{

//     let sampleListng = new Listing({
//        title:"My New Destination",
//        description:"By the beach",
//        price:20_000,
//        location:"California",
//        country:"USA"
//     });

//    await sampleListng.save();
//    console.log("sample was saved");
//    res.send("testing successful")
    
// });


// app.all((req, res, next)=>{
//     next(new ExpressError(404, "page not found"));
// });




app.use((err, req, res, next)=>{
    let{status=500 , message="something went wrong"}= err;
    if (req.path.startsWith("/api/") || req.path === "/api") {
        return res.status(status).json({ error: message });
    }
    res.status(status).send(message);
    // res.send("something went wrong");
});



const PORT = process.env.PORT || 5000;

if (require.main === module) {
    console.log(`Starting Wanderlust API on 0.0.0.0:${PORT}`);
    main()
        .then(() => {
            console.log("connection to db");
            app.listen(PORT, "0.0.0.0", () => {
                console.log(`server is running at http://localhost:${PORT}`);
            });
        })
        .catch((err) => {
            console.error("Unable to connect to MongoDB", err);
            process.exitCode = 1;
        });
}

module.exports = app;


