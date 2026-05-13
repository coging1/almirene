import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'alm-back-to-top',
  standalone: true,
  templateUrl: './back-to-top.component.html',
  styleUrl: './back-to-top.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackToTopComponent implements AfterViewInit {
  private readonly document = inject(DOCUMENT);
  readonly isVisible = signal(false);
  private readonly visibilityThreshold = 360;

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateVisibility();
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => this.updateVisibility());
  }

  scrollToTop(): void {
    this.document.defaultView?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  private updateVisibility(): void {
    const currentScrollTop =
      this.document.defaultView?.scrollY ??
      this.document.documentElement.scrollTop ??
      this.document.body.scrollTop ??
      0;

    this.isVisible.set(currentScrollTop >= this.visibilityThreshold);
  }
}
