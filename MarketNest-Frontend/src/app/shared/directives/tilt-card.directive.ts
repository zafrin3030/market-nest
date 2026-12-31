import { Directive, ElementRef, HostListener, Input, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appTiltCard]',
  standalone: true,
})
export class TiltCardDirective implements OnInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  private reducedMotion = false;
  private rafId = 0;

  @Input() tiltMax = 4.5;

  ngOnInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const native = this.el.nativeElement;
    native.classList.add('mn-tilt-card');
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (this.reducedMotion || event.pointerType === 'touch') return;
    const native = this.el.nativeElement;
    const rect = native.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    const rotateY = (clampedX - 0.5) * this.tiltMax * 2;
    const rotateX = (0.5 - clampedY) * this.tiltMax * 2;

    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    this.rafId = window.requestAnimationFrame(() => {
      native.classList.add('is-tilting');
      native.style.setProperty('--mx', `${(clampedX * 100).toFixed(1)}%`);
      native.style.setProperty('--my', `${(clampedY * 100).toFixed(1)}%`);
      native.style.transform = `perspective(920px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`;
    });
  }

  @HostListener('pointerleave')
  onPointerLeave(): void {
    if (this.reducedMotion) return;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    const native = this.el.nativeElement;
    native.classList.remove('is-tilting');
    native.style.transform = '';
    native.style.removeProperty('--mx');
    native.style.removeProperty('--my');
  }
}
