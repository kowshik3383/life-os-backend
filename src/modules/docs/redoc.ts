import { Router, Request, Response } from 'express';

const router = Router();

// ReDoc route - serves a clean HTML page with API documentation
router.get('/', (req: Request, res: Response) => {
  const html = `
<!DOCTYPE html>
<html>
  <head>
    <title>Life OS API Docs</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      body {
        margin: 0;
        padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
      }
      .header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        text-align: center;
      }
      .header h1 {
        margin: 0;
        font-size: 24px;
      }
      .header p {
        margin: 8px 0 0;
        opacity: 0.9;
        font-size: 14px;
      }
      redoc {
        display: block;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>Life OS API Documentation</h1>
      <p>A comprehensive API for tracking daily activities, fitness, habits, and personal productivity</p>
    </div>
    <redoc spec-url="/openapi.json"></redoc>
    <script src="https://cdn.jsdelivr.net/npm/redoc@latest/bundles/redoc.standalone.js"></script>
  </body>
</html>
  `;

  res.send(html);
});

export default router;