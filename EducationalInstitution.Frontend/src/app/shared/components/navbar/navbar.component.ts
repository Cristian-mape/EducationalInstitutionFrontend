import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { User, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  @Output() sidebarToggle = new EventEmitter<void>();

  currentUser: User | null = null;
  dropdownOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  toggleSidebar(): void {
    this.sidebarToggle.emit();
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown(): void {
    this.dropdownOpen = false;
  }

  getRoleDisplayName(): string {
    if (!this.currentUser) return '';

    switch (this.currentUser.role) {
      case UserRole.Admin: return 'Administrador';
      case UserRole.Coordinator: return 'Coordinador';
      case UserRole.Professor: return 'Profesor';
      case UserRole.Student: return 'Estudiante';
      default: return 'Usuario';
    }
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Error durante el cierre de sesión:', error);
        this.router.navigate(['/auth/login']);
      }
    });
  }

  navigateToProfile(): void {
    this.closeDropdown();
    console.log('Ir al perfil');
  }

  navigateToSettings(): void {
    this.closeDropdown();
    console.log('Acceda a la configuración.');
  }
}
