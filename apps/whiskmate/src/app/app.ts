import { Component, computed, inject } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { adminRouterHelper } from '@whiskmate/admin/feature-admin';
import { CurrentUser } from '@whiskmate/authz/domain';
import { signinRouterHelper } from '@whiskmate/authz/feature-signin';
import { mealPlanRouterHelper } from '@whiskmate/meal-plan/feature-meal-plan';
import { recipeRouterHelper } from '@whiskmate/recipe/feature-search';
import { Navbar } from '@whiskmate/shared/ui';

@Component({
  imports: [Navbar, RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'wm-root',
  template: `<wm-navbar title="👨🏻‍🍳 Welcome to Whiskmate 🥘">
      <div class="actions" data-slot="actions">
        @for (link of links(); track link.label) {
          <a [routerLink]="link.route" routerLinkActive="active">{{
            link.label
          }}</a>
        }
        @if (currentUser.isSignedIn()) {
          <button type="button" class="link" (click)="signOut()">
            SIGN OUT
          </button>
        } @else {
          <a [routerLink]="signinRoute" routerLinkActive="active">SIGN IN</a>
        }
      </div>
    </wm-navbar>
    <router-outlet />`,
  styles: `
    a,
    .link {
      color: white;
      background: none;
      border: none;
      padding: 0;
      font: inherit;
      cursor: pointer;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }

      &.active {
        font-style: italic;
        font-weight: bold;
      }
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 2rem;
      margin: 0 1em;
    }
  `,
})
export class App {
  protected currentUser = inject(CurrentUser);
  private _router = inject(Router);

  signinRoute = signinRouterHelper.signin();

  links = computed(() => [
    {
      label: 'SEARCH',
      route: recipeRouterHelper.search(),
    },
    {
      label: 'MEAL PLAN',
      route: mealPlanRouterHelper.mealPlan(),
    },
    {
      label: 'ADMIN',
      route: adminRouterHelper.admin(),
    },
  ]);

  signOut() {
    this.currentUser.signOut();
    this._router.navigateByUrl('/');
  }
}
