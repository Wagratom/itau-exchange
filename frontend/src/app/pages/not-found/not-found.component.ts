import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-not-found',
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  constructor(private router: Router) {
    console.error(
      '404 Error: User attempted to access non-existent route:',
      this.router.url,
    );
  }
}
