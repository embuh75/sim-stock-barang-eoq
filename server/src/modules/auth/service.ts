import { auth } from "../../config/betterauth";
import { uploadsFile, deleteFile } from "../../utils/file-handling";

export const signIn = async (body: any) => {
  const isEmail = "email" in body && body.email;

  const res = isEmail
    ? await auth.api.signInEmail({
        body: {
          email: body.email,
          password: body.password,
          rememberMe: body.rememberMe ? body.rememberMe : undefined,
        },
        asResponse: true,
      })
    : await auth.api.signInUsername({
        body: {
          username: body.username,
          password: body.password,
          rememberMe: body.rememberMe ? body.rememberMe : undefined,
        },
        asResponse: true,
      });

  return res;
};

export const updateUser = async (body: any, headers: any, user: any) => {
  const oldAvatar = user.avatar;
  let newFileName: string | undefined;

  try {
    if (body.email && body.email !== user.email) {
      await auth.api.changeEmail({ body: { newEmail: body.email }, headers });
    }

    if (body.password && body.currentPassword) {
      await auth.api.changePassword({
        body: {
          newPassword: body.password,
          currentPassword: body.currentPassword,
          revokeOtherSessions: body.logoutAll ?? false,
        },
        headers,
      });
    }

    if (body.image) {
      newFileName = (await uploadsFile("avatar", "avatar", body.image)).fileName;
    }

    await auth.api.updateUser({
      body: {
        name: body.name,
        username: body.username,
        avatar: newFileName,
      },
      headers,
    });
  } 
  catch (err: any) {
    if (newFileName) await deleteFile("avatar", newFileName);

    return false;
  }

  if (newFileName && oldAvatar) await deleteFile("avatar", oldAvatar);

  return true;
};

export const signOut = async (headers: any) => {
  const res = await auth.api.signOut({ headers });

  return res.success;
};