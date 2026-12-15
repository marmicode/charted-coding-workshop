import { Route } from '@angular/router';
import {
  Admin,
  adminGuard,
  adminRouterHelper,
} from '@whiskmate/admin/feature-admin';
import { SignIn, signInRouterHelper } from '@whiskmate/authz/feature-sign-in';
import {
  MealPlan,
  mealPlanRouterHelper,
} from '@whiskmate/meal-plan/feature-meal-plan';
import {
  RecipeSearch,
  recipeRouterHelper,
} from '@whiskmate/recipe/feature-search';

export const appRoutes: Route[] = [
  {
    path: recipeRouterHelper.SEARCH_PATH,
    component: RecipeSearch,
  },
  {
    path: mealPlanRouterHelper.PATH,
    component: MealPlan,
  },
  {
    path: adminRouterHelper.PATH,
    component: Admin,
    canActivate: [adminGuard],
  },
  {
    path: signInRouterHelper.PATH,
    component: SignIn,
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: recipeRouterHelper.SEARCH_PATH,
  },
];
