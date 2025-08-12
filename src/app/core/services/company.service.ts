import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GenericHttpService } from '../../shared/services/generic-http-service';
import { environment } from '../../../environments/environment';

const endpointVal: string = 'Companies';

@Injectable({
  providedIn: 'root',
})
export class CompanyService extends GenericHttpService<any> {
  constructor(public override httpClient: HttpClient) {
    super(httpClient, endpointVal);
  }

  uploadLogo(file: File, companyId: number) {
    const formData = new FormData();
    formData.append('file', file);

    return this.httpClient.post<{ path: string }>(
      `${environment.apiUrl}${endpointVal}/Upload?companyId=${companyId}`,
      formData
    );
  }
}
