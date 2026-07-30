import { createBrowserRouter } from 'react-router-dom';
import { lazy } from 'react';
import { RootLayout } from './layouts/RootLayout';
import { GameLayout } from './layouts/GameLayout';

const HomePage = lazy(() => import('@/features/home/HomePage'));
const CategoriesPage = lazy(() => import('@/features/home/CategoriesPage'));
const CategoryPage = lazy(() => import('@/features/category/CategoryPage'));
const GamePage = lazy(() => import('@/features/game-engine/GamePage'));
const ProgressPage = lazy(() => import('@/features/progress/ProgressPage'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'categories/:categoryId', element: <CategoryPage /> },
      { path: 'progress', element: <ProgressPage /> },
    ],
  },
  {
    path: '/play/:gameId',
    element: <GameLayout />,
    children: [
      { index: true, element: <GamePage /> },
    ],
  },
]);
