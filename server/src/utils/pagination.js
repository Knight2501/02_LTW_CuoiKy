// server/src/utils/pagination.js
// page mặc định 1; limit mặc định 12, tối đa 50 (§2.4)
export const parsePagination = (query = {}, { defaultLimit = 12, maxLimit = 50 } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

export const buildMeta = (page, limit, total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });
