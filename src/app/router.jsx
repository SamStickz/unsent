import { createBrowserRouter, Navigate } from "react-router-dom";

import AuthLayout from "../layout/AuthLayout";
import AppLayout from "../layout/AppLayout";
import AliasSetup from "../auth/AliasSetup";
import RequireAuth from "../auth/RequireAuth";

import Home from "../pages/Home";
import Login from "../auth/Login";
import Signup from "../auth/Signup";
import ForgotPassword from "../auth/ForgotPassword";
import ResetPassword from "../auth/ResetPassword";
import AppHome from "../pages/AppHome";
import PostCollection from "../pages/PostCollection";
import SafetySettings from "../pages/SafetySettings";
import Spaces from "../pages/Spaces";
import Profile from "../pages/Profile";
import Dashboard from "../pages/Dashboard";
import PostDetail from "../pages/PostDetail";
import TheVoid from "../pages/TheVoid";
import EntryList from "../entries/EntryList";

const router = createBrowserRouter([
  { path: "/preview/*", element: <Navigate to="/app/home" replace /> },
  {
    path: "/",
    element: <Home />,
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
      { path: "/choose-alias", element: <RequireAuth requireAlias={false}><AliasSetup /></RequireAuth> },
      { path: "/forgot", element: <ForgotPassword /> },
      { path: "/reset-password", element: <ResetPassword /> },
    ],
  },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { path: "/app/home", element: <AppHome /> },
      { path: "/app/spaces", element: <Spaces /> },
      { path: "/app/profile", element: <Profile /> },
      { path: "/app/safety", element: <SafetySettings /> },
      { path: "/app/change-alias", element: <Navigate to="/app/profile" replace /> },
      { path: "/app/saved", element: <PostCollection key="saved" /> },
      { path: "/app/posts", element: <PostCollection key="own" own /> },
      { path: "/app", element: <Dashboard /> },
      { path: "/app/entries", element: <EntryList /> },
      { path: "/app/void", element: <TheVoid /> },
      { path: "/app/void/post/:postId", element: <PostDetail /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

export default router;
