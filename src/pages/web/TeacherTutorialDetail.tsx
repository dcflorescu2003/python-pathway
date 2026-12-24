import { Navigate, useParams } from "react-router-dom";
import { teacherGuide } from "@/data/tutorials/teachers";

/** Adresele vechi ale tutorialelor scurte duc la secțiunea potrivită din ghid. */
const TeacherTutorialDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const known = teacherGuide.sections.some((s) => s.id === slug);
  return <Navigate to={`/tutoriale/profesori${known ? `#${slug}` : ""}`} replace />;
};

export default TeacherTutorialDetail;
