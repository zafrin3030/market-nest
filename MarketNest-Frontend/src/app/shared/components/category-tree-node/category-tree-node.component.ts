import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import type { CategoryTreeNode } from '../../../core/models/domain';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-category-tree-node',
  standalone: true,
  imports: [CategoryTreeNodeComponent, IconComponent],
  template: `
    @let isActive = activeId != null && activeId === node.id;
    <li role="treeitem" [attr.aria-expanded]="node.children.length > 0 ? expanded() : null" class="list-none">
      <div
        [class]="'flex items-center gap-1.5 rounded-xl transition-colors pr-1.5 ' + (isActive ? 'bg-abyssal text-burning-flame' : 'hover:bg-warm-surface/75')"
        [style.padding-left.px]="depth * (compact ? 12 : 18)"
      >
        @if (node.children.length > 0) {
          <button
            type="button"
            (click)="toggleExpanded()"
            [attr.aria-expanded]="expanded()"
            [attr.aria-label]="(expanded() ? 'Collapse ' : 'Expand ') + node.name"
            [class]="'w-7 h-7 shrink-0 rounded-lg inline-flex items-center justify-center transition-colors ' + (isActive ? 'text-burning-flame hover:bg-white/10' : 'text-blue-fantastic hover:bg-oatmeal/45')"
          >
            <app-icon
              name="chevron-down"
              [iconClass]="
                'w-3.5 h-3.5 transition-transform duration-200 ' +
                (expanded() ? 'rotate-0' : '-rotate-90')
              "
            />
          </button>
        } @else {
          <span class="w-6 h-7 shrink-0 inline-flex items-center justify-center" aria-hidden="true">
            <span [class]="'w-1.5 h-1.5 rounded-full ' + (isActive ? 'bg-burning-flame' : 'bg-oatmeal')"></span>
          </span>
        }

        <button
          type="button"
          (click)="onSelect()"
          [class]="
            'group flex-1 min-w-0 flex items-center justify-between gap-2 text-left rounded-lg transition-colors ' +
            (compact ? 'py-1.5 px-1 text-[13px] ' : 'py-2 px-1.5 ') +
            (isActive
              ? 'font-semibold text-burning-flame'
              : compact
                ? depth === 0
                  ? 'font-semibold text-abyssal hover:text-truffle-trouble'
                  : 'font-normal text-slate-muted hover:text-abyssal'
                : depth === 0
                  ? 'font-display font-bold text-lg text-abyssal hover:text-truffle-trouble'
                  : depth === 1
                    ? 'font-display font-semibold text-sm text-blue-fantastic hover:text-abyssal'
                    : 'font-medium text-sm text-slate-muted hover:text-abyssal')
          "
        >
          <span class="truncate">{{ node.name }}</span>
          @if (compact && node.children.length > 0) {
            <span [class]="'text-[11px] tabular-nums shrink-0 ' + (isActive ? 'text-burning-flame/80' : 'text-slate-muted/70')">
              {{ node.children.length }}
            </span>
          } @else if (!compact) {
            <app-icon
              name="arrow-up-right"
              [iconClass]="'w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ' + (isActive ? 'text-burning-flame' : 'text-truffle-trouble opacity-65 group-hover:opacity-100')"
            />
          }
        </button>
      </div>

      @if (node.children.length > 0 && expanded()) {
        <ul
          [class]="'mt-0.5 space-y-0.5 border-l border-oatmeal/50 ' + (compact ? 'ml-3 pl-1' : 'ml-3.5 pl-1')"
          role="group"
        >
          @for (child of node.children; track child.id) {
            <app-category-tree-node
              [node]="child"
              [depth]="depth + 1"
              [activeId]="activeId"
              [compact]="compact"
              (select)="select.emit($event)"
            />
          }
        </ul>
      }
    </li>
  `,
})
export class CategoryTreeNodeComponent implements OnInit {
  @Input({ required: true }) node!: CategoryTreeNode;
  @Input() depth = 0;
  @Input() activeId: number | null = null;
  @Input() compact = false;
  @Output() readonly select = new EventEmitter<CategoryTreeNode>();

  readonly expanded = signal<boolean>(true);

  ngOnInit(): void {
    this.expanded.set(this.compact ? this.depth < 1 : this.depth < 2);
  }

  toggleExpanded(): void {
    this.expanded.update((open) => !open);
  }

  onSelect(): void {
    this.select.emit(this.node);
  }
}
