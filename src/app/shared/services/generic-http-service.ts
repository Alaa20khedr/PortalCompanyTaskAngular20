import {
  HttpClient,
  HttpEvent,
  HttpHeaders,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class GenericHttpService<T> {
  constructor(public httpClient: HttpClient, private endpoint: String) {}

  url: string = environment.apiUrl;
  header = new HttpHeaders().set(
    'Authorization',
    `Bearer ${localStorage.getItem('dchAccessToken')}`
  );

  create(item: T): Observable<T> {
    return this.httpClient
      .post<T>(`${this.url}${this.endpoint}`, item, { headers: this.header })
      .pipe(map((data) => data as T));
  }

  createByRoute(item: T, routeName: string): Observable<T> {
    return this.httpClient
      .post<T>(`${this.url}${this.endpoint}/${routeName}`, item, {
        headers: this.header,
      })
      .pipe(map((data) => data as T));
  }

  postToRoute<R = any>(routeName: string, payload: any): Observable<R> {
    return this.httpClient
      .post<R>(`${this.url}${this.endpoint}/${routeName}`, payload, {
        headers: this.header,
      });
  }

  createLst(item: T[]): Observable<T[]> {
    return this.httpClient
      .post<T[]>(`${this.url}${this.endpoint}`, item, { headers: this.header })
      .pipe(map((data) => data as T[]));
  }

  update(id: number, item: T, routeName?: string): Observable<T> {
    if (id != undefined)
      return this.httpClient
        .put<T>(
          `${this.url}${this.endpoint}${
            routeName != null ? '/' + routeName : ''
          }/${id}`,
          item,
          { headers: this.header }
        )
        .pipe(map((data) => data as T));
    else
      return this.httpClient
        .put<T>(
          `${this.url}${this.endpoint}${
            routeName != null ? '/' + routeName : ''
          }`,
          item,
          { headers: this.header }
        )
        .pipe(map((data) => data as T));
  }

  updateTwoKeys(
    id: number,
    anotherKey: number,
    item: T,
    routeName?: string
  ): Observable<T> {
    return this.httpClient
      .put<T>(
        `${this.url}${this.endpoint}${
          routeName != null ? '/' + routeName : ''
        }/${id}/${anotherKey}`,
        item,
        { headers: this.header }
      )
      .pipe(map((data) => data as T));
  }


  updateByRoute(routeName: string, item: T, id?: number): Observable<T> {
    if (id != undefined)
      return this.httpClient
        .put<T>(`${this.url}${this.endpoint}/${routeName}/${id}`, item, {
          headers: this.header,
        })
        .pipe(map((data) => data as T));
    else
      return this.httpClient
        .put<T>(`${this.url}${this.endpoint}/${routeName}`, item, {
          headers: this.header,
        })
        .pipe(map((data) => data as T));
  }

  getById(id: number): Observable<T> {
    return this.httpClient
      .get(`${this.url}${this.endpoint}/${id}`, { headers: this.header })
      .pipe(map((data) => data as T));
  }

  getByRoute(routeName: string, id: number): Observable<T> {
    return this.httpClient
      .get(`${this.url}${this.endpoint}/${routeName}/${id}`, {
        headers: this.header,
      })
      .pipe(map((data) => data as T));
  }

  getByRouteWithoutId(routeName: string): Observable<T> {
    return this.httpClient
      .get(`${this.url}${this.endpoint}/${routeName}`, { headers: this.header })
      .pipe(map((data) => data as T));
  }

  getValue(routeName: string, id: number): Observable<any> {
    return this.httpClient
      .get(`${this.url}${this.endpoint}/${routeName}/${id}`, {
        headers: this.header,
      })
      .pipe(tap((data: any) => data.items));
  }



  getAll(routeName: string, queryOptions: string | null): Observable<T[]> {
    queryOptions = queryOptions?.replace('undefined', '')??"";
    return this.httpClient
      .get(`${this.url}${this.endpoint}/${routeName}?${queryOptions}`, {
        observe: 'response',
        headers: this.header,
      })
      .pipe(tap((data: any) => data.items));
  }

  deleteById(id: number) {
    return this.httpClient.delete(`${this.url}${this.endpoint}/${id}`, {
      headers: this.header,
    });
  }

  isUnique(queryOptions: string): Observable<boolean> {
    return this.httpClient
      .get(`${this.url}${this.endpoint}/IsUnique?${queryOptions}`, {
        headers: this.header,
      })
      .pipe(tap((data: any) => data.items));
  }

  upload(file: File): Observable<HttpEvent<any>> {
    const formData: FormData = new FormData();
    formData.append('file', file);
    const req = new HttpRequest(
      'POST',
      `${environment.apiUrl}${this.endpoint}/upload`,
      formData,
      {
        reportProgress: false,
        responseType: 'json',
      }
    );
    return this.httpClient.request(req);
  }

  getFiles(): Observable<any> {
    return this.httpClient.get(`${environment.apiUrl}/${this.endpoint}/files`, {
      headers: this.header,
    });
  }

  generateReport(routeName:string, queryOptions: string | null): Observable<Blob> {
    queryOptions = queryOptions?.replace('undefined', '')??"";
    return this.httpClient.get(`${this.url}${this.endpoint}/${routeName}?${queryOptions}`, {
      responseType: 'blob',
    });
  }
}
