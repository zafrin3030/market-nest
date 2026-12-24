import { Component, Input } from '@angular/core';
import type { ArtworkId } from '../../../core/models/domain';

@Component({
  selector: 'app-product-artwork',
  standalone: true,
  template: `
    @switch (artwork) {
      @case ('avocado') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="62" cy="100" rx="34" ry="8" fill="#E8ECE7" />
          <g transform="rotate(-18 46 60)">
            <ellipse cx="46" cy="60" rx="22" ry="30" fill="#1F4229" />
            <ellipse cx="42" cy="54" rx="8" ry="15" fill="#2E633C" opacity="0.55" />
          </g>
          <g transform="rotate(14 72 62)">
            <ellipse cx="72" cy="62" rx="24" ry="32" fill="#284F2D" />
            <ellipse cx="72" cy="62" rx="19.5" ry="27" fill="#CBE46A" />
            <ellipse cx="72" cy="64" rx="15" ry="21" fill="#EBF49F" />
            <circle cx="72" cy="70" r="10.5" fill="#6F3E21" />
            <circle cx="69" cy="66.5" r="3" fill="#9E623D" opacity="0.7" />
          </g>
        </svg>
      }
      @case ('chicken') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="38" ry="9" fill="#EAE6E3" />
          <path d="M22 66 C20 42, 46 32, 72 40 C94 47, 102 68, 86 80 C70 92, 26 88, 22 66Z" fill="#F2B8B5" />
          <path d="M30 64 C30 46, 52 38, 72 45 C86 50, 90 64, 78 72 C64 81, 32 79, 30 64Z" fill="#F7CCC9" />
          <path d="M38 56 Q56 48 76 58" stroke="#FCE5E3" stroke-width="3" stroke-linecap="round" fill="none" />
          <path d="M44 69 Q62 63 80 71" stroke="#E59893" stroke-width="2" stroke-linecap="round" fill="none" />
          <circle cx="30" cy="76" r="6" fill="#5D9E4A" opacity="0.9" />
          <path d="M27 76 Q22 69 30 67" stroke="#3F7830" stroke-width="2" fill="none" />
        </svg>
      }
      @case ('carrots') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="100" rx="34" ry="7" fill="#E8ECE7" />
          <path d="M84 36 C92 22, 102 22, 100 32 C108 32, 106 42, 94 42" fill="#2E7D32" />
          <path d="M74 30 C76 16, 88 16, 88 28" fill="#43A047" />
          <path d="M28 84 L76 34 C82 32, 90 40, 86 48 L36 90 C31 93, 25 88, 28 84Z" fill="#EF6C00" />
          <path d="M36 74 L68 42 C72 41, 78 47, 74 52 L44 82" fill="#FB8C00" opacity="0.7" />
          <path d="M42 68 L48 74 M54 56 L60 62 M66 44 L72 50" stroke="#C65102" stroke-width="2" stroke-linecap="round" />
          <path d="M20 74 L64 42 C70 40, 76 46, 72 52 L28 80 C24 82, 18 78, 20 74Z" fill="#F57C00" />
          <path d="M36 62 L40 67 M49 53 L53 58" stroke="#C65102" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      }
      @case ('butter') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="40" ry="8" fill="#EBEAE2" />
          <polygon points="22,60 66,40 98,54 54,76" fill="#FFF3B0" />
          <polygon points="22,60 54,76 54,90 22,74" fill="#F6D568" />
          <polygon points="54,76 98,54 98,68 54,90" fill="#E6BE44" />
          <polygon points="36,36 74,26 88,36 50,48" fill="#FFF7C8" />
          <polygon points="36,36 50,48 50,60 36,48" fill="#F7DC79" />
          <polygon points="50,48 88,36 88,48 50,60" fill="#E5BA3C" />
        </svg>
      }
      @case ('rice') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="34" ry="8" fill="#E8E7E1" />
          <path d="M26 58 Q60 22 94 58 Z" fill="#F7F5EE" />
          <path d="M36 52 Q60 30 84 52" fill="#FFFFFF" opacity="0.9" />
          <path d="M22 58 Q22 96 60 96 Q98 96 98 58 Z" fill="#7D5A44" />
          <ellipse cx="60" cy="58" rx="38" ry="10" fill="#5B3F2E" />
          <ellipse cx="60" cy="55" rx="32" ry="7" fill="#FAF8F2" />
          <g fill="#E2DDD0">
            <ellipse cx="48" cy="52" rx="3" ry="1.2" transform="rotate(-20 48 52)" />
            <ellipse cx="62" cy="46" rx="3" ry="1.2" transform="rotate(15 62 46)" />
            <ellipse cx="72" cy="53" rx="3" ry="1.2" transform="rotate(-12 72 53)" />
            <ellipse cx="56" cy="57" rx="3" ry="1.2" transform="rotate(8 56 57)" />
          </g>
        </svg>
      }
      @case ('apples') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="36" ry="8" fill="#E8E5E3" />
          <circle cx="48" cy="64" r="24" fill="#B91C1C" />
          <circle cx="72" cy="66" r="24" fill="#DC2626" />
          <path d="M62 46 Q56 32 66 28" stroke="#5C3D28" stroke-width="3.5" stroke-linecap="round" fill="none" />
          <path d="M66 36 C78 24, 92 30, 82 40 C74 44, 66 40, 66 36Z" fill="#43A047" />
          <ellipse cx="62" cy="56" rx="6" ry="10" fill="#FCA5A5" opacity="0.45" transform="rotate(-18 62 56)" />
          <ellipse cx="38" cy="56" rx="5" ry="9" fill="#FCA5A5" opacity="0.32" transform="rotate(-18 38 56)" />
        </svg>
      }
      @case ('salmon') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="94" rx="40" ry="8" fill="#E9E5E3" />
          <polygon points="18,62 64,34 102,52 56,82" fill="#F9734B" />
          <polygon points="18,62 56,82 56,92 18,72" fill="#E35A34" />
          <polygon points="56,82 102,52 102,62 56,92" fill="#D44C28" />
          <g stroke="#FFE5DC" stroke-width="2.5" stroke-linecap="round" opacity="0.85">
            <line x1="36" y1="53" x2="68" y2="71" />
            <line x1="48" y1="45" x2="80" y2="63" />
            <line x1="60" y1="38" x2="91" y2="56" />
          </g>
        </svg>
      }
      @case ('broccoli') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="99" rx="30" ry="7" fill="#E4EBE4" />
          <path d="M50 64 L46 94 Q60 99 74 94 L70 64 Z" fill="#6BB05A" />
          <path d="M54 66 L52 92 Q60 95 64 93 L64 66 Z" fill="#81C76F" />
          <circle cx="42" cy="52" r="19" fill="#1F6F36" />
          <circle cx="78" cy="52" r="19" fill="#237A3D" />
          <circle cx="60" cy="40" r="22" fill="#2E8B47" />
          <circle cx="52" cy="34" r="8" fill="#43A85A" opacity="0.55" />
          <circle cx="72" cy="45" r="7" fill="#43A85A" opacity="0.45" />
        </svg>
      }
      @case ('onions') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="36" ry="8" fill="#EBE5EA" />
          <path d="M46 28 Q50 42 70 58 Q74 86 48 92 Q22 86 26 58 Q42 42 46 28Z" fill="#7E2252" />
          <path d="M46 32 Q56 48 64 62 Q66 84 48 88 Q36 74 46 32Z" fill="#9D2E68" opacity="0.7" />
          <path d="M78 44 Q82 54 96 66 Q98 90 78 94 Q58 90 60 66 Q74 54 78 44Z" fill="#9E3065" />
          <path d="M78 48 Q84 62 88 72 Q90 88 78 90 Q70 76 78 48Z" fill="#C44D85" opacity="0.55" />
        </svg>
      }
      @case ('potatoes') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="97" rx="38" ry="8" fill="#EAE6DF" />
          <ellipse cx="48" cy="64" rx="26" ry="19" fill="#C9A26B" transform="rotate(-14 48 64)" />
          <ellipse cx="76" cy="70" rx="24" ry="18" fill="#D8B581" transform="rotate(12 76 70)" />
          <ellipse cx="62" cy="48" rx="20" ry="15" fill="#DFBE8B" transform="rotate(6 62 48)" />
          <g fill="#8C6A3E" opacity="0.55">
            <circle cx="42" cy="62" r="2" />
            <circle cx="54" cy="72" r="1.8" />
            <circle cx="80" cy="66" r="2" />
            <circle cx="64" cy="44" r="1.6" />
          </g>
        </svg>
      }
      @case ('ginger') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="36" ry="8" fill="#ECE6DA" />
          <path d="M24 72 C22 58, 38 56, 48 60 C52 44, 62 36, 72 44 C76 34, 88 38, 86 52 C98 54, 102 68, 90 76 C78 86, 30 88, 24 72Z" fill="#CFA468" />
          <path d="M32 68 C36 60, 48 60, 56 64 C60 50, 68 44, 74 52" stroke="#E8C994" stroke-width="5" stroke-linecap="round" fill="none" />
          <circle cx="28" cy="72" r="6" fill="#F2E2B3" />
        </svg>
      }
      @case ('beef') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="97" rx="36" ry="8" fill="#EBE3E3" />
          <path d="M26 68 C22 48, 46 34, 74 42 C96 48, 102 72, 82 84 C62 94, 30 88, 26 68Z" fill="#991B1B" />
          <path d="M34 64 C32 50, 52 40, 72 46 C86 50, 88 68, 74 76 C58 84, 36 80, 34 64Z" fill="#C81E1E" />
          <path d="M40 58 Q60 48 78 60 M48 72 Q62 66 76 72" stroke="#FEE2E2" stroke-width="2.8" stroke-linecap="round" fill="none" opacity="0.85" />
        </svg>
      }
      @case ('bananas') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="36" ry="8" fill="#ECEAE0" />
          <path d="M46 28 C28 52, 34 84, 80 88 C58 76, 54 50, 58 30 Z" fill="#EAB308" />
          <path d="M58 26 C40 50, 44 82, 90 86 C68 74, 62 48, 68 28 Z" fill="#FACC15" />
          <path d="M70 28 C54 52, 58 78, 96 80 C76 68, 72 48, 78 30 Z" fill="#FDE047" />
          <path d="M56 26 L68 22 L72 30 L56 32 Z" fill="#78350F" />
        </svg>
      }
      @case ('oranges') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="36" ry="8" fill="#EBE7E0" />
          <circle cx="48" cy="66" r="24" fill="#EA580C" />
          <circle cx="74" cy="62" r="24" fill="#F97316" />
          <ellipse cx="64" cy="52" rx="6" ry="10" fill="#FED7AA" opacity="0.45" transform="rotate(-18 64 52)" />
          <path d="M74 38 C86 24, 98 30, 88 40 C82 44, 74 42, 74 38Z" fill="#2E7D32" />
        </svg>
      }
      @case ('cucumbers') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#E3EAE2" />
          <rect x="20" y="54" width="76" height="22" rx="11" fill="#1E6B35" transform="rotate(-22 58 65)" />
          <rect x="26" y="56" width="60" height="8" rx="4" fill="#43A047" opacity="0.55" transform="rotate(-22 58 65)" />
          <circle cx="80" cy="78" r="14" fill="#1F6F36" />
          <circle cx="80" cy="78" r="10.5" fill="#C8E6C9" />
          <g fill="#66BB6A">
            <circle cx="80" cy="73" r="1.5" />
            <circle cx="85" cy="78" r="1.5" />
            <circle cx="80" cy="83" r="1.5" />
            <circle cx="75" cy="78" r="1.5" />
          </g>
        </svg>
      }
      @case ('bread') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#ECE6DC" />
          <path d="M20 74 C20 42, 42 32, 60 32 C78 32, 100 42, 100 74 Q100 86 86 86 L34 86 Q20 86 20 74Z" fill="#B46927" />
          <path d="M26 70 C28 46, 44 38, 60 38 C76 38, 92 46, 94 70" fill="#D28A3F" />
          <path d="M40 50 Q52 44 62 56 M58 46 Q70 42 78 54 M34 62 Q46 58 54 68" stroke="#F6DEC0" stroke-width="3" stroke-linecap="round" fill="none" />
        </svg>
      }
      @case ('cleaning') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="96" rx="32" ry="7" fill="#C9C1B1" />
          <rect x="44" y="48" width="32" height="44" rx="8" fill="#1B2632" />
          <path d="M52 48 L52 34 L68 34 L68 48" fill="#2C3B4D" />
          <path d="M46 34 L76 34 L82 26 L56 26 Z" fill="#FFB162" />
          <rect x="50" y="60" width="20" height="20" rx="4" fill="#EEE9DF" opacity="0.92" />
          <circle cx="88" cy="40" r="6" fill="#FFB162" opacity="0.65" />
          <circle cx="32" cy="50" r="5" fill="#A35139" opacity="0.45" />
          <circle cx="94" cy="56" r="3.5" fill="#1B2632" opacity="0.35" />
        </svg>
      }
      @case ('mealplan') {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <ellipse cx="60" cy="98" rx="30" ry="7" fill="#C9C1B1" />
          <rect x="30" y="24" width="60" height="72" rx="8" fill="#1B2632" />
          <rect x="38" y="34" width="44" height="26" rx="4" fill="#FFB162" />
          <rect x="38" y="68" width="34" height="4" rx="2" fill="#EEE9DF" opacity="0.9" />
          <rect x="38" y="77" width="42" height="4" rx="2" fill="#EEE9DF" opacity="0.55" />
          <rect x="38" y="86" width="26" height="4" rx="2" fill="#EEE9DF" opacity="0.4" />
        </svg>
      }
      @default {
        <svg viewBox="0 0 120 120" [class]="svgClass" aria-hidden="true">
          <circle cx="60" cy="60" r="30" fill="#FFB162" />
        </svg>
      }
    }
  `,
})
export class ProductArtworkComponent {
  @Input({ required: true }) artwork!: ArtworkId;
  @Input() svgClass = 'w-28 h-28';
}
