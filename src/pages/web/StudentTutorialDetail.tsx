import { Navigate, useParams } from "react-router-dom";
import { studentGuide } from "@/data/tutorials/students";

/** Adresele vechi ale tutorialelor scurte duc la secțiunea potrivită din ghid. */
const StudentTutorialDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const known = studentGuide.sections.some((s) => s.id === slug);
  return <Navigate to={`/tutoriale/elevi${known ? `#${slug}` : ""}`} replace />;
};

export default StudentTutorialDetail;
