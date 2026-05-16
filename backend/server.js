const express = require("express");

const cors = require("cors");

const swaggerJsDoc =
  require("swagger-jsdoc");

const swaggerUi =
  require("swagger-ui-express");

const incidentRoutes =
  require("./routes/incidentRoutes");

const authRoutes =
  require("./routes/authRoutes");

const app = express();

app.use(cors());

app.use(express.json());

/* ROUTES */

app.use("/incidents", incidentRoutes);

app.use("/auth", authRoutes);

/* SWAGGER */

const swaggerOptions = {

  definition: {

    openapi: "3.0.0",

    info: {

      title:
        "Incident Management API",

      version: "1.0.0",

      description:
        "Multi Tenant Incident Response Platform API"
    },

    servers: [
      {
        url: "http://localhost:5000"
      }
    ],

    components: {

      securitySchemes: {

        bearerAuth: {

          type: "http",

          scheme: "bearer",

          bearerFormat: "JWT"
        }
      }
    },

    security: [
      {
        bearerAuth: []
      }
    ]
  },

  apis: ["./routes/*.js"]
};

const swaggerDocs =
  swaggerJsDoc(swaggerOptions);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocs)
);

/* HOME */

app.get("/", (req, res) => {

  res.send(
    "Incident Management Backend Running"
  );
});

/* SERVER */

const PORT = 5000;

app.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );
});