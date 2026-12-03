import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import {
  getAuthCookieClearOptions,
  getAuthCookieOptions,
} from "../config/authCookie.js";
import { getJwtSecret } from "../config/auth.js";

export const login = async (req, res) => {
  try {
    const { token: firebaseToken } = req.body;
    if (!firebaseToken) {
      return res.status(400).json({ message: "Token is required" });
    }

    const jwtSecret = getJwtSecret();
    const decoded = await getAuth(app).verifyIdToken(firebaseToken);

    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        $set: {
          email: decoded.email,
          name: decoded.name,
          profilePicture: decoded.picture,
        },
        $setOnInsert: {
          firebaseUid: decoded.uid,
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    const token = jwt.sign({ userId: user._id }, jwtSecret, {
      expiresIn: "7d",
    });

    res.cookie("token", token, getAuthCookieOptions());

    res.status(200).json(user);
  } catch (error) {
    console.error("Login error:", error.message);

    if (error.code?.startsWith("auth/")) {
      return res.status(401).json({ message: "Invalid Google sign-in token." });
    }

    return res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", getAuthCookieClearOptions());
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error.message);
    return res.status(500).json({
      message: "Error occurred while logging out",
    });
  }
};


export const me = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json(user);
  } catch (error) {
    console.error("Current user error:", error.message);
    return res.status(500).json({ message: "Unable to load your account." });
  }
};
