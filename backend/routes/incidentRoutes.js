const express =
  require("express");

const {
  PrismaClient
} = require("@prisma/client");

const authMiddleware =
  require("../middleware/authMiddleware");

const roleMiddleware =
  require("../middleware/roleMiddleware");

const prisma =
  new PrismaClient();

const router =
  express.Router();

/* JWT PROTECTION */

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Incidents
 *   description: Incident APIs
 */

/**
 * @swagger
 * /incidents:
 *   get:
 *     summary: Get all incidents
 *     tags: [Incidents]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 */

// GET INCIDENTS
router.get(
  "/",
  async (req, res) => {

    try {

      const incidents =
        await prisma.incident.findMany({

          where: {
            tenantId:
              req.user.tenantId
          },

          include: {
            comments: true
          },

          orderBy: {
            createdAt: "desc"
          }
        });

      res.json(incidents);

    } catch (error) {

      console.log(error);

      res.status(500).json({

        message:
          "Failed to fetch incidents"
      });
    }
  }
);

/**
 * @swagger
 * /incidents:
 *   post:
 *     summary: Create incident
 *     tags: [Incidents]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Incident created
 */

// CREATE INCIDENT
router.post(
  "/",

  roleMiddleware([
    "Admin",
    "Manager"
  ]),

  async (req, res) => {

    try {

      const {
        title,
        description,
        priority
      } = req.body;

      const incident =
        await prisma.incident.create({

          data: {

            title,

            description,

            priority,

            status: "OPEN",

            tenantId:
              req.user.tenantId
          }
        });

      res.json(incident);

    } catch (error) {

      console.log(error);

      res.status(500).json({

        message:
          "Failed to create incident"
      });
    }
  }
);

/**
 * @swagger
 * /incidents/{id}:
 *   put:
 *     summary: Update incident status
 *     tags: [Incidents]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Incident updated
 */

// UPDATE INCIDENT
router.put(
  "/:id",

  roleMiddleware([
    "Admin",
    "Manager"
  ]),

  async (req, res) => {

    try {

      const { status } =
        req.body;

      const incident =
        await prisma.incident.update({

          where: {
            id:
              req.params.id
          },

          data: {
            status
          }
        });

      res.json(incident);

    } catch (error) {

      console.log(error);

      res.status(500).json({

        message:
          "Failed to update incident"
      });
    }
  }
);

/**
 * @swagger
 * /incidents/{id}/comments:
 *   post:
 *     summary: Add comment
 *     tags: [Incidents]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Comment added
 */

// ADD COMMENT
router.post(
  "/:id/comments",

  roleMiddleware([
    "Admin",
    "Manager",
    "User"
  ]),

  async (req, res) => {

    try {

      const { message } =
        req.body;

      const comment =
        await prisma.comment.create({

          data: {

            message,

            incidentId:
              req.params.id
          }
        });

      res.json(comment);

    } catch (error) {

      console.log(error);

      res.status(500).json({

        message:
          "Failed to add comment"
      });
    }
  }
);

module.exports = router;