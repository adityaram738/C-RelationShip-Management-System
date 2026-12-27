import { Component, OnInit, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class Topbar implements OnInit {
  private readonly document = inject(DOCUMENT);

  isDarkMode = false;

  ngOnInit(): void {
    this.isDarkMode = this.readSavedTheme();
    this.applyTheme(false);
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme(true);
  }

  private readSavedTheme(): boolean {
    try {
      return this.document.defaultView?.localStorage.getItem('crm-theme') === 'dark';
    } catch {
      // Keep the app usable when browser storage is unavailable.
      return false;
    }
  }

  private applyTheme(savePreference: boolean): void {
    const theme = this.isDarkMode ? 'dark' : 'light';
    this.document.documentElement.setAttribute('data-theme', theme);

    if (savePreference) {
      try {
        this.document.defaultView?.localStorage.setItem('crm-theme', theme);
      } catch {
        // The theme still changes for this session when storage is unavailable.
      }
    }
  }
}
