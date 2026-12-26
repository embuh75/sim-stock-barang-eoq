import { t } from "elysia";

const authValidator = {
  id: t.String(),
  email: t.String({
    format: "email",
    examples: ["username@email.com"],
    error: "email: Format harus berupa email!.",
  }),
  name: t.String({ minLength: 1, error: "name: minimal 1 karakter." }),
  username: t.String({
    minLength: 3,
    examples: ["user69", "user67"],
    error: "username: minimal 3 karakter.",
  }),
  password: t.String(),
  currentPassword: t.String(),
  rememberMe: t.BooleanString({
    error: "rememberMe: format harus berupa boolean.",
  }),
  logoutAll: t.BooleanString({
    error: "logoutAll: format harus berupa boolean.",
  }),
  image: t.File({
    type: "image/*",
    maxSize: "1m",
    examples: ["image.jpg", "image.png"],
    error: "image: format tidak sesuai atau file melebihi 1MB.",
  }),
  role: t.UnionEnum(["user", "admin"], {
    default: "user",
    error: "hanya menerima: 'user' atau 'admin'.",
  }),
  page: t.Number({
    minimum: 1,
    default: 1,
    error: "format harus angka dan minimal 1.",
  }),
  limit: t.Number({
    minimum: 1,
    default: 10,
    error: "format harus angka dan minimal 1.",
  }),
  roleFilter: t.Union([t.Literal("admin"), t.Literal("user")], {
    default: "user",
    error: "hanya menerima: 'user' atau 'admin'.",
  }),
  usersSorting: t.Union(
    [t.Literal("name"), t.Literal("email"), t.Literal("createdAt")],
    {
      default: "createdAt",
      error: "hanya menerima: 'name', 'email', 'createdAt'.",
    },
  ),
  usersOrder: t.Union([t.Literal("asc"), t.Literal("desc")], {
    default: "desc",
    error: "hanya menerima: 'asc', 'desc'.",
  }),
  cookie: t.String({
    description: "Cookie session Better Auth",
    error: "Cookie harus berupa string dan diisi.",
  }),
};

export const signInModel = {
  body: t.Union([
    t.Object({
      email: authValidator.email,
      password: authValidator.password,
      rememberMe: t.Optional(authValidator.rememberMe),
    }),
    t.Object({
      username: authValidator.username,
      password: authValidator.password,
      rememberMe: t.Optional(authValidator.rememberMe),
    }),
  ]),
  detail: {
    tags: ["Autentikasi"],
    summary: "Sign-In",
    description:
      "Endpoint untuk Sign-In dengan Email atau Username & Password.",
  },
};

export const updateUserModel = {
  headers: t.Object({
    cookie: authValidator.cookie,
  }),
  body: t.Object({
    name: t.Optional(authValidator.name),
    email: t.Optional(authValidator.email),
    username: t.Optional(authValidator.username),
    password: t.Optional(authValidator.password),
    currentPassword: t.Optional(authValidator.currentPassword),
    logoutAll: t.Optional(authValidator.logoutAll),
    image: t.Optional(authValidator.image),
  }),
  detail: {
    tags: ["Autentikasi"],
    summary: "Update User",
    description:
      "Endpoint untuk memperbarui data user berdasarkan user yang login.",
    security: [{ bearerAuth: [] }],
  },
};

export const meModel = {
  headers: t.Object({
    cookie: authValidator.cookie,
  }),
  detail: {
    tags: ["Autentikasi"],
    summary: "Check Session",
    description: "Endpoint untuk mengecek sesi user yang sedang aktif.",
    security: [{ bearerAuth: [] }],
  },
};

export const signOutModel = {
  headers: t.Object({
    cookie: authValidator.cookie,
  }),
  detail: {
    tags: ["Autentikasi"],
    summary: "Sign-Out",
    description: "Endpoint untuk Logout user yang sedang aktif.",
    security: [{ bearerAuth: [] }],
  },
};
