const { Router } = require("express");
const { register, login, verify, logout, forgotPassword, changePassword, getProfile } = require("../controller/auth.controller");
const refreshToken = require("../middleware/refresh-token");
const authmiddleware = require("../middleware/auth.middleware");

const Authrouter = Router();

Authrouter.post("/register", register);
Authrouter.post("/login", login);
Authrouter.post("/verify", verify)
Authrouter.get("/refresh", refreshToken)
Authrouter.get("/logout", logout)
Authrouter.post("/forgot_password", forgotPassword)
Authrouter.post("/change_password", changePassword)
Authrouter.get("/profile", authmiddleware, getProfile)

module.exports = Authrouter