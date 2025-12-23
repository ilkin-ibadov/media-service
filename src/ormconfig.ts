import { DataSourceOptions } from "typeorm";
import { MediaItem } from "./modules/media/media-item.entity";

export const typeOrmConfig: DataSourceOptions = {
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "media-service",
    entities: [MediaItem],
    synchronize: true,
    logging: false,
};
