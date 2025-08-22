import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, Event as RouterEvent } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  title = 'educational-institution-frontend';
  isAuthenticated = false;
  sidebarOpen = false;
  showLayout = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Escuchar cambios en el estado de autenticación
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
    });

    // Escuchar cambios de ruta para determinar si mostrar el layout
    this.router.events
      .pipe(
        filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd)
      )
      .subscribe((event: NavigationEnd) => {
        // Determinar si mostrar el layout basado en la URL
        this.showLayout = !event.url.includes('/auth/');

        // Cerrar el sidebar en dispositivos móviles después de la navegación
        if (typeof window !== 'undefined' && window.innerWidth <= 768) {
          this.sidebarOpen = false;
        }
      });

    // Establecer el estado inicial del layout
    this.showLayout = !this.router.url.includes('/auth/');
  }

  // Alternar el estado del sidebar
  onSidebarToggle(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  // Cerrar el sidebar
  onSidebarClose(): void {
    this.sidebarOpen = false;
  }
}
