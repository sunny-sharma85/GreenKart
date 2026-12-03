const mongoose = require("mongoose")
const config = require("../config/config")
const dns= require("dns")
dns.setServers(["8.8.8.8","1.1.1.1"])

async function connectDb() {
    try{

        await mongoose.connect(config.MONGO_URI)
        console.log("DataBase is Connected Sucessfully")
    }
    catch(err){
        console.log(err)

    }
    
}

module.exports = connectDb