import WebLayout from "@/components/web/WebLayout";
import GuideView from "@/components/web/GuideView";
import { teacherGuide } from "@/data/tutorials/teachers";

const TeacherTutorialsIndex = () => (
  <WebLayout>
    <GuideView guide={teacherGuide} />
  </WebLayout>
);

export default TeacherTutorialsIndex;
