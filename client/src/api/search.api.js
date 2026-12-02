// client/src/api/search.api.js
import { http } from './http.js';

// Trả về nguyên envelope { data, meta } (interceptor của http.js đã bóc response.data)
export const searchApi = {
  // params: { ingredients: 'trứng gà, hành lá', q?, categoryId?, difficulty?, maxTime?, page?, limit? }
  recipesByIngredients: (params) => http.get('/search/recipes', { params }),
};
