const mongoose = require("mongoose");
require("dotenv").config();
const initdata = require("./data.js");

const Listing = require("../models/lisiting.js");

const localMongoUrl = `mongodb://${process.env.LOCAL_MONGODB_HOST || "127.0.0.1"}:${process.env.LOCAL_MONGODB_PORT || "27017"}/${process.env.LOCAL_MONGODB_DATABASE || "wanderlust"}`;
const databaseUrl = process.env.ATLASDB_URL === undefined
    ? localMongoUrl
    : process.env.ATLASDB_URL;

async function main() {
    try {
        await mongoose.connect(databaseUrl);
        console.log("connection to db");
        await initDB();
    } catch (err) {
        console.error("Unable to seed database", err);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

const initDB = async()=>{
    await Listing.deleteMany({});
  initdata.data = initdata.data.map((obj)=>({
        ...obj,
        owner :'6ab9783dc6e055c197aaa499'

    }));
    await Listing.insertMany(initdata.data);
    console.log("data was saved");
};

main();
