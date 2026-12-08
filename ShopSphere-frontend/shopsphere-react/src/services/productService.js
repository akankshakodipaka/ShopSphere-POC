import { productApi } from './api';
import { API, IMAGE_PATH } from '../config';

const data = res => res.data;

// ---- categories (CategoryController) ----
export const getCategories = (activeOnly = true) =>
  productApi.get('/v1/getCategoryDetails', { params: { activeOnly } }).then(data);
export const createCategory = body => productApi.post('/v1/createCategory', body).then(data);
export const updateCategory = (id, body) => productApi.put(`/v1/updateCategoryById/${id}`, body).then(data);
export const setCategoryActive = (id, active) =>
  productApi.put(`/v1/UpdateCategoryStatusById/${id}`, { active }).then(data);

// ---- sub-categories (SubCategoryController) ----
export const getSubCategories = ({ categoryId, activeOnly = true } = {}) =>
  productApi.get('/v1/getSubCategoryDetails', { params: { categoryId, activeOnly } }).then(data);
export const createSubCategory = body => productApi.post('/v1/createSubCategory', body).then(data);
export const updateSubCategory = (id, body) => productApi.put(`/v1/updateSubCategoriesById/${id}`, body).then(data);
export const setSubCategoryActive = (id, active) =>
  productApi.put(`/v1/updateSubCategoriesStatusById/${id}`, { active }).then(data);

// ---- products (ProductController) ----
// filters: { name, categoryId, subCategoryId, minPrice, maxPrice }. Empty ones are not sent.
export function searchProducts(filters = {}) {
  const params = {};
  Object.entries(filters).forEach(([k, v]) => { if (v !== '' && v != null) params[k] = v; });
  return productApi.get('/v1/getProductDetails', { params }).then(data);
}
export const getAllProducts = () => productApi.get('/v1/getAllProducts').then(data);          // admin: includes inactive
export const getProduct = id => productApi.get(`/v1/getProductById/${id}`).then(data);
export const createProduct = body => productApi.post('/v1/createProduct', body).then(data);
export const updateProduct = (id, body) => productApi.put(`/v1/updateProductById/${id}`, body).then(data);
export const setProductActive = (id, active) =>
  productApi.put(`/v1/updateProductStatusById/${id}`, { active }).then(data);

// ---- pictures (ProductImageController): stored in the Product service's database ----
export function uploadImage(id, file) {
  const form = new FormData();
  form.append('file', file);                       // the name "file" is what the controller expects
  return productApi.post(`/v1/uploadProductImage/${id}`, form).then(data);
}
// The address saved in a product's imageUrl (no server address, so the database stays portable)
export const imagePathFor = id => IMAGE_PATH + id;
// Full address to show in <img src>
export const imageSrc = url => (!url ? '' : url.startsWith('/') ? API.product + url : url);
