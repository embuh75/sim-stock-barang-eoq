import mongoose from "mongoose";
import logger from "../utils/logger";

export const mongoDB = await mongoose.connect(`${process.env.MONGODB_URI}`,);

export const client = mongoose.connection.getClient();

export const database = client.db(`${process.env.MONGODB_DB_NAME}`);

logger.info("koneksi database berhasil");