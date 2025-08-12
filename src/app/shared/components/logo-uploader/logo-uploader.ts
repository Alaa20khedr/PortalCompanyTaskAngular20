import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-logo-uploader',
  imports: [],
  templateUrl: './logo-uploader.html',
  styleUrl: './logo-uploader.css'
})
export class LogoUploader {
 @Input() preview: string | ArrayBuffer | null = null;
  @Output() fileSelected = new EventEmitter<Event>();

  onFileChange(event: Event): void {
    this.fileSelected.emit(event);
  }
}
