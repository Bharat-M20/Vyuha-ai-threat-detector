import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { createLog } from "../../logs/services/logService.js";
import { createAlert } from "../../alerts/services/alertService.js";
import { createIncident } from "../../incidents/services/incidentService.js";


/*
  ================================
  REGISTER USER
  ================================

  Public registration always creates
  a normal "user".

  Admin accounts should NOT be created
  through public registration.
*/
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body;


    // Basic validation

    if (
      !name ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email and password are required",
      });
    }


    // Check existing account

    const existingUser =
      await User.findOne({
        email: email.toLowerCase().trim(),
      });


    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }


    // Hash password

    const salt =
      await bcrypt.genSalt(10);

    const hashedPassword =
      await bcrypt.hash(
        password,
        salt
      );


    /*
      IMPORTANT:

      Do NOT accept role from req.body.

      Every public registration creates
      a normal user.
    */

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "user",
      status: "active",
      failedLoginAttempts: 0,
    });


    res.status(201).json({
      success: true,

      message:
        "User registered successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {

    console.error(
      "Registration Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  ================================
  LOGIN USER
  ================================
*/
export const loginUser = async (
  req,
  res
) => {
  try {

    const {
      email,
      password,
    } = req.body;


    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required",
      });
    }


    /*
      Find user
    */

    const user =
      await User.findOne({
        email: email.toLowerCase().trim(),
      });


    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }


    /*
      Check account status
    */

    if (user.status === "locked") {

      return res.status(403).json({
        success: false,
        message:
          "Account locked due to suspicious activity",
      });
    }


    /*
      Verify password
    */

    const isPasswordMatch =
      await bcrypt.compare(
        password,
        user.password
      );


    /*
      ================================
      FAILED LOGIN
      ================================
    */

    if (!isPasswordMatch) {

      user.failedLoginAttempts += 1;

      await user.save();


      /*
        Log failed attempt
      */

      await createLog({
        userId: user._id,

        action: "LOGIN",

        ipAddress: req.ip,

        status: "FAILED",

        details:
          "Invalid password",
      });


      /*
        Brute-force threshold
      */

      if (
        user.failedLoginAttempts >= 5
      ) {

        user.status = "locked";

        await user.save();


        /*
          Create security alert
        */

        await createAlert({
          userId: user._id,

          alertType:
            "BRUTE_FORCE_ATTEMPT",

          severity: "HIGH",

          description:
            "Multiple failed login attempts detected",
        });


        /*
          Create security incident
        */

        await createIncident({
          userId: user._id,

          incidentType:
            "ACCOUNT_LOCKED",

          severity: "HIGH",

          description:
            "User account locked after multiple failed login attempts",

          responseAction:
            "Account automatically locked by Vyuha AI",
        });


        return res.status(403).json({
          success: false,

          message:
            "Account locked due to multiple failed login attempts",
        });
      }


      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }


    /*
      ================================
      SUCCESSFUL LOGIN
      ================================
    */

    user.failedLoginAttempts = 0;

    user.lastLogin = new Date();

    await user.save();


    /*
      JWT contains:

      userId
      role

      This is what allows the backend
      to distinguish admin and user.
    */

    const token =
      jwt.sign(
        {
          userId: user._id,
          role: user.role,
        },

        process.env.JWT_SECRET,

        {
          expiresIn: "1d",
        }
      );


    /*
      Log successful login
    */

    await createLog({
      userId: user._id,

      action: "LOGIN",

      ipAddress: req.ip,

      status: "SUCCESS",

      details:
        "User logged in successfully",
    });


    res.status(200).json({
      success: true,

      message: "Login successful",

      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });

  } catch (error) {

    console.error(
      "Login Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


/*
  ================================
  GET PROFILE
  ================================
*/
export const getProfile = async (
  req,
  res
) => {
  try {

    const user =
      await User.findById(
        req.user.userId
      ).select("-password");


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }


    res.status(200).json({
      success: true,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        failedLoginAttempts:
          user.failedLoginAttempts,
        lastLogin:
          user.lastLogin,
      },
    });

  } catch (error) {

    console.error(
      "Profile Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

/*
  ==========================================
  SIMULATE BRUTE-FORCE ATTACK
  ==========================================

  Demonstration endpoint for project review.

  Flow:
  Failed attempts
        ↓
  Brute-force detected
        ↓
  Alert created
        ↓
  Incident created
        ↓
  Account locked
*/

export const simulateBruteForce = async (
  req,
  res
) => {
  try {
    const user = await User.findById(
      req.user.userId
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    /*
      Prevent repeated simulation on an
      already locked account.
    */

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message:
          "Account is already locked",
      });
    }

    /*
      Simulate the failed attempts.

      We directly set the counter to 5
      because this is a demonstration
      feature, not an actual attack.
    */

    user.failedLoginAttempts = 5;
    user.status = "locked";

    await user.save();

    /*
      Create security alert
    */

    const alert = await createAlert({
      userId: user._id,

      alertType:
        "BRUTE_FORCE_ATTEMPT",

      severity: "HIGH",

      description:
        "Simulated brute-force attack detected after multiple failed login attempts",
    });

    /*
      Create incident
    */

    const incident =
      await createIncident({
        userId: user._id,

        incidentType:
          "ACCOUNT_LOCKED",

        severity: "HIGH",

        description:
          "Account automatically locked after simulated brute-force attack",

        responseAction:
          "Account automatically locked by Vyuha AI",
      });

    /*
      Log simulation
    */

    await createLog({
      userId: user._id,

      action:
        "BRUTE_FORCE_SIMULATION",

      ipAddress: req.ip,

      status: "SUCCESS",

      details:
        "Brute-force attack simulation executed successfully",
    });

    /*
      Response
    */

    return res.status(200).json({
      success: true,

      message:
        "Brute-force attack simulated successfully",

      result: {
        accountLocked: true,
        failedLoginAttempts:
          user.failedLoginAttempts,
        alertCreated: !!alert,
        incidentCreated: !!incident,
      },
    });

  } catch (error) {

    console.error(
      "Brute Force Simulation Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};