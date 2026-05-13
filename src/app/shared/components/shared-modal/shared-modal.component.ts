import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'alm-shared-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './shared-modal.component.html',
  styleUrl: './shared-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedModalComponent implements OnChanges, OnDestroy {
  @Input() open = false;
  @Input() title = '';
  @Input() description = '';

  @Output() readonly closed = new EventEmitter<void>();

  private readonly hasDocument = typeof document !== 'undefined';

  ngOnChanges(changes: SimpleChanges): void {
    if ('open' in changes) {
      this.updateBodyScroll();
    }
  }

  ngOnDestroy(): void {
    if (this.hasDocument) {
      document.body.style.overflow = '';
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) {
      this.close();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  close(): void {
    this.closed.emit();
  }

  private updateBodyScroll(): void {
    if (!this.hasDocument) {
      return;
    }

    document.body.style.overflow = this.open ? 'hidden' : '';
  }
}
