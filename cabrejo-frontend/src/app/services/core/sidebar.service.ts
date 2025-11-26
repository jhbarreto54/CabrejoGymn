import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  private sidebarCollapsedSubject = new BehaviorSubject<boolean>(false);
  public sidebarCollapsed$: Observable<boolean> = this.sidebarCollapsedSubject.asObservable();

  constructor() {}

  toggleSidebar(): void {
    this.sidebarCollapsedSubject.next(!this.sidebarCollapsedSubject.value);
  }

  getSidebarState(): boolean {
    return this.sidebarCollapsedSubject.value;
  }

  setSidebarState(collapsed: boolean): void {
    this.sidebarCollapsedSubject.next(collapsed);
  }
}
