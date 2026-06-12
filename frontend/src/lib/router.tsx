import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import React from 'react';
import LandingPage from '../components/LandingPage';
import Login from '../components/Login';
import Register from '../components/Register';
import ConfirmEmail from '../components/ConfirmEmail';
import Dashboard from '../components/Dashboard';
import JoinEvent from '../components/JoinEvent';
import AuthSuccess from '../components/AuthSuccess';

const Root = () => (
  <>
    <Outlet />
  </>
);

export const rootRoute = createRootRoute({
  component: Root,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: Login,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: Register,
});

const confirmRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/confirm/$token',
  component: ConfirmEmail,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: Dashboard,
});

const joinRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/join/$code',
  component: JoinEvent,
});

const authSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth-success',
  component: AuthSuccess,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  confirmRoute,
  dashboardRoute,
  joinRoute,
  authSuccessRoute,
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
