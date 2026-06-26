import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { createLog } from "../../logs/services/logService.js";
import { createAlert } from "../../alerts/services/alertService.js";
import { createIncident } from "../../incidents/services/incidentService.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message: "Account locked due to suspicious activity",
      });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      user.failedLoginAttempts += 1;

      await user.save();

      await createLog({
        userId: user._id,
        action: "LOGIN",
        ipAddress: req.ip,
        status: "FAILED",
        details: "Invalid password",
      });

      if (user.failedLoginAttempts >= 5) {
        user.status = "locked";
        await user.save();
        await createAlert({
          userId: user._id,
          alertType: "BRUTE_FORCE_ATTEMPT",
          severity: "HIGH",
          description:
            "Multiple failed login attempts detected",
        });
        
        await createIncident({
          userId: user._id,
          incidentType: "ACCOUNT_LOCKED",
          severity: "HIGH",
          description:
            "User account locked after multiple failed login attempts",
          responseAction:
            "Account automatically locked by SentinelX AI",
        });
      }

      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    // Reset failed login attempts on successful login
    user.failedLoginAttempts = 0;
    await user.save();

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    await createLog({
      userId: user._id,
      action: "LOGIN",
      ipAddress: req.ip,
      status: "SUCCESS",
      details: "User logged in successfully",
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.userId
    ).select("-password");

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};