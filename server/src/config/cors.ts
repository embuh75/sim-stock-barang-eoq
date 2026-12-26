import cors from "@elysia/cors";

export const kors = cors({
  origin: process.env.ORIGIN,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  exposeHeaders: ["Content-Type", "Authorization"],
});
