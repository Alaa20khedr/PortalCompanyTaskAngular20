import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SignupComponent } from './features/signup/signup/signup.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet ,SignupComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
 
})
export class App {
  protected readonly title = signal('company-portal');
}
