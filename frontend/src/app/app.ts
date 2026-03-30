import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.shell.html',
  styleUrl: './app.shell.css'
})
export class App {
  protected readonly themeService = inject(ThemeService);
  protected readonly isDarkTheme = computed(() => this.themeService.theme() === 'dark');

  protected toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
