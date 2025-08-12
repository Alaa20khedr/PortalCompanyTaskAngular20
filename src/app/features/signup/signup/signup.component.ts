import { CompanyService } from './../../../core/services/company.service';
import { AuthService } from '../../../core/services/auth.service';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { emailValidator, arabicTextValidator } from '../../../shared/validators/custom-validators';
import { CommonModule } from '@angular/common';
import { LogoUploader } from '../../../shared/components/logo-uploader/logo-uploader';
import { Router } from '@angular/router';
import { AccountService } from '../../../core/services/account.service';
import { SignupStateService } from '../../../core/services/signup-state.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LogoUploader],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signupForm: FormGroup;
  logoForm: FormGroup;
  logoPreview: string | ArrayBuffer | null = null;
  currentStep: number = 1;
  companyId: string | null = null;
  uploadedLogoPath: string | null = null;
  selectedFile: File | null = null;
  isLoading: boolean = false;
  
  // Toast properties
  showToast: boolean = false;
  toastMessage: string = '';
  toastType: 'success' | 'error' | 'info' = 'info';
  toastTimeout: any;

  constructor(
    private fb: FormBuilder,
     private accountService: AccountService,
    private authService: AuthService,
    private companiesService: CompanyService,
    private router: Router,
    private signupStateService: SignupStateService
  ) {
    this.logoForm = this.fb.group({
      file: [null]
    });

    this.signupForm = this.fb.group({
      nameArabic: ['', [Validators.required, arabicTextValidator()]],
      nameEnglish: ['', Validators.required],
      email: ['', [Validators.required, emailValidator()!]],
      phoneNumber: [''],
      websiteUrl: ['']
    });
  }


  private showToastMessage(message: string, type: 'success' | 'error' | 'info' = 'info', duration: number = 3000): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    
 
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  
    this.toastTimeout = setTimeout(() => {
      this.showToast = false;
    }, duration);
  }

  get nameArabic() { return this.signupForm.get('nameArabic')!; }
  get nameEnglish() { return this.signupForm.get('nameEnglish')!; }
  get email() { return this.signupForm.get('email'); }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      if (!file.type.match(/image\/*/)) {
        this.showToastMessage('Please upload an image file', 'error');
        return;
      }

      if (file.size > 2097152) {
        this.showToastMessage('Maximum file size is 2MB', 'error');
        return;
      }

      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.logoPreview = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  removeSelectedFile(): void {
    this.selectedFile = null;
    this.logoPreview = null;
    this.uploadedLogoPath = null;

    const fileInput = document.getElementById('logoFile') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

    this.showToastMessage('The selected logo has been removed', 'info');
  }

  uploadLogo(): void {
    if (this.selectedFile && this.companyId) {
      this.companiesService.uploadLogo(this.selectedFile, parseInt(this.companyId)).subscribe({
        next: (res: any) => {
          this.uploadedLogoPath = res.path;
           this.router.navigate(['/otp']);
        },
        error: err => {
          this.isLoading = false;
          this.showToastMessage('Logo upload failed. Please try again.', 'error');
          console.error('Logo upload failed', err);
        }
      });
    }
  }

  skipLogoUpload(): void {
 
    console.log('Logo upload skipped');
    this.router.navigate(['/otp']);
  }

  onSubmit(): void {
    if (this.signupForm.valid) {
      this.authService.signup(this.signupForm.value).subscribe({
        next: (res: any) => {
          console.log('Company created successfully:', res);
         

          this.companyId = res.companyId || res.user?.companyId || res.user?.id || res.id || null;
          let email = res.data.email || "";
          let companyName = res.data.nameEnglish || "";
          this.currentStep = 2;

          if (this.companyId) {
            this.signupStateService.setCompanyId(this.companyId);
          }
          if(email) {
            this.signupStateService.setCompanyEmail(email);
          }
          if(companyName) {
            this.signupStateService.setCompanyName(companyName);
          }
          console.log('Extracted companyId:', this.companyId);
        },
        error: err => {
          this.isLoading = false;
          let errorMessage = 'Signup failed. Please try again.';
          
          if (err.error && err.error.message) {
            errorMessage = err.error.message;
          } else if (err.status === 409) {
            errorMessage = 'An account with this email already exists.';
          }

          this.showToastMessage(errorMessage, 'error');
          console.error('Signup failed:', err);
        }
         
      });
      
    } else {
      this.signupForm.markAllAsTouched();
      this.showToastMessage('Please fill all required fields correctly', 'error');
    }
  }

  goBackToStep1(): void {
    this.currentStep = 1;
       this.router.navigate(['/otp']);
  }
}