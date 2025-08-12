import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Company {
  id: string;
  email: string;
  nameArabic?: string;
  nameEnglish?: string;
  phoneNumber?: string;
  websiteUrl?: string;
  logoPath?: string;
  isVerified?: boolean;
}

export interface AuthResponse {
  company: Company;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
  accessToken: string;
}

// Add interface for decoded token claims
export interface TokenClaims {
  CompanyId: number;
  NameArabic: string;
  NameEnglish: string;
  LogoPath: string;
  PhoneNumber: string;
  Email: string;
  IsVerified: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentCompanySubject = new BehaviorSubject<Company | null>(null);
  public currentCompany$ = this.currentCompanySubject.asObservable();

  private readonly ACCESS_TOKEN_KEY = 'AccessToken';
  private readonly REFRESH_TOKEN_KEY = 'RefreshToken';
  private readonly COMPANY_DATA_KEY = 'CompanyData';

  constructor(private http: HttpClient) {
    this.loadCompanyFromStorage();
  }

  // Get current company synchronously
  get currentCompany(): Company | null {
    return this.currentCompanySubject.value;
  }

  // Get access token
  get accessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  // Get refresh token
  get refreshTokenValue(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // Check if company is authenticated
  get isAuthenticated(): boolean {
    return !!this.accessToken && !!this.currentCompany;
  }

  // Check if token is expired
  isTokenExpired(): boolean {
    const token = this.accessToken;
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      return Date.now() >= expirationTime;
    } catch (error) {
      return true;
    }
  }

  // Decode JWT token and extract claims
  private decodeToken(token: string): TokenClaims | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const payload = JSON.parse(jsonPayload);
      
      return {
        CompanyId: parseInt(payload.CompanyId),
        NameArabic: payload.NameArabic || '',
        NameEnglish: payload.NameEnglish || '',
        LogoPath: payload.LogoPath || '',
        PhoneNumber: payload.PhoneNumber || '',
        Email: payload.Email || '',
        IsVerified: payload.IsVerified === '0' ? false : true
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  // Extract company data from token
  private extractCompanyFromToken(token: string): Company | null {
    const claims = this.decodeToken(token);
    if (!claims) return null;

    return {
      id: claims.CompanyId.toString(),
      email: claims.Email,
      nameArabic: claims.NameArabic,
      nameEnglish: claims.NameEnglish,
      phoneNumber: claims.PhoneNumber,
      logoPath: claims.LogoPath,
      isVerified: claims.IsVerified
    };
  }

  // Login
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}Account/Login`, credentials)
      .pipe(
        tap(response => {
          console.log(response);
          this.handleAuthentication(response);
        }),
        catchError(error => {
          console.error('Login failed:', error);
          return throwError(() => error);
        })
      );
  }

  // Signup
  signup(companyData: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}Account/SignUp`, companyData)
      .pipe(
        tap(response => this.handleAuthentication(response)),
        catchError(error => {
          console.error('Signup failed:', error);
          return throwError(() => error);
        })
      );
  }

  // Refresh token
  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this.refreshTokenValue;
    const accessToken = this.accessToken ?? "";
    
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    // Send both access token and refresh token
    const request: RefreshTokenRequest = { 
      refreshToken,
      accessToken
    };
    
    return this.http.post<AuthResponse>(`${environment.apiUrl}Account/RefreshToken`, request)
      .pipe(
        tap(response => this.handleAuthentication(response)),
        catchError(error => {
          console.error('Token refresh failed:', error);
          this.logout();
          return throwError(() => error);
        })
      );
  }

  // Logout
  logout(): void {
    // Clear tokens and company data
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.COMPANY_DATA_KEY);

    // Clear current company
    this.currentCompanySubject.next(null);
  }

  // Update company data
  updateCompanyData(companyData: Partial<Company>): void {
    const currentCompany = this.currentCompany;
    if (currentCompany) {
      const updatedCompany = { ...currentCompany, ...companyData };
      this.currentCompanySubject.next(updatedCompany);
      localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(updatedCompany));
    }
  }

  // Update tokens (used by interceptor)
  updateTokens(accessToken: string, refreshToken?: string): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    }
    
    // Extract company data from new token
    const company = this.extractCompanyFromToken(accessToken);
    if (company) {
      this.currentCompanySubject.next(company);
      localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(company));
    }
  }

  // Load company from localStorage on app startup
  private loadCompanyFromStorage(): void {
    const companyData = localStorage.getItem(this.COMPANY_DATA_KEY);
    if (companyData) {
      try {
        const company = JSON.parse(companyData);
        this.currentCompanySubject.next(company);
      } catch (error) {
        console.error('Error parsing company data from localStorage:', error);
        this.logout();
      }
    } else {
      // Try to extract company data from token if available
      const token = this.accessToken;
      if (token) {
        const company = this.extractCompanyFromToken(token);
        if (company) {
          this.currentCompanySubject.next(company);
          localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(company));
        }
      }
    }
  }

  // Handle successful authentication
  private handleAuthentication(response: AuthResponse): void {
    // Store tokens
    localStorage.setItem(this.ACCESS_TOKEN_KEY, response.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);

    // Extract company data from token instead of response.company
    const company = this.extractCompanyFromToken(response.accessToken);
    if (company) {
      // Store company data
      localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(company));
      // Update current company
      this.currentCompanySubject.next(company);
    } else if (response.company) {
      // Fallback to response.company if token decoding fails
      localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(response.company));
      this.currentCompanySubject.next(response.company);
    }
  }

  // Verify token with server
  verifyToken(): Observable<boolean> {
    if (!this.accessToken) {
      return of(false);
    }

    return this.http.get<{ isValid: boolean }>(`${environment.apiUrl}Account/VerifyToken`)
      .pipe(
        map(response => response.isValid),
        catchError(() => of(false))
      );
  }

  // Get company profile
  getCompanyProfile(): Observable<Company> {
    return this.http.get<Company>(`${environment.apiUrl}Account/Profile`)
      .pipe(
        tap(company => {
          this.currentCompanySubject.next(company);
          localStorage.setItem(this.COMPANY_DATA_KEY, JSON.stringify(company));
        })
      );
  }

  // Change password
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Account/ChangePassword`, {
      currentPassword,
      newPassword
    });
  }

  // Forgot password
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Account/ForgotPassword`, { email });
  }

  // Reset password
  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/Account/ResetPassword`, {
      token,
      newPassword
    });
  }
}
