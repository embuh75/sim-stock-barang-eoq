import mongoose from "mongoose";
import logger from "../utils/logger";

export const mongoDB = await mongoose.connect(`${process.env.MONGODB_URI}`, {dbName: `${process.env.MONGODB_DB_NAME}`, replicaSet: "rs0"});

export const client = mongoose.connection.getClient();

logger.info("koneksi database berhasil");