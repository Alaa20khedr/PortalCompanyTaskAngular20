import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GenericHttpService } from '../../shared/services/generic-http-service';

const endpointVal: string = 'Account';

@Injectable({
  providedIn: 'root',
})
export class AccountService extends GenericHttpService<any> {
  constructor(public override httpClient: HttpClient) {
    super(httpClient, endpointVal);
  }
}
