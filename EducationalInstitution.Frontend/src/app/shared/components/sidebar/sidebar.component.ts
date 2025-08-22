import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { User, UserRole } from '../../../core/models/user.model';
import { filter } from 'rxjs/operators';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
  active: boolean;
  visible: boolean;
  children?: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() closeSidebar = new EventEmitter<void>();

  currentUser: User | null = null;
  menuItems: MenuItem[] = [];

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.initializeMenuItems();
    this.updateActiveMenuItem();

    if (window.innerWidth > 768) {
      this.isOpen = true;
    }

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateActiveMenuItem();
      });
  }

  private initializeMenuItems(): void {
    this.menuItems = [
      {
        label: 'Dashboard',
        route: '/dashboard',
        icon: 'bi-speedometer2',
        active: false,
        visible: true
      },
      {
        label: 'Estudiantes',
        route: '/students',
        icon: 'bi-people',
        active: false,
        visible: this.authService.canManageStudents() || this.currentUser?.role === UserRole.Professor
      },
      {
        label: 'Profesores',
        route: '/professors',
        icon: 'bi-person-badge',
        active: false,
        visible: this.authService.canManageProfessors()
      },
      {
        label: 'Cursos',
        route: '/courses',
        icon: 'bi-book',
        active: false,
        visible: this.authService.canManageCourses() || this.currentUser?.role === UserRole.Professor
      },
      {
        label: 'Calificaciones',
        route: '/qualifications',
        icon: 'bi-clipboard-data',
        active: false,
        visible: this.authService.canManageQualifications()
      }
    ];

    this.menuItems = this.menuItems.filter(item => item.visible);
  }

  private updateActiveMenuItem(): void {
    const currentRoute = this.router.url.split('?')[0];

    this.menuItems.forEach(item => {
      item.active = currentRoute.startsWith(item.route);
    });
  }

  onMenuItemClick(item: MenuItem): void {
    this.router.navigate([item.route]);

    if (window.innerWidth <= 768) {
      this.closeSidebar.emit();
    }
  }

  onCloseSidebar(): void {
    this.closeSidebar.emit();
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
}
