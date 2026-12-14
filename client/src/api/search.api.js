import { http } from './http.js';

export const searchApi = {
  recipesByIngredients: (params) => http.get('/search/recipes', { params }),
  suggestIngredients: (params) => http.get('/search/ingredients', { params }),
  suggestRecipes: (params) => http.get('/search/suggest-recipes', { params }),
};
