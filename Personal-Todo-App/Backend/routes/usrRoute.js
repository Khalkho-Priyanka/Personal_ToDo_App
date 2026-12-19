import express from "express"

import {register, login, getMe, updateProfile, changePassword} from "../controller/userController.js"
import { protect } from "../middleware/auth.js" 

const route = express.Router();

route.post("/register", register)
route.post("/login", login)

route.get("/me", protect, getMe)
route.put("/profile", protect, updateProfile)
route.put("/password", protect, changePassword)

export default route;