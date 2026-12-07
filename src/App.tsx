import { useCallback, useState } from "react";
import "./App.css";
import TicketDetailPage from "./pages/TicketDetailPage";
import TicketListPage from "./pages/TicketListPage";

function App() {
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  const handleBack = useCallback(() => {
    setSelectedTicketId(null);
  }, []);

  if (selectedTicketId !== null) {
    return (
      <TicketDetailPage
        ticketId={selectedTicketId}
        onBack={handleBack}
      />
    );
  }

  return <TicketListPage onOpenTicket={setSelectedTicketId} />;
}

export default App;
