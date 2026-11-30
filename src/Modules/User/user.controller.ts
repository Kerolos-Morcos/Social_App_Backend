import { Router } from "express";

const userController = Router();

userController.get("/health", (req, res) => {
    res.json({ message: "User controller is healthy" });
});

export default userController;