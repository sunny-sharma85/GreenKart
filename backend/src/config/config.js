const dotenv = require("dotenv")
dotenv.config()


if(!process.env.PORT){
    throw new Error("Port is not Defined in environment")
}

if(!process.env.MONGO_URI){
    throw new Error("Mongo Uri is not Defined in environment")
}

if(!process.env.JWT_SECRET){
    throw new Error("Jwt Secret is not Defined in environment")
}

if(!process.env.ADMIN_EMAIL){
    throw new Error("Jwt Secret is not Defined in environment")
}

if(!process.env.ADMIN_PASSWORD){
    throw new Error("Jwt Secret is not Defined in environment")
}

if(!process.env.RAZORPAY_ID_KEY){
    throw new Error("Jwt Secret is not Defined in environment")
}

if(!process.env.RAZORPAY_SECRET_KEY){
    throw new Error("Jwt Secret is not Defined in environment")
}

if(!process.env.GEMINI_API_KEY){
    throw new Error("Jwt Secret is not Defined in environment")
}

const config={
    MONGO_URI:process.env.MONGO_URI,
    JWT_SECRET:process.env.JWT_SECRET,
    ADMIN_EMAIL:process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD:process.env.ADMIN_PASSWORD,
    PORT:process.env.PORT,
    RAZORPAY_ID_KEY:process.env.RAZORPAY_ID_KEY,
    RAZORPAY_SECRET_KEY:process.env.RAZORPAY_SECRET_KEY,
    GEMINI_API_KEY:process.env.GEMINI_API_KEY
}
module.exports = config