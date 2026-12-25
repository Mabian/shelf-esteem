import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Footer } from '../footer/footer';
import { ImportSteps } from '../import-steps/import-steps';

@Component({
  selector: 'app-import-page',
  imports: [Footer, ImportSteps],
  templateUrl: './import-page.html',
  styleUrl: './import-page.scss',
})
export class ImportPage {
  protected readonly illustrationBooks = [
    { height: 78, color: '#7b6ef6' },
    { height: 92, color: '#ffcc3d' },
    { height: 70, color: '#ff8fa3' },
    { height: 84, color: '#4b3fc4' },
    { height: 96, color: '#6ed3b3' },
    { height: 74, color: '#ffb070' },
    { height: 88, color: '#b3a8ff' },
    { height: 64, color: '#ff8fa3' },
    { height: 90, color: '#7b6ef6' },
  ];

  private readonly router = inject(Router);

  protected openShelf(): void {
    this.router.navigate(['/shelf']);
  }
}
