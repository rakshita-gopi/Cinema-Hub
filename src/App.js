import React from "react";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ListsProvider } from "./context/ListsContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import MovieListPage from "./pages/MovieListPage";
import MovieDetailPage from "./pages/MovieDetailPage";
import ProfilePage from "./pages/ProfilePage";
import "./App.css";

function PublicOnlyRoute({ component: Component, ...rest }) {
  const { isAuthenticated, loading } = useAuth();
  return (
    <Route
      {...rest}
      render={(props) => {
        if (loading) {
          return (
            <div className="loading-screen">
              <div className="spinner" />
            </div>
          );
        }
        return isAuthenticated ? <Redirect to="/home" /> : <Component {...props} />;
      }}
    />
  );
}

function AppShell() {
  const { user } = useAuth();
  const userTheme = user?.preferences?.theme;

  return (
    <ThemeProvider userTheme={userTheme}>
      <ListsProvider>
        <Switch>
          <Route exact path="/" component={LandingPage} />
          <PublicOnlyRoute path="/login" component={LoginPage} />
          <PublicOnlyRoute path="/signup" component={SignupPage} />
          <ProtectedRoute path="/home" component={MovieListPage} />
          <ProtectedRoute path="/movies/:id" component={MovieDetailPage} />
          <ProtectedRoute path="/profile" component={ProfilePage} />
          <Redirect to="/" />
        </Switch>
      </ListsProvider>
    </ThemeProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
