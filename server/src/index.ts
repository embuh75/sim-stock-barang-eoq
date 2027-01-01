import { Elysia } from "elysia";
import { kors } from "./config/cors";
import { openApi } from "./config/openapi";
import logger from "./utils/logger";

// ROUTES
import { sistem } from "./modules/system";
import { authRoute } from "./modules/auth";
import { categoryRoute } from "./modules/category";
import { productRoute } from "./modules/product";
import { supplierRoute } from "./modules/supplier";
import { stockRoute } from "./modules/stock";
import { eoqRoute } from "./modules/eoq";

const elysia = new Elysia({ prefix: "/api/v1" });
const PORT = process.env.PORT || 3000;

// Plugins
elysia.use(kors);
elysia.use(openApi);

// ROUTES
elysia.use(authRoute);
elysia.use(sistem);
elysia.use(categoryRoute);
elysia.use(productRoute);
elysia.use(supplierRoute);
elysia.use(stockRoute);
elysia.use(eoqRoute);

const startServer = async () => {
  elysia.listen(PORT, () => {
    logger.info(
      `🦊 Elysia server berjalan di http://${elysia.server?.hostname}:${elysia.server?.port}/api/v1`,
    );
    logger.info(
      `Liat dokumentasi di http://${elysia.server?.hostname}:${elysia.server?.port}/api/v1/openapi`,
    );
  });
};

startServer();
