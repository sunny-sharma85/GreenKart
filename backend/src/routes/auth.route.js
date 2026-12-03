const express =  require("express")
const router = express.Router()
const authcontroller = require("../controllers/authcontroller")
const middleware = require("../middlewares/auth.middleware")

router.post("/register",authcontroller.RegisterUser)
router.post("/login",authcontroller.LoginUser)
router.get("/me", middleware.protect, (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});
module.exports = router;