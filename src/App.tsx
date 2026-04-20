import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { RequireProfile } from '@/components/common/RequireProfile'
import Home from '@/pages/Home'
import Workout from '@/pages/Workout'
import Food from '@/pages/Food'
import Profile from '@/pages/Profile'
import Onboarding from '@/pages/Onboarding'

const Progress = lazy(() => import('@/pages/Progress'))
const Assessment = lazy(() => import('@/pages/Assessment'))
const ExerciseDetail = lazy(() => import('@/pages/ExerciseDetail'))
const ExerciseLibrary = lazy(() => import('@/pages/ExerciseLibrary'))
const WorkoutLog = lazy(() => import('@/pages/WorkoutLog'))
const FoodAdd = lazy(() => import('@/pages/FoodAdd'))
const FoodScanner = lazy(() => import('@/pages/FoodScanner'))
const Recipes = lazy(() => import('@/pages/Recipes'))

function PageFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="size-8 rounded-full border-2 border-[var(--color-brand)] border-r-transparent animate-spin" />
    </div>
  )
}

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>
}

export default function App() {
  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        path="/assessment"
        element={
          <RequireProfile>
            <Lazy>
              <Assessment />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/exercise/:templateId"
        element={
          <RequireProfile>
            <Lazy>
              <ExerciseDetail />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/exercise-library"
        element={
          <RequireProfile>
            <Lazy>
              <ExerciseLibrary />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/workout/log"
        element={
          <RequireProfile>
            <Lazy>
              <WorkoutLog />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/food/add"
        element={
          <RequireProfile>
            <Lazy>
              <FoodAdd />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/food/scan"
        element={
          <RequireProfile>
            <Lazy>
              <FoodScanner />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/recipes"
        element={
          <RequireProfile>
            <Lazy>
              <Recipes />
            </Lazy>
          </RequireProfile>
        }
      />
      <Route
        path="/"
        element={
          <RequireProfile>
            <Layout />
          </RequireProfile>
        }
      >
        <Route index element={<Home />} />
        <Route path="workout" element={<Workout />} />
        <Route path="food" element={<Food />} />
        <Route
          path="progress"
          element={
            <Lazy>
              <Progress />
            </Lazy>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
