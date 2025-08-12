import { CompanyService } from './../../../core/services/company.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators ,FormGroup,ReactiveFormsModule } from '@angular/forms';
import { passwordMatchValidator, passwordStrengthValidator } from '../../../shared/validators/custom-validators'
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SignupStateService } from '../../../core/services/signup-state.service';
import { AccountService } from '../../../core/services/account.service';
@Component({
  selector: 'app-set-password',
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './set-password.component.html',
  styleUrl: './set-password.component.css'
})
export class SetPasswordComponent implements OnInit {
  
  showPassword = false;
 passwordForm!: FormGroup;
 showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'error';
  
  constructor(
    private fb: FormBuilder , 
    private router:Router, 
    private accountService: AccountService,
    private signupStateService: SignupStateService
  ) {}
  ngOnInit(): void {
    this.passwordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6), passwordStrengthValidator()]],
      confirmPassword: ['', Validators.required],
      companyId: this.signupStateService.getCompanyId(),
    }, { validators: passwordMatchValidator() });


      this.passwordForm.get('newPassword')?.valueChanges.subscribe(() => {
      this.passwordForm.get('confirmPassword')?.updateValueAndValidity();
    });
  }

  get newPassword() { return this.passwordForm.get('newPassword'); }
  get confirmPassword() { return this.passwordForm.get('confirmPassword'); }

  onSubmit(): void {
   if (this.passwordForm.valid) {
      this.accountService.createByRoute(this.passwordForm.value, "SetPassword").subscribe({
        next: (res) => {
          console.log('OTP generated successfully:', res);
          this.showCustomToast('Password changed successfully!', 'success');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          
          
          if (err.error && err.error.errors) {
            console.log('Server validation errors:', JSON.stringify(err.error.errors, null, 2));
          }
        }
      });
    } else {
      this.showFormErrors();
    }
  }

    private showFormErrors(): void {
    if (this.newPassword?.errors) {
      if (this.newPassword.errors['required']) {
        this.showCustomToast('Password is required', 'error');
      } else if (this.newPassword.errors['minlength']) {
        this.showCustomToast('Password must be at least 6 characters', 'error');
      } else if (this.newPassword.errors['passwordStrength']) {
        this.showCustomToast('Password is too weak', 'error');
      }
    }

    if (this.confirmPassword?.errors?.['required']) {
      this.showCustomToast('Confirm Password is required', 'error');
    }

    if (this.passwordForm.errors?.['passwordMismatch']) {
      this.showCustomToast('Passwords do not match', 'error');
    }

     if (this.passwordForm.errors?.['passwordMismatch']) {
    this.showCustomToast('Passwords do not match', 'error');
  }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

    private showCustomToast(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

}
