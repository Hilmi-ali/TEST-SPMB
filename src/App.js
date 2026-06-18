import AppRoutes from "./routes/AppRoutes";
import { db } from "./firebase/config";

function App() {
  console.log("Firestore Connected", db);
  return <AppRoutes />;
}

export default App;
