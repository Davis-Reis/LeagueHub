import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";
import Navbar from "../../components/Navbar";

const LeaguesPage = () => {
    const navigate = useNavigate();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    return (
    <div
      style={{
        fontFamily: "sans-serif",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Navbar />
    </div>
    );
  
};
export default LeaguesPage;