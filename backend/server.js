const  config  = require("./src/config/config")
const app = require("./app")
const connectDb = require("./src/db/db")
connectDb()


app.listen(config.PORT,()=>{
    console.log(`Server is Running on Port ${config.PORT}`)
})