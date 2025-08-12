import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SignupStateService } from '../../../core/services/signup-state.service';
import { OtpCodeService } from '../../../core/services/otpCode.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-otp',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './otp.component.html',
  styleUrl: './otp.component.css'
})
export class OtpComponent implements OnInit {
  otpForm!: FormGroup;
  showOtpTooltip = false;
  demoOtp = '123456';
  companyId: string | null = null;

  constructor(
    private fb: FormBuilder, 
    private signupStateService: SignupStateService,
    private otpCodeService: OtpCodeService,
    private router: Router
  ) {
    // Initialize form in constructor
    this.otpForm = this.fb.group({
      otpCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      companyId: [null]
    });
  }

  ngOnInit(): void {
    this.companyId = this.signupStateService.getCompanyId();
    if (this.companyId) {
      this.otpForm.patchValue({ companyId: this.companyId });
    }
  }

  get otpCode() { return this.otpForm.get('otpCode')!; }

  onSubmit(): void {
    if (this.otpForm.invalid) return;
    
    this.otpCodeService.createByRoute(this.otpForm.value, "ValidateOtp").subscribe({
      next: (res) => {
        console.log('OTP validated successfully:', res);
        // Navigate to set-password page after successful validation
        this.router.navigate(['/set-password']);
      },
      error: (err) => {
        console.error('OTP validation failed:', err);
        // Log the detailed error
        if (err.error && err.error.errors) {
          console.log('Validation errors:', err.error.errors);
        }
      }
    });
  }

  resendCode() {
    let item = {
      companyId: this.signupStateService.getCompanyId(),
      companyName: this.signupStateService.getCompanyName(),
      companyEmail: this.signupStateService.getCompanyEmail()
    };
    
    console.log('Sending OTP generation request:', item);
    
    this.otpCodeService.createByRoute(item, "GenerateOtp").subscribe({
      next: (res) => {
        console.log('OTP generated successfully:', res);
      },
      error: (err) => {
        console.error('OTP resend failed:', err);
        console.error('Status:', err.status);
        console.error('Error details:', err.error);
        
        if (err.error && err.error.errors) {
          console.log('Server validation errors:', JSON.stringify(err.error.errors, null, 2));
        }
      }
    });
  }

  toggleOtpTooltip(): void {
    this.showOtpTooltip = !this.showOtpTooltip;
  }
}
