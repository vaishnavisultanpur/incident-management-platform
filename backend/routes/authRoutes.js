const express = require("express");

const jwt = require("jsonwebtoken");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication APIs
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User registered
 */

// REGISTER
router.post("/register", async (req, res) => {

  try {

    res.json({

      success: true,

      message:
        "User registered successfully"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({

      success: false,

      message: "Registration failed"
    });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Login successful
 */

// LOGIN
router.post("/login", async (req, res) => {

  try {

    const token = jwt.sign(

      {
        userId: "123",
        role: "Admin",
        tenantId: "tenant1"
      },

      "secretkey",

      {
        expiresIn: "1d"
      }
    );

    res.json({

      success: true,

      message:
        "Login successful",

      token
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({

      success: false,

      message: "Login failed"
    });
  }
});

module.exports = router;