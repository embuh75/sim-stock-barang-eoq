import { t } from "elysia";

const categoryTypes = {
  id: t.String(),
  name: t.String(),
  description: t.String(),
  search: t.String(),
  isActive: t.BooleanString(),
  page: t.Number(),
  limit: t.Number(),
};

export const categoryModel = {
  body: t.Object({
    name: categoryTypes.name,
    description: categoryTypes.description,
  }),
  body_optional: t.Object({
    name: t.Optional(categoryTypes.name),
    description: t.Optional(categoryTypes.description),
  }),
  query: t.Object({
    page: t.Optional(categoryTypes.page),
    limit: t.Optional(categoryTypes.limit),
    search: t.Optional(categoryTypes.search),
    isActive: t.Optional(categoryTypes.isActive),
  }),
  params: t.Object({
    id: t.Optional(categoryTypes.id),
  }),
};
