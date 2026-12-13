import { useNavigate } from "react-router-dom";
import Onboarding from "../components/Onboarding";

export default function Home() {
  const navigate = useNavigate();
  return <Onboarding onDone={() => navigate("/login")} />;
}
