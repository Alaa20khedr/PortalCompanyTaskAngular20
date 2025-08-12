import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GenericHttpService } from '../../shared/services/generic-http-service';
import { environment } from '../../../environments/environment';

const endpointVal: string = 'OtpCode';

@Injectable({
  providedIn: 'root',
})
export class OtpCodeService extends GenericHttpService<any> {
  constructor(public override httpClient: HttpClient) {
    super(httpClient, endpointVal);
  }
}
