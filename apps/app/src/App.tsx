import {
  Refine,
  GitHubBanner,
  WelcomePage,
  Authenticated,
} from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import { BrowserRouter, Route, Routes, Outlet } from "react-router";
import routerProvider, {
  NavigateToResource,
  CatchAllNavigate,
  UnsavedChangesNotifier,
  DocumentTitleHandler,
} from "@refinedev/react-router";
import { GigList, GigCreate, GigEdit, GigShow } from "./pages/gigs";
import { MediaList, MediaCreate, MediaEdit, MediaShow } from "./pages/media";
import { BookingList, BookingEdit, BookingShow } from "./pages/bookings";
import { dataProvider } from "./providers/data";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { ForgotPassword } from "./pages/forgot-password";
import { ErrorComponent } from "./components/refine-ui/layout/error-component";
import { Layout } from "./components/refine-ui/layout/layout";
import { Header } from "./components/refine-ui/layout/header";
import { useNotificationProvider } from "./components/refine-ui/notification/use-notification-provider";
import { Toaster } from "./components/refine-ui/notification/toaster";
import { ThemeProvider } from "./components/refine-ui/theme/theme-provider";
import "./App.css";
import { authProvider } from "./providers/auth";

function App() {
  return (
    <BrowserRouter>
      <GitHubBanner />
      <RefineKbarProvider>
        <ThemeProvider>
          <DevtoolsProvider>
            <Refine
              dataProvider={dataProvider}
              notificationProvider={useNotificationProvider()}
              routerProvider={routerProvider}
              authProvider={authProvider}
              resources={[
                {
                  name: "gigs",
                  list: "/gigs",
                  create: "/gigs/create",
                  edit: "/gigs/edit/:id",
                  show: "/gigs/show/:id",
                  meta: { canDelete: true, label: "Gigs" },
                },
                {
                  name: "media",
                  list: "/media",
                  create: "/media/create",
                  edit: "/media/edit/:id",
                  show: "/media/show/:id",
                  meta: { canDelete: true, label: "Media" },
                },
                {
                  name: "bookings",
                  list: "/bookings",
                  edit: "/bookings/edit/:id",
                  show: "/bookings/show/:id",
                  meta: { canDelete: true, label: "Bookings" },
                },
              ]}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                projectId: "bsaGI9-eHSKbU-6aPFkN",
              }}
            >
              <Routes>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-inner"
                      fallback={<CatchAllNavigate to="/login" />}
                    >
                      <Layout>
                        <Outlet />
                      </Layout>
                    </Authenticated>
                  }
                >
                  <Route
                    index
                    element={<NavigateToResource resource="gigs" />}
                  />
                  <Route path="/bookings">
                    <Route index element={<BookingList />} />
                    <Route path="edit/:id" element={<BookingEdit />} />
                    <Route path="show/:id" element={<BookingShow />} />
                  </Route>
                  <Route path="/media">
                    <Route index element={<MediaList />} />
                    <Route path="create" element={<MediaCreate />} />
                    <Route path="edit/:id" element={<MediaEdit />} />
                    <Route path="show/:id" element={<MediaShow />} />
                  </Route>
                  <Route path="/gigs">
                    <Route index element={<GigList />} />
                    <Route path="create" element={<GigCreate />} />
                    <Route path="edit/:id" element={<GigEdit />} />
                    <Route path="show/:id" element={<GigShow />} />
                  </Route>
                  <Route path="*" element={<ErrorComponent />} />
                </Route>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-outer"
                      fallback={<Outlet />}
                    >
                      <NavigateToResource />
                    </Authenticated>
                  }
                >
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                </Route>
              </Routes>

              <Toaster />
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
            <DevtoolsPanel />
          </DevtoolsProvider>
        </ThemeProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
