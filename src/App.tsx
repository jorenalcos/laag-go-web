import AppRoutes from "./routes";
import AuthInitializer from "./features/auth/components/AuthInitializer";

function App() {
  return (
    <AuthInitializer>
      <AppRoutes />
    </AuthInitializer>
  );
}

export default App;