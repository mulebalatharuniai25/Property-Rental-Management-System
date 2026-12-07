import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';
  constructor(private http: HttpClient) {}
  getAll(e: string) { return this.http.get<any[]>(this.baseUrl + '/' + e); }
  create(e: string, d: any) { return this.http.post<any>(this.baseUrl + '/' + e, d); }
  update(e: string, id: number, d: any) { return this.http.put<any>(this.baseUrl + '/' + e + '/' + id, d); }
  delete(e: string, id: number) { return this.http.delete<any>(this.baseUrl + '/' + e + '/' + id); }
}