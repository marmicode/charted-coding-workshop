import { Component, computed, input, output } from '@angular/core';
import type { Recipe } from '@whiskmate/shared-recipe/model';
import { WEEKDAYS, type Weekday } from '@whiskmate/shared/model';
import { Card } from '@whiskmate/shared/ui';

@Component({
  selector: 'wm-meal-plan-day',
  imports: [Card],
  host: {
    '[class.today]': 'isToday()',
  },
  template: `
    <p>
      {{ label() }}
      @if (isToday()) {
        <span class="today-badge">Today</span>
      }
    </p>
    @if (recipe(); as planned) {
      <wm-card [pictureUri]="planned.pictureUri" [pictureAlt]="planned.name">
        {{ planned.name }}
      </wm-card>
      <button type="button" (click)="remove.emit()">Remove</button>
    } @else {
      <p>No recipe is planned</p>
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 12px;
      border-radius: 10px;
    }

    :host(.today) {
      border: 2px solid #380030;
      background-color: #faf5fa;
    }

    .today-badge {
      margin-left: 8px;
      padding: 2px 8px;
      border-radius: 999px;
      background-color: #380030;
      color: white;
      font-size: 0.75rem;
      font-weight: bold;
    }
  `,
})
export class MealPlanDay {
  weekday = input.required<Weekday>();
  recipe = input.required<Recipe | null>();
  remove = output<void>();

  isToday = computed(() => {
    // eslint-disable-next-line no-restricted-globals -- legacy
    return WEEKDAYS[new Date().getDay()] === this.weekday();
  });

  label = computed(() => {
    const weekday = this.weekday();
    return weekday.charAt(0).toUpperCase() + weekday.slice(1);
  });
}
