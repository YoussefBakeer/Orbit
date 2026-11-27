
import "./App.css";
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Layout from "./Layout/Layout";
import Signup from "./Pages/Sign/Signup";
import Login from "./Pages/Login/Login";
import Home from "./Pages/Home/Home";
import Profile from "./Pages/Profile/Profile";
import AuthProvider from "./Context/AuthContext";
import PostCard from "./Pages/PostCard/PostCard";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import MyPosts from "./Pages/MyPosts/MyPosts";
import SavedPosts from "./Pages/SavedPosts/SavedPosts";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/Login",
    element: <Login />,
  },
  {
    path: "/SignUp",
    element: <Signup />,
  },
 {
  path: "/Home",
  element: <Layout />,
  children: [
    {
      index: true,
      element: <Home />,
    },
    {
      path: "profile",
      element: <Profile />,
    },
    {
      path: "saved",
      element: <SavedPosts />,
    },
    {
      path: "my-posts",
      element: <MyPosts />,
    },
  ],
},
  {
    path: "/post/:id",
    element: <PostCard />,
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />

        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            duration: 3000,
            style: {
              background: "#FFFFFF",
              color: "#14213D",
              borderRadius: "12px",
              padding: "14px 18px",
            },
            success: {
              iconTheme: {
                primary: "#22C55E",
                secondary: "#FFFFFF",
              },
            },
            error: {
              iconTheme: {
                primary: "#EF4444",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
