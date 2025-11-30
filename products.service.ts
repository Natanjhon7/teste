// src/app/services/products.service.ts
import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Category {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string | any;
  stock: number;
  alcoholContent?: number;
  volume?: string;
  brand?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  image?: string;
  available?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  constructor(private api: ApiService) { }

  getProductById(id: string): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`);
  }

  createProduct(productData: Product): Observable<{success: boolean, data: Product}> {
    return this.api.post('/products', productData);
  }

  updateProduct(id: string, productData: Partial<Product>): Observable<{success: boolean, data: Product}> {
    return this.api.put(`/products/${id}`, productData);
  }

  deleteProduct(id: string): Observable<{success: boolean, message: string, data: Product}> {
    return this.api.delete(`/products/${id}`);
  }

  getCategories(): Observable<any> {
    return this.api.get('/categories');
  }

  getProducts(): Observable<Product[]> {
  console.log('🔄 Buscando produtos da API...');
  return this.api.get<Product[]>('/products').pipe(
    tap(response => {
      console.log('📦 Resposta da API:', response);
      console.log('📦 Tipo da resposta:', typeof response);
      console.log('📦 É array?', Array.isArray(response));
    })
  );
}


}
