import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService, Company } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';
import { CompanyService } from '../../../core/services/company.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  showNotifications = false;
  currentCompany: Company | null = null;
  lastLogin = new Date().toLocaleString();
  notifications = [
    { id: 1, message: 'New update available', read: false },
    { id: 2, message: 'Your profile is 80% complete', read: true },
    { id: 3, message: 'New message from support', read: false }
  ];
  logoPath: string = "";

  constructor(
    private authService: AuthService,
    private router: Router,
    private companySevice: CompanyService
  ) {}

  ngOnInit(): void {
    this.currentCompany = this.authService.currentCompany;
    this.logoPath =  this.currentCompany?.logoPath ? environment.resourcesUrl + this.currentCompany?.logoPath : "assets/images/company-logo.png";
    // Subscribe to company changes
    this.authService.currentCompany$.subscribe(company => {
      this.currentCompany = company;
    });
  }

  get companyName(): string {
    return this.currentCompany?.nameEnglish || this.currentCompany?.nameArabic || 'Unknown Company';
  }

  markAsRead(id: number) {
    this.notifications = this.notifications.map(notification =>
      notification.id === id ? {...notification, read: true} : notification
    );
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  SendHi() {
    this.companySevice.getAll("Hi", "").subscribe({
      next: res => {
        console.log(res)
      },
      error: err => console.log(err)
    })
  }
}

