import { Elysia, t } from "elysia";
import { status, getFile } from "./service";
import { statusModel, getFileModel } from "./model";
import { auth, authGuard } from "../../config/betterauth"

export const sistem = new Elysia().mount(auth.handler).macro(authGuard);

sistem.get("/status", status(), { detail: statusModel.detail });

sistem.get("/file/:prefix/:fileName", ({ params, set }) => getFile(params, set), {
    auth: true,
    params: getFileModel.params,
    detail: getFileModel.detail,
  }
);