import e from "express";
import { signup, login, logout, updateUser } from "../controllers/user";
import {authenticate} from "../middlewares/auth.js"

const router = e.Router()

router.post("/update-user", authenticate, updateUser)
router.post("/get-user", authenticate,getUser)
router.post("/sign-up", signup)
router.post("/login", login)
router.post("/logout", logout)

export default router