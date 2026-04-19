import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./openapi";

const router = Router();

// Only allow in development (optional)
if (process.env.NODE_ENV === "development") {
  router.use(
    "/",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customCss: ".swagger-ui .topbar { display: none }",
      customSiteTitle: "Life OS API Docs",
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
      },
    }),
  );
} else {
  router.get("/", (req, res) => {
    res.status(403).json({
      success: false,
      message: "Swagger UI only available in development",
    });
  });
}

export default router;
