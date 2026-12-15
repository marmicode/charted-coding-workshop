import { Route } from '@angular/router';
import {
  Admin,
  adminGuard,
  adminRouterHelper,
} from '@whiskmate/admin/feature-admin';
import { Signin, signinRouterHelper } from '@whiskmate/authz/feature-signin';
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
    path: signinRouterHelper.PATH,
    component: Signin,
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: recipeRouterHelper.SEARCH_PATH,
  },
];
