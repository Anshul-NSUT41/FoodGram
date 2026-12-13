const mongoose = require("mongoose");
async function connectDB() {
    try {
        await mongoose.connect("mongodb://localhost:27017/foodgram");
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
}

module.exports = connectDB;