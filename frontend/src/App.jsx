import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import ErrorBoundary from "./components/ErrorBoundary";

// Lazy-loaded pages
const NotAuthorized = lazy(()=>import("./pages/NotAuthorized") )
const Home = lazy(() => import("./pages/Home"));
const FlightSearchResult = lazy(() => import("./pages/FlightSearchResult"));
const Login = lazy(() => import("./pages/Login"));
const Booking = lazy(() => import("./pages/Booking"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const UpdatePassword = lazy(() => import("./pages/UpdatePassword"));
const AddFlight = lazy(() => import("./pages/AddFlight"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AllFlightList = lazy(() => import("./pages/AllFlightList"));
const ViewFlightDetails = lazy(() => import("./pages/ViewFlightDetails"));
const EditFlightDetails = lazy(() => import("./pages/EditFlightDetails"));
const AllBookings = lazy(() => import("./pages/AllBookings"));
const GetBookingDetails = lazy(() => import("./pages/GetBookingDetails"));
const ViewAllAgents = lazy(() => import("./pages/ViewAllAgents"));
const BookingDetails = lazy(() => import("./pages/BookingDetails"));
const UserAllBookings = lazy(() => import("./pages/UserAllBookings"));
const AppLayout = lazy(() => import("./components/Layout/AppLayout"));
const ErrorPage = lazy(() => import("./pages/ErrorPage"));

// 404 Page
const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-screen text-center">
    <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
    <p className="text-gray-600">The page you’re looking for doesn’t exist.</p>
  </div>
);
const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
    <p className="text-gray-600">Loading...</p>
  </div>
);

const router = createBrowserRouter([
  // all user routes
  {
    path: '/',
    element: <AppLayout />,
    errorElement:<ErrorPage />,
    children:[
      {
        path:"/",
        element: <Home />
      },
      {
        path: 'flight-search-result',
        element: <FlightSearchResult />
      },
      {
        path: 'booking',
        element: <Booking />
      },
      {
        path: 'user-all-bookings',
        element:(
          <ProtectedRoute>
            <UserAllBookings />
          </ProtectedRoute>
        )
      },
      {
        path: 'user-booking-details/:id',
        element:(
          <ProtectedRoute>
            <GetBookingDetails />
          </ProtectedRoute>
        )
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        )
      }
    ]
  },
  // authentication route
  {
    path: 'login',
    element: <Login />
  },
  {
    path: 'forgot-password',
    element: <ForgotPassword />
  },
  {
    path: 'update-password/:token',
    element: <UpdatePassword />
  },
  {
    path: 'not-authorized',
    element: <NotAuthorized />
  },
  // admin route
  {
    path: 'admin-dashboard',
    element:(
      <AdminRoute>
        <AdminDashboard />
      </AdminRoute>
    )
  },
  {
    path: 'add-flight',
    element:(
      <AdminRoute>
        <AddFlight />
      </AdminRoute>
    )
  },
  {
    path: 'all-listed-flights',
    element:(
      <AdminRoute>
        <AllFlightList />
      </AdminRoute>
    )
  },
  {
    path: 'flight-details/:id',
    element:(
      <AdminRoute>
        <ViewFlightDetails/>
      </AdminRoute>
    )
  },
  {
    path:'edit-flight-details/:id',
    element:(
      <AdminRoute>
        <EditFlightDetails/>
      </AdminRoute>
    )
  },
  {
    path: 'all-bookings',
    element:(
      <AdminRoute>
        <AllBookings />
      </AdminRoute>
    )
  },
  {
    path: 'view-all-agents',
    element:(
      <AdminRoute>
        <ViewAllAgents />
      </AdminRoute>
    )
  },
  {
    path: 'booking-details/:id',
    element:(
      <AdminRoute>
        <BookingDetails />
      </AdminRoute>
    )
  },
  { path: "*", element: <NotFound /> }, // 404 fallback
]);

const App = () => {

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <RouterProvider router={router} />
      </Suspense>
      <ToastContainer 
        position="top-center" 
        autoClose={3000}
      
      />
    </ErrorBoundary>
  )
}

export default App
