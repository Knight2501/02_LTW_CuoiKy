import {api} from './client.js';
export const uploadsApi={uploadImage:file=>{const formData=new FormData();formData.append('image',file);return api('/uploads',{method:'POST',formData});}};
