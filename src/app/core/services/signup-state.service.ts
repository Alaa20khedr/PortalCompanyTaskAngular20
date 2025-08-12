import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SignupStateService {
  private companyIdSource = new BehaviorSubject<string | null>(null);
  private companyNameSource = new BehaviorSubject<string | null>(null);
  private companyEmailSource = new BehaviorSubject<string | null>(null);
  companyId$ = this.companyIdSource.asObservable();
  companyName$ = this.companyNameSource.asObservable();
  companyEmail$ = this.companyEmailSource.asObservable();

  setCompanyId(companyId: string) {
    this.companyIdSource.next(companyId);
  }

  getCompanyId(): string | null {
    return this.companyIdSource.value;
  }

  clearCompanyId() {
    this.companyIdSource.next(null);
  }

  setCompanyName(companyName: string) {
    this.companyNameSource.next(companyName);
  }

  getCompanyName(): string | null {
    return this.companyNameSource.value;
  }

  clearCompanyName() {
    this.companyNameSource.next(null);
  }

  setCompanyEmail(companyEmail: string) {
    this.companyEmailSource.next(companyEmail);
  }

  getCompanyEmail(): string | null {
    return this.companyEmailSource.value;
  }

  clearCompanyEmail() {
    this.companyEmailSource.next(null);
  }
}
