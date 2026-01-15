const express = require("express");
const router = express.Router();
const { signup ,login ,verifyOtp , forgetPassword, deleteUser  } = require("../controllers/authControllers");


const { getUsers,
  updateUser,
  tableDeleteUser, getUserGraph} = require("../controllers/tableControllers");


router.post("/signup", signup);
router.post("/login", login);
router.post("/verifyOtp", verifyOtp);
router.post("/forgetPassword", forgetPassword);


router.get("/table/users", getUsers);
router.put("/table/users/:id", updateUser);
router.delete("/table/users/:id", tableDeleteUser);


router.get("/table/users/graph", getUserGraph);


module.exports = router;
