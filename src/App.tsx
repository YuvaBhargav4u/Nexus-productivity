import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";

// Pages
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Tasks from "./pages/Tasks";
import Accounts from "./pages/Accounts";
import Budgets from "./pages/Budgets";
import Investments from "./pages/Investments";
import Habits from "./pages/Habits";
import Notes from "./pages/Notes";
import Settings from "./pages/Settings";
import Goals from "./pages/Goals";
import TimeTracking from "./pages/TimeTracking";
import Journal from "./pages/Journal";
import Reports from "./pages/Reports";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="budgets" element={<Budgets />} />
          <Route path="investments" element={<Investments />} />
          <Route path="habits" element={<Habits />} />
          <Route path="notes" element={<Notes />} />
          <Route path="goals" element={<Goals />} />
          <Route path="time-tracking" element={<TimeTracking />} />
          <Route path="journal" element={<Journal />} />
          <Route path="reports" element={<Reports />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
