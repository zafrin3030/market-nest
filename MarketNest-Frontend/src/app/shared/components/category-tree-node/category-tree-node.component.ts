import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import type { CategoryTreeNode } from '../../../core/models/domain';
import { pickCategoryIcon } from '../../utils/category-visuals';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-category-tree-node',
  standalone: true,
  imports: [CategoryTreeNodeComponent, IconComponent],
  template: `
    @let isActive = activeId != null && activeId === node.id;
    @let isRootActive = isActive && depth === 0;
    @let isChildActive = isActive && depth > 0;
    @let icon = getIcon();

    <li role="treeitem" [attr.aria-expanded]="node.children.length > 0 ? expanded() : null" class="list-none">
      <div
        [class]="
          'flex items-center gap-1.5 rounded-xl transition-colors pr-1.5 ' +
          (isRootActive
            ? 'bg-abyssal text-palladian shadow-[0_6px_16px_-8px_rgba(27,38,50,0.45)]'
            : isChildActive
              ? 'bg-[#FFEBD6] text-abyssal font-semibold'
              : 'hover:bg-[#F4EFE6]')
        "
        [style.padding-left.px]="depth * 14"
      >
        @if (node.children.length > 0) {
          <button
            type="button"
            (click)="toggleExpanded()"
            [attr.aria-expanded]="expanded()"
            [attr.aria-label]="(expanded() ? 'Collapse ' : 'Expand ') + node.name"
            [class]="
              'w-7 h-8 shrink-0 rounded-lg inline-flex items-center justify-center transition-colors ' +
              (isRootActive ? 'text-burning-flame hover:bg-white/10' : 'text-slate-muted hover:text-abyssal')
            "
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
          <span class="w-5 h-8 shrink-0 inline-flex items-center justify-center" aria-hidden="true"></span>
        }

        <button
          type="button"
          (click)="onSelect()"
          [class]="
            'group flex-1 min-w-0 flex items-center justify-between gap-2 py-2 pr-1 text-left rounded-lg transition-colors ' +
            (isRootActive
              ? 'font-display font-semibold text-[13.5px] text-palladian'
              : isChildActive
                ? 'font-semibold text-[13px] text-abyssal'
                : depth === 0
                  ? 'font-display font-semibold text-[13.5px] text-abyssal hover:text-truffle-trouble'
                  : 'font-normal text-[13px] text-slate-muted hover:text-abyssal')
          "
        >
          <span class="flex items-center gap-2.5 min-w-0">
            <app-icon
              [name]="icon"
              [iconClass]="
                'w-4 h-4 shrink-0 transition-colors ' +
                (isRootActive
                  ? 'text-burning-flame'
                  : isChildActive
                    ? 'text-[#D9822B]'
                    : 'text-slate-muted/80 group-hover:text-abyssal')
              "
              [strokeWidth]="1.75"
            />
            <span class="truncate">{{ node.name }}</span>
          </span>
          <app-icon
            name="chevron-right"
            [iconClass]="
              'w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ' +
              (isRootActive
                ? 'text-burning-flame'
                : isChildActive
                  ? 'text-[#D9822B]'
                  : 'text-oatmeal group-hover:text-abyssal')
            "
          />
        </button>
      </div>

      @if (node.children.length > 0 && expanded()) {
        <ul class="mt-1 space-y-0.5 border-l border-[#E5DDD0] ml-4 pl-1.5" role="group">
          @for (child of node.children; track child.id) {
            <app-category-tree-node
              [node]="child"
              [depth]="depth + 1"
              [activeId]="activeId"
              [compact]="compact"
              [expandPathIds]="expandPathIds"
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
  @Input() expandPathIds: number[] = [];
  @Output() readonly select = new EventEmitter<CategoryTreeNode>();

  readonly expanded = signal<boolean>(false);

  ngOnInit(): void {
    const inPath = this.expandPathIds.includes(this.node.id);
    this.expanded.set(inPath || this.activeId === this.node.id || (this.expandPathIds.length === 0 && this.depth < 1));
  }

  getIcon() {
    return pickCategoryIcon(`${this.node.name} ${this.node.slug}`);
  }

  toggleExpanded(): void {
    this.expanded.update((open) => !open);
  }

  onSelect(): void {
    this.select.emit(this.node);
  }
}
